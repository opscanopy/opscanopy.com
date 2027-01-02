/**
 * ip-core — shared, dependency-free IP address maths for the networking tools.
 *
 * Everything is computed with BigInt so IPv4 (32-bit) and IPv6 (128-bit) share
 * one code path with exact, sign-safe arithmetic. Pure functions, no I/O, no
 * throwing on user input — parsers return `null` on anything invalid so callers
 * can render a friendly error instead of crashing.
 */

export type IpVersion = 4 | 6;

/** Bit width per version. */
export const BITS: Record<IpVersion, number> = { 4: 32, 6: 128 };

/** All-ones value for a version (2^bits - 1). */
export function fullMask(version: IpVersion): bigint {
  return (1n << BigInt(BITS[version])) - 1n;
}

/* ── IPv4 ─────────────────────────────────────────────────────────────────── */

/**
 * Parse dotted-decimal IPv4 → 32-bit BigInt, or null. Rejects octets > 255 and
 * any zero-padded octet.
 *
 * Zero padding is rejected rather than interpreted because the form is
 * genuinely ambiguous: inet_aton(3) — and everything built on it — reads `010`
 * as OCTAL 8, while a naive decimal parse yields 10. Accepting it silently
 * picked the decimal reading, so this module would report `010.0.0.1` as
 * inside `10.0.0.0/24` when a resolver using the octal reading sees 8.0.0.1
 * and goes somewhere else entirely. That disagreement is a known ACL/SSRF
 * bypass, and a checker that answers confidently is worse than one that
 * refuses. Go net/netip, Python ipaddress and Node net.isIP all reject it.
 *
 * A bare `0` octet is still valid — only padding is refused.
 */
export function parseIPv4(input: string): bigint | null {
  const parts = input.trim().split('.');
  if (parts.length !== 4) return null;
  let v = 0n;
  for (const p of parts) {
    if (!/^(0|[1-9]\d{0,2})$/.test(p)) return null;
    const n = Number(p);
    if (n > 255) return null;
    v = (v << 8n) | BigInt(n);
  }
  return v;
}

/** 32-bit value → dotted-decimal string. */
export function ipv4ToString(v: bigint): string {
  return [(v >> 24n) & 0xffn, (v >> 16n) & 0xffn, (v >> 8n) & 0xffn, v & 0xffn]
    .map((x) => x.toString())
    .join('.');
}

/** 32-bit value → dotted binary, e.g. 11000000.10101000.00000001.00000000 */
export function ipv4ToBinary(v: bigint): string {
  return [(v >> 24n) & 0xffn, (v >> 16n) & 0xffn, (v >> 8n) & 0xffn, v & 0xffn]
    .map((x) => x.toString(2).padStart(8, '0'))
    .join('.');
}

/* ── IPv6 ─────────────────────────────────────────────────────────────────── */

/** Parse an IPv6 string (compressed, expanded, or with embedded IPv4) → 128-bit BigInt, or null. */
export function parseIPv6(input: string): bigint | null {
  const s = input.trim();
  if (s.length === 0) return null;

  const halves = s.split('::');
  if (halves.length > 2) return null;

  // Expand a colon-separated half into 16-bit hextet strings; supports a
  // trailing embedded IPv4 (e.g. ::ffff:192.168.1.1) only in the final segment.
  // `allowEmbedded` is false for the half BEFORE '::'. Without it, the
  // "must be last" test below only means "last segment of this half", so
  // `1.2.3.4::` passed and silently became 102:304:: — a different, entirely
  // valid-looking address that then flowed into merged ranges and Copy all.
  const groupsOf = (str: string, allowEmbedded: boolean): string[] | null => {
    if (str === '') return [];
    const segs = str.split(':');
    const out: string[] = [];
    for (let i = 0; i < segs.length; i++) {
      const seg = segs[i];
      if (seg.includes('.')) {
        // RFC 4291 §2.2.3 — a dotted quad may only terminate the ADDRESS.
        if (!allowEmbedded || i !== segs.length - 1) return null;
        const v4 = parseIPv4(seg);
        if (v4 === null) return null;
        out.push(((v4 >> 16n) & 0xffffn).toString(16));
        out.push((v4 & 0xffffn).toString(16));
      } else {
        if (!/^[0-9a-fA-F]{1,4}$/.test(seg)) return null;
        out.push(seg);
      }
    }
    return out;
  };

  let groups: string[];
  if (halves.length === 1) {
    const g = groupsOf(halves[0], true);
    if (g === null || g.length !== 8) return null;
    groups = g;
  } else {
    // Only the tail half ends the address. (An empty head — '::1.2.3.4' —
    // returns [] before the flag is consulted, so that form still parses.)
    const head = groupsOf(halves[0], false);
    const tail = groupsOf(halves[1], true);
    if (head === null || tail === null) return null;
    const missing = 8 - head.length - tail.length;
    if (missing < 1) return null; // '::' must stand for at least one zero group
    groups = [...head, ...Array<string>(missing).fill('0'), ...tail];
  }

  let v = 0n;
  for (const g of groups) v = (v << 16n) | BigInt(parseInt(g || '0', 16));
  return v;
}

/** 128-bit value → the eight 16-bit groups as numbers. */
export function ipv6Groups(v: bigint): number[] {
  const g: number[] = [];
  for (let i = 7; i >= 0; i--) g.push(Number((v >> BigInt(i * 16)) & 0xffffn));
  return g;
}

/** 128-bit value → fully expanded IPv6, e.g. 2001:0db8:0000:...:0000 */
export function ipv6Expand(v: bigint): string {
  return ipv6Groups(v)
    .map((x) => x.toString(16).padStart(4, '0'))
    .join(':');
}

/** 128-bit value → RFC 5952 compressed IPv6 (longest zero run → "::"). */
export function ipv6Compress(v: bigint): string {
  // RFC 5952 §5: an IPv4-mapped address SHOULD keep its dotted tail, so a
  // dual-stack target list reads ::ffff:192.168.1.1 here and everywhere else in
  // the operator's stack, not ::ffff:c0a8:101. Deliberately scoped to the mapped
  // prefix only — the ::/96 "IPv4-compatible" form is deprecated (RFC 4291
  // §2.5.5.1) and must keep rendering as hex.
  if ((v >> 32n) === 0xffffn) return `::ffff:${ipv4ToString(v & 0xffffffffn)}`;

  const g = ipv6Groups(v).map((x) => x.toString(16));
  let bestStart = -1;
  let bestLen = 0;
  let curStart = -1;
  let curLen = 0;
  for (let i = 0; i < 8; i++) {
    if (g[i] === '0') {
      if (curStart === -1) curStart = i;
      curLen++;
      if (curLen > bestLen) {
        bestLen = curLen;
        bestStart = curStart;
      }
    } else {
      curStart = -1;
      curLen = 0;
    }
  }
  if (bestLen < 2) return g.join(':');
  const before = g.slice(0, bestStart).join(':');
  const after = g.slice(bestStart + bestLen).join(':');
  return `${before}::${after}`;
}

/* ── Version detection + generic parse/format ───────────────────────────────── */

/** Detect the IP version of a bare address string (no prefix), or null. */
export function detectVersion(input: string): IpVersion | null {
  const s = input.trim();
  if (s.includes(':')) return parseIPv6(s) !== null ? 6 : null;
  if (parseIPv4(s) !== null) return 4;
  return null;
}

/** Parse a bare address of the given version → BigInt, or null. */
export function parseAddr(version: IpVersion, input: string): bigint | null {
  return version === 4 ? parseIPv4(input) : parseIPv6(input);
}

/** Format a BigInt as an address of the given version (IPv6 compressed). */
export function formatAddr(version: IpVersion, v: bigint): string {
  return version === 4 ? ipv4ToString(v) : ipv6Compress(v);
}

/* ── CIDR ─────────────────────────────────────────────────────────────────── */

export interface Cidr {
  version: IpVersion;
  /** The address exactly as supplied (NOT masked to the network). */
  addr: bigint;
  /** Prefix length in bits. A bare address defaults to the full width. */
  prefix: number;
}

/** Parse "addr/prefix" (or a bare address) → Cidr, or null. */
export function parseCidr(input: string): Cidr | null {
  const s = input.trim();
  if (s.length === 0) return null;
  const slash = s.lastIndexOf('/');
  const addrStr = slash === -1 ? s : s.slice(0, slash);
  const prefixStr = slash === -1 ? null : s.slice(slash + 1);

  const version = detectVersion(addrStr);
  if (version === null) return null;
  const addr = parseAddr(version, addrStr);
  if (addr === null) return null;

  const max = BITS[version];
  let prefix: number;
  if (prefixStr === null) {
    prefix = max;
  } else {
    // No leading zeros, matching the octet policy documented at the top of this
    // module: '/024' and '010.0.0.0' are the same lexical ambiguity, and this
    // function used to reject one while accepting the other.
    if (!/^(0|[1-9]\d{0,2})$/.test(prefixStr)) return null;
    prefix = Number(prefixStr);
    if (prefix > max) return null;
  }
  return { version, addr, prefix };
}

/** The contiguous network mask for a prefix length. */
export function maskForPrefix(version: IpVersion, prefix: number): bigint {
  const bits = BITS[version];
  if (prefix <= 0) return 0n;
  if (prefix >= bits) return fullMask(version);
  return (fullMask(version) >> BigInt(bits - prefix)) << BigInt(bits - prefix);
}

/** Network (first) address of a CIDR. */
export function networkAddr(c: Cidr): bigint {
  return c.addr & maskForPrefix(c.version, c.prefix);
}

/** Broadcast / last address of a CIDR. */
export function lastAddr(c: Cidr): bigint {
  const mask = maskForPrefix(c.version, c.prefix);
  return (c.addr & mask) | (fullMask(c.version) ^ mask);
}

/** Inclusive [start, end] numeric range a CIDR covers. */
export function cidrRange(c: Cidr): [bigint, bigint] {
  return [networkAddr(c), lastAddr(c)];
}

/** Count of addresses a CIDR covers (2^hostBits). */
export function addrCount(c: Cidr): bigint {
  return 1n << BigInt(BITS[c.version] - c.prefix);
}

/**
 * Special-purpose ranges and their labels, from the IANA registries
 * (iana-ipv4-special-registry, iana-ipv6-special-registry). The first match
 * wins, so a range inside another one stands above it.
 */
type AddressBlock = readonly [cidr: string, label: string];

const V4_BLOCKS: readonly AddressBlock[] = [
  ['0.0.0.0/8', 'This network (0.0.0.0/8)'],
  ['10.0.0.0/8', 'Private (RFC 1918)'],
  ['172.16.0.0/12', 'Private (RFC 1918)'],
  ['192.168.0.0/16', 'Private (RFC 1918)'],
  ['100.64.0.0/10', 'Carrier-grade NAT (RFC 6598)'],
  ['127.0.0.0/8', 'Loopback (127.0.0.0/8)'],
  ['169.254.0.0/16', 'Link-local / APIPA (169.254.0.0/16)'],
  ['192.0.0.0/24', 'IETF protocol assignments (192.0.0.0/24, RFC 6890)'],
  // RFC 5737 documentation nets. Reporting these as "public" is exactly
  // backwards: their whole purpose is that they are NOT routable.
  ['192.0.2.0/24', 'Documentation — TEST-NET-1 (192.0.2.0/24, RFC 5737)'],
  ['198.51.100.0/24', 'Documentation — TEST-NET-2 (198.51.100.0/24, RFC 5737)'],
  ['203.0.113.0/24', 'Documentation — TEST-NET-3 (203.0.113.0/24, RFC 5737)'],
  ['198.18.0.0/15', 'Benchmarking (198.18.0.0/15, RFC 2544)'],
  ['192.88.99.0/24', 'Deprecated 6to4 relay anycast (192.88.99.0/24, RFC 7526)'],
  ['224.0.0.0/4', 'Multicast (224.0.0.0/4)'],
  // Must precede the 240/4 bucket, which would otherwise swallow it.
  ['255.255.255.255/32', 'Limited broadcast (255.255.255.255)'],
  ['240.0.0.0/4', 'Reserved (240.0.0.0/4)'],
];

const V6_BLOCKS: readonly AddressBlock[] = [
  ['::/128', 'Unspecified (::)'],
  ['::1/128', 'Loopback (::1)'],
  ['ff00::/8', 'Multicast (ff00::/8)'],
  ['fe80::/10', 'Link-local (fe80::/10)'],
  ['fc00::/7', 'Unique local — ULA (fc00::/7)'],
  ['2001:db8::/32', 'Documentation (2001:db8::/32)'],
  ['3fff::/20', 'Documentation (3fff::/20, RFC 9637)'],
  ['::ffff:0:0/96', 'IPv4-mapped (::ffff:0:0/96)'],
  ['64:ff9b::/96', 'NAT64 well-known prefix (64:ff9b::/96, RFC 6052)'],
  ['64:ff9b:1::/48', 'Local-use IPv4/IPv6 translation (64:ff9b:1::/48, RFC 8215)'],
  ['100::/64', 'Discard-only (100::/64, RFC 6666)'],
  // These two sit inside 2000::/3, so they must precede the global-unicast row.
  ['2001::/32', 'Teredo (2001::/32, RFC 4380)'],
  ['2002::/16', '6to4 (2002::/16, RFC 3056)'],
  ['2000::/3', 'Global unicast (2000::/3)'],
];

interface LabelledRange {
  first: bigint;
  last: bigint;
  label: string;
}

const toRanges = (blocks: readonly AddressBlock[]): LabelledRange[] =>
  blocks.map(([cidr, label]) => {
    const c = parseCidr(cidr)!;
    return { first: networkAddr(c), last: lastAddr(c), label };
  });

const RANGES: Record<IpVersion, LabelledRange[]> = { 4: toRanges(V4_BLOCKS), 6: toRanges(V6_BLOCKS) };
const OTHER: Record<IpVersion, string> = { 4: 'Public / global unicast', 6: 'Reserved / special-purpose' };

/** Shown for a block that holds addresses of more than one type. */
export const MIXED_ADDRESS_TYPES = 'Mixed: more than one address type';

/** Classify any address into a human label (private, loopback, etc.). */
export function classify(version: IpVersion, v: bigint): string {
  return RANGES[version].find((r) => v >= r.first && v <= r.last)?.label ?? OTHER[version];
}

/** Classify an IPv4 address. */
export function classifyIPv4(v: bigint): string {
  return classify(4, v);
}

/** Classify an IPv6 address. */
export function classifyIPv6(v: bigint): string {
  return classify(6, v);
}

/**
 * Classify a whole block: the label of the narrowest range that holds all of
 * it, `MIXED_ADDRESS_TYPES` when a special-purpose range covers only a part.
 * Host bits are ignored, so `192.168.1.77/24` is its network.
 */
export function classifyCidr(c: Cidr): string {
  const first = networkAddr(c);
  const last = lastAddr(c);
  const ranges = RANGES[c.version];
  const around = ranges.find((r) => first >= r.first && last <= r.last);
  if (around) return around.label;
  return ranges.some((r) => r.first <= last && r.last >= first) ? MIXED_ADDRESS_TYPES : OTHER[c.version];
}

/**
 * Decompose an inclusive [start, end] numeric range into the minimal list of
 * aligned CIDR blocks that exactly covers it. Works for both versions via bits.
 */
export function rangeToCidrs(start: bigint, end: bigint, version: IpVersion): Cidr[] {
  const bits = BITS[version];
  const out: Cidr[] = [];
  let cur = start;
  while (cur <= end) {
    // Largest block (smallest prefix) allowed by `cur`'s alignment.
    let maxByAlign = bits;
    if (cur !== 0n) {
      let tz = 0;
      let c = cur;
      while ((c & 1n) === 0n && tz < bits) {
        c >>= 1n;
        tz++;
      }
      maxByAlign = bits - tz;
    } else {
      maxByAlign = 0;
    }
    // Largest block that still fits within the remaining count.
    const remaining = end - cur + 1n;
    let sizeLog = 0;
    while (1n << BigInt(sizeLog + 1) <= remaining) sizeLog++;
    const maxByCount = bits - sizeLog;

    const prefix = Math.max(maxByAlign, maxByCount);
    out.push({ version, addr: cur, prefix });
    cur += 1n << BigInt(bits - prefix);
  }
  return out;
}

/** Relationship between two CIDRs. Cross-version pairs are always 'disjoint'. */
export type CidrRelation = 'equal' | 'contains' | 'within' | 'overlaps' | 'disjoint';

export function relate(a: Cidr, b: Cidr): CidrRelation {
  // Without this, the two address families share one number line: every IPv4
  // block reads as 'within' ::/0, and 10.0.0.0/8 vs ::a00:0/104 reads 'equal'.
  // Callers today bucket by family first, so this is a latent hazard rather
  // than a live bug — closed here so it cannot become one.
  if (a.version !== b.version) return 'disjoint';
  const [as, ae] = cidrRange(a);
  const [bs, be] = cidrRange(b);
  if (as === bs && ae === be) return 'equal';
  if (as <= bs && ae >= be) return 'contains';
  if (bs <= as && be >= ae) return 'within';
  if (as <= be && bs <= ae) return 'overlaps';
  return 'disjoint';
}
