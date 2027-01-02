/**
 * CIDR / Subnet Checker — engine. Parses one IP/CIDR per line (blank lines and
 * `#` comments ignored, see ip-lines). A line with no "/" is a bare IP to check: every bare
 * IP gets an in-range verdict against every same-family range in the list.
 * Range entries are checked for overlap / containment by an interval sweep, and
 * the ranges are aggregated into the minimal covering CIDR set per address
 * family — bare IPs are probes, so they only join the aggregate in a family
 * that has no ranges to probe. Pure + browser-safe; never throws on user input.
 */
import {
  parseCidr,
  networkAddr,
  cidrRange,
  maskForPrefix,
  rangeToCidrs,
  relate,
  classifyCidr,
  formatAddr,
  type Cidr,
  type IpVersion,
} from '../ip-core';
import { portError, readIpLines } from '../ip-lines';
import type { CheckResult, CheckEntry, MembershipEntry, OverlapPair, AggGroup } from './types';

const ERR_EMPTY = 'Enter one IP or CIDR per line, e.g. 10.0.0.0/24.';
const ERR_ALL_INVALID = 'None of the lines parsed as an IP or CIDR — details on each line below.';
const ERR_FALLBACK = 'Not an IP address or CIDR — expected e.g. 10.0.0.5 or 10.0.0.0/24.';

/**
 * Ceiling on reported overlap pairs. The sweep below is O(n log n + pairs), but
 * `pairs` itself is quadratic for a degenerate list (400 copies of one block is
 * 79,800 pairs), so the list is cut off — loudly, never silently, see NOTE_CAP.
 */
const MAX_OVERLAP_PAIRS = 5000;
const NOTE_CAP =
  `Overlap check stopped after the first ${MAX_OVERLAP_PAIRS.toLocaleString('en-US')} colliding pairs — ` +
  'this list has more collisions than are worth listing. The pairs below are a sample; ' +
  'every other section still covers all of the lines.';

/**
 * Targeted diagnosis for a colon-containing address parseIPv6 rejected.
 * Local adaptation of the IP Address Converter's diagnoseIPv6 — kept private
 * here so the two tools stay independent.
 */
function diagnoseIPv6(s: string): string {
  const halves = s.split('::');
  if (halves.length > 2) return 'An IPv6 address can contain "::" at most once.';

  const segLists = halves.map((h) => (h === '' ? [] : h.split(':')));
  for (const segs of segLists) {
    for (const seg of segs) {
      if (seg === '' || seg.includes('.')) continue; // ':::'-style / embedded IPv4 → fallback
      if (!/^[0-9a-fA-F]+$/.test(seg)) return `Group "${seg}" is not valid hexadecimal.`;
      if (seg.length > 4) return `Group "${seg}" has more than 4 hex digits.`;
    }
  }

  if (halves.length === 1) {
    const segs = segLists[0];
    if (segs.some((seg) => seg === '')) return ERR_FALLBACK;
    // An embedded trailing IPv4 stands for two groups.
    const n = segs.length + (segs[segs.length - 1].includes('.') ? 1 : 0);
    if (n !== 8) return `Expected 8 colon-separated groups (or use "::") but found ${n}.`;
  }
  return ERR_FALLBACK;
}

/**
 * Targeted per-octet diagnosis for a dotted string parseIPv4 rejected.
 * Local adaptation of the IP Address Converter's diagnoseIPv4.
 */
function diagnoseIPv4(s: string): string {
  const parts = s.split('.');
  for (const part of parts) {
    if (/^\d+$/.test(part) && Number(part) > 255) {
      return `Octet ${part} is greater than 255.`;
    }
  }
  if (s.endsWith('.')) {
    return 'Remove the trailing dot — an IPv4 address is 4 octets like 192.168.1.10.';
  }
  if (parts.some((part) => part === '')) {
    return 'Empty octet — two dots in a row?';
  }
  if (parts.length !== 4) {
    return `Expected 4 dot-separated octets but found ${parts.length}.`;
  }
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) {
      return `"${part}" is not a decimal octet (0–255).`;
    }
  }
  // Zero padding is refused rather than guessed at: inet_aton-style parsers
  // read "010" as octal 8 while a decimal read gives 10, so a membership
  // verdict on it would be confidently wrong under the other reading. Say so —
  // a bare "not an IP address" leaves the user with no idea what to change.
  const padded = parts.find((part) => /^0\d+$/.test(part));
  if (padded) {
    return `Octet "${padded}" has a leading zero, which is ambiguous — inet_aton-style parsers read it as octal. Write ${Number(padded)} instead.`;
  }
  return ERR_FALLBACK;
}

/**
 * Explain why a line failed to parse. Decision order: split at the last "/"
 * (IPv6 colons stay intact) → prefix checks → port → %zone → IPv6 diagnosis (has ":")
 * → IPv4 diagnosis (has ".") → generic fallback.
 */
function diagnoseLine(line: string): string {
  const slash = line.lastIndexOf('/');
  const addrStr = slash === -1 ? line : line.slice(0, slash);
  const prefixStr = slash === -1 ? null : line.slice(slash + 1);

  if (prefixStr !== null) {
    if (addrStr === '') return `Missing the address before "/${prefixStr}".`;
    if (!/^\d+$/.test(prefixStr)) return 'The prefix after "/" must be a number, e.g. /24.';
    const p = Number(prefixStr);
    if (addrStr.includes(':')) {
      if (p > 128) return `Prefix /${p} is too long — the maximum for IPv6 is /128.`;
    } else if (p > 32) {
      return `Prefix /${p} is too long for an IPv4 address — the maximum is /32.`;
    }
  }

  const port = portError(addrStr);
  if (port) return port;

  // %zone is valid on an interface literal, but meaningless in a range list.
  const pct = addrStr.indexOf('%');
  if (pct !== -1 && addrStr.slice(0, pct).includes(':')) {
    return "Remove the %zone — zone IDs don't apply to range checks.";
  }

  if (addrStr.includes(':')) return diagnoseIPv6(addrStr);
  if (addrStr.includes('.')) return diagnoseIPv4(addrStr);
  return ERR_FALLBACK;
}

export function check(input: string): CheckResult {
  const lines = readIpLines(input ?? '');

  if (lines.length === 0) {
    return {
      valid: false,
      error: ERR_EMPTY,
      entries: [],
      membership: [],
      overlaps: [],
      aggregated: [],
      stats: { ok: 0, invalid: 0, overlaps: 0, blocks: 0 },
    };
  }

  interface Parsed {
    cidr: Cidr;
    norm: string;
    role: 'ip' | 'range';
    display: string;
    /** Inclusive [first, last] address, computed once — the sweep and the
     *  aggregation both need it and both used to recompute it per comparison. */
    range: [bigint, bigint];
  }

  const entries: CheckEntry[] = [];
  const parsed: Parsed[] = [];

  for (const line of lines) {
    // A bare IP (no "/") is something to check; an explicit prefix is a range.
    const role: 'ip' | 'range' = line.includes('/') ? 'range' : 'ip';
    const c = parseCidr(line);
    if (!c) {
      entries.push({ line, ok: false, role, error: diagnoseLine(line) });
      continue;
    }
    const net = networkAddr(c);
    const norm = `${formatAddr(c.version, net)}/${c.prefix}`;
    const display = role === 'ip' ? formatAddr(c.version, net) : norm;
    // Detect whether the user supplied host bits (addr differs from network addr).
    const hostBitsStripped = c.addr !== net;
    const entry: CheckEntry = {
      line,
      ok: true,
      version: c.version,
      cidr: norm,
      role,
      display,
      type: classifyCidr(c),
    };
    if (hostBitsStripped) entry.normalizedFrom = line;
    entries.push(entry);
    const cidr: Cidr = { version: c.version, addr: net, prefix: c.prefix };
    parsed.push({ cidr, norm, role, display, range: cidrRange(cidr) });
  }

  // Membership: every bare IP against the ranges of its family. The ranges are
  // indexed by prefix length, then by network address, so an address needs one
  // lookup per prefix length in the list (at most 33 for IPv4, 129 for IPv6)
  // however many ranges there are.
  const membership: MembershipEntry[] = [];
  interface FamilyRanges {
    count: number;
    /** Longest prefix first, which is the order the matches are listed in. */
    byPrefix: { mask: bigint; norms: Map<bigint, string> }[];
  }
  const indexRanges = (version: IpVersion): FamilyRanges => {
    const prefixes = new Map<number, Map<bigint, string>>();
    let count = 0;
    for (const p of parsed) {
      if (p.role !== 'range' || p.cidr.version !== version) continue;
      count += 1;
      let norms = prefixes.get(p.cidr.prefix);
      if (!norms) prefixes.set(p.cidr.prefix, (norms = new Map()));
      norms.set(p.cidr.addr, p.norm);
    }
    const byPrefix = [...prefixes]
      .sort(([a], [b]) => b - a)
      .map(([prefix, norms]) => ({ mask: maskForPrefix(version, prefix), norms }));
    return { count, byPrefix };
  };
  const rangesByVersion: Record<IpVersion, FamilyRanges> = { 4: indexRanges(4), 6: indexRanges(6) };
  for (const host of parsed) {
    if (host.role !== 'ip') continue;
    const sameFamily = rangesByVersion[host.cidr.version];
    const matches: string[] = [];
    for (const { mask, norms } of sameFamily.byPrefix) {
      const norm = norms.get(host.cidr.addr & mask);
      if (norm !== undefined) matches.push(norm);
    }
    membership.push({
      ip: host.display,
      version: host.cidr.version,
      status: sameFamily.count === 0 ? 'no-ranges' : matches.length > 0 ? 'in' : 'not-in',
      matches,
      rangeCount: sameFamily.count,
    });
  }

  // Overlap / containment, as an interval sweep. This was a pairwise O(n²) scan
  // running synchronously on every keystroke, which froze the tab for ~18s on
  // 4,000 lines and ~80s on 8,000 — and the input is a textarea people paste
  // whole firewall lists into, so that is the normal case.
  //
  // Instead: bucket by family + role (cross-family pairs and ip×range pairs are
  // excluded anyway — the latter are the membership verdict above, not a list
  // conflict), sort each bucket by start address, then walk it keeping the
  // entries whose last address is still at or past the cursor. Every entry that
  // survives that filter provably overlaps the cursor entry, so scanning the
  // whole active list is paid for by a pair it emits: O(n log n + pairs).
  //
  // Note this keeps the *whole* active list rather than only the previous entry
  // — comparing neighbours alone would miss a block contained in an earlier,
  // wider one (10.0.0.0/16 · 10.0.1.0/24 · 10.0.9.0/24 → the /16 also contains
  // the last block). Pairs are collected as input indices and re-sorted, so the
  // reported pairs and their order are identical to the old nested loop.
  interface Swept {
    i: number;
    start: bigint;
    end: bigint;
  }
  const buckets = new Map<string, Swept[]>();
  parsed.forEach((p, i) => {
    const key = `${p.cidr.version}:${p.role}`;
    const swept: Swept = { i, start: p.range[0], end: p.range[1] };
    const bucket = buckets.get(key);
    if (bucket) bucket.push(swept);
    else buckets.set(key, [swept]);
  });

  const pairs: [number, number][] = [];
  let capped = false;
  for (const bucket of buckets.values()) {
    if (capped) break;
    if (bucket.length < 2) continue;
    bucket.sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : 0));
    const active: Swept[] = [];
    for (const cur of bucket) {
      let kept = 0;
      for (let k = 0; k < active.length; k++) {
        const other = active[k];
        if (other.end < cur.start) continue; // ended before the cursor — drop it
        active[kept++] = other; // compact in place; kept <= k, so this is safe
        pairs.push(other.i < cur.i ? [other.i, cur.i] : [cur.i, other.i]);
        if (pairs.length >= MAX_OVERLAP_PAIRS) {
          capped = true;
          break;
        }
      }
      if (capped) break;
      active.length = kept;
      active.push(cur);
    }
  }
  // Back into input order: i ascending, then j — what the nested loop produced.
  pairs.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const overlaps: OverlapPair[] = [];
  // First, not last: a truncation notice buried under 5,000 rows is not a notice.
  if (capped) overlaps.push({ kind: 'truncated', relation: NOTE_CAP });
  for (const [i, j] of pairs) {
    const a = parsed[i];
    const b = parsed[j];
    if (a.role === 'ip' && b.role === 'ip') {
      // Two bare IPs can only collide by being identical.
      overlaps.push({ kind: 'equal', relation: `${a.display} is listed twice` });
      continue;
    }
    const rel = relate(a.cidr, b.cidr);
    if (rel === 'equal') overlaps.push({ kind: 'equal', relation: `${a.norm} is the same block as ${b.norm}` });
    else if (rel === 'contains') overlaps.push({ kind: 'contains', relation: `${a.norm} contains ${b.norm}` });
    else if (rel === 'within') overlaps.push({ kind: 'within', relation: `${a.norm} is inside ${b.norm}` });
    else overlaps.push({ kind: 'overlaps', relation: `${a.norm} overlaps ${b.norm}` });
  }

  // Aggregate to the minimal covering set, per family. A bare IP is a *probe*,
  // not a member: folding it in used to contradict the verdict above — the card
  // said 8.8.8.8 was in none of the ranges while the merged set (and Copy all)
  // handed back a supernet list containing 8.8.8.8/32. So probes are dropped in
  // any family that has a range to probe against. The decision is per family,
  // matching the membership verdict: with no same-family range there is nothing
  // to probe ('no-ranges'), the addresses are the only data, and aggregating
  // them is the whole point of an all-IPs list.
  const aggregated: AggGroup[] = [];
  for (const version of [4, 6] as IpVersion[]) {
    const probesAreMembers = rangesByVersion[version].count === 0;
    const rangeList: [bigint, bigint][] = [];
    for (const p of parsed) {
      if (p.cidr.version !== version) continue;
      if (p.role === 'ip' && !probesAreMembers) continue; // a probe, not a member
      rangeList.push(p.range);
    }
    if (rangeList.length === 0) continue;
    rangeList.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
    const merged: [bigint, bigint][] = [];
    for (const [s, e] of rangeList) {
      const tail = merged[merged.length - 1];
      if (tail && s <= tail[1] + 1n) {
        if (e > tail[1]) tail[1] = e;
      } else {
        merged.push([s, e]);
      }
    }
    const cidrs: string[] = [];
    for (const [s, e] of merged) {
      for (const c of rangeToCidrs(s, e, version)) {
        cidrs.push(`${formatAddr(version, c.addr)}/${c.prefix}`);
      }
    }
    aggregated.push({ version, label: version === 4 ? 'IPv4' : 'IPv6', cidrs });
  }

  const ok = entries.filter((e) => e.ok).length;
  const blocks = aggregated.reduce((n, g) => n + g.cidrs.length, 0);
  return {
    valid: ok > 0,
    error: ok === 0 ? ERR_ALL_INVALID : undefined,
    entries,
    membership,
    overlaps,
    aggregated,
    // `pairs`, not `overlaps` — the latter may carry a leading cap notice row.
    stats: { ok, invalid: entries.length - ok, overlaps: pairs.length, blocks },
  };
}
