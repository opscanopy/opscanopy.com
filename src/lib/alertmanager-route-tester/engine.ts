/**
 * Alertmanager Route Tester — a CLIENT-SIDE, dependency-light engine that walks
 * an Alertmanager `route` tree against a sample alert's labels and reports which
 * receiver(s) the alert would reach.
 *
 * ┌──────────────────────────────────────────────────────────────────────────┐
 * │  WHAT THIS IS                                                              │
 * │                                                                            │
 * │  Alertmanager dispatches every alert by walking a routing TREE. Getting    │
 * │  that walk wrong is the difference between paging the on-call and silently │
 * │  dropping a SEV-1. This engine reproduces the routing semantics exactly:   │
 * │                                                                            │
 * │    • The ROOT route is entered for every alert (it is the catch-all).      │
 * │    • A node's own matchers (`match`, `match_re`, `matchers`) must ALL be   │
 * │      satisfied for the node to match.                                      │
 * │    • Within a matched node, child routes are evaluated IN ORDER. The alert │
 * │      descends into the FIRST matching child. If that child has            │
 * │      `continue: true`, LATER sibling routes are ALSO evaluated.            │
 * │    • A node with no matching child is itself the terminal match — its      │
 * │      receiver fires.                                                        │
 * │    • `receiver` and the grouping/timer fields (`group_by`, `group_wait`,   │
 * │      `group_interval`, `repeat_interval`) are INHERITED from the nearest   │
 * │      ancestor that set them.                                               │
 * │                                                                            │
 * │  Matcher semantics follow Alertmanager / Prometheus:                       │
 * │    • `match`      → exact string equality.                                 │
 * │    • `match_re`   → RE2 regex, FULLY ANCHORED (implicit ^…$).              │
 * │    • `matchers:`  → strings like  foo="bar" , foo=~"re" , foo!="x" ,       │
 * │                      foo!~"re"  (also unquoted values).                    │
 * │    • Label names may be UTF-8:  "my.label"="x"  or  сервис="x" .          │
 * │    • A label that is absent on the alert is treated as the empty string,   │
 * │      so  foo="" / foo=~""  match a missing label and  foo!=""  excludes it.│
 * │                                                                            │
 * │  It NEVER throws: a YAML parse failure or a structurally invalid route     │
 * │  returns { ok:false, error, warnings:[] } with no matches.                 │
 * └──────────────────────────────────────────────────────────────────────────┘
 *
 * Reference: https://prometheus.io/docs/alerting/latest/configuration/#route
 */

import yaml from 'js-yaml';
import { checkRegexSafety, MAX_REGEX_TEXT, re2UnsupportedSyntax } from '../regex-safety';
import {
  expandQuotedText,
  translatePosixClasses,
  translateTextAnchors,
  unbalancedBracket,
} from '../prometheus-relabel-tester/re2-syntax';
import type {
  Grouping,
  Matcher,
  MatcherOp,
  MatchRouteResult,
  RouteMatch,
} from './types';

/* ────────────────────────────────────────────────────────────────────────── *
 *  Parsed-document shapes (loose — user input is validated as we read it).
 * ────────────────────────────────────────────────────────────────────────── */

/** A route node as it appears in the YAML (every field optional / untrusted). */
interface RawRoute {
  receiver?: unknown;
  match?: unknown;
  match_re?: unknown;
  matchers?: unknown;
  group_by?: unknown;
  group_wait?: unknown;
  group_interval?: unknown;
  repeat_interval?: unknown;
  continue?: unknown;
  mute_time_intervals?: unknown;
  active_time_intervals?: unknown;
  routes?: unknown;
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Small helpers.
 * ────────────────────────────────────────────────────────────────────────── */

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Coerce a YAML scalar to a string for label/value comparisons. */
function scalarToString(v: unknown): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'boolean') return v ? 'true' : 'false';
  if (typeof v === 'number') return String(v);
  return String(v);
}

/** A route's own receiver, '' when it sets none. `receiver: 123` is the name "123". */
function ownReceiver(route: RawRoute): string {
  const name = isRecord(route.receiver) || Array.isArray(route.receiver) ? '' : scalarToString(route.receiver);
  return name.trim() === '' ? '' : name;
}

/**
 * Best-effort line-referenced description of a js-yaml parse error. Mirrors the
 * gha-validator engine so error messaging is consistent across tools.
 */
function describeYamlError(e: unknown): string {
  if (e && typeof e === 'object') {
    const err = e as {
      reason?: string;
      mark?: { line?: number; column?: number };
      message?: string;
    };
    if (err.reason && err.mark && typeof err.mark.line === 'number') {
      return `${err.reason} (line ${err.mark.line + 1}, column ${(err.mark.column ?? 0) + 1}).`;
    }
    if (err.message) return err.message;
  }
  return String(e);
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Anchored RE2-ish matching.
 * ────────────────────────────────────────────────────────────────────────── */

/**
 * The outcome of compiling one Alertmanager regex for browser-side evaluation.
 * A failure carries a REASON so the caller can say out loud that the pattern
 * went unevaluated — silently treating it as "never matches" is how a tester
 * reports a confidently wrong receiver.
 */
type CompiledRegex = { ok: true; re: RegExp } | { ok: false; reason: string };

/**
 * Strip LEADING RE2 inline-flag groups — `(?i)`, `(?s)`, `(?m)` and combinations
 * such as `(?is)` — translating them into the equivalent JS RegExp flags. RE2
 * accepts these and real configs use them (`(?i)diskfull`); JS has no inline
 * flag syntax at all, so without this translation the pattern simply fails to
 * compile. Only leading, flag-ONLY groups are handled — a scoped `(?i:…)` or a
 * negation like `(?-i)` is left in the pattern, where it fails to compile and
 * gets reported rather than silently mis-evaluated.
 *
 * Note the `m` flag stays faithful to Alertmanager: it wraps the pattern as
 * `^(?:…)$` too, so under `(?m)` those anchors are per-line in RE2 exactly as
 * they become per-line in JS.
 */
function extractLeadingInlineFlags(pattern: string): { body: string; flags: string } {
  let body = pattern;
  const flags = new Set<string>();
  for (;;) {
    const m = /^\(\?([ism]+)\)/.exec(body);
    if (!m) break;
    for (const f of m[1]) flags.add(f);
    body = body.slice(m[0].length);
  }
  return { body, flags: [...flags].join('') };
}

/** A short, human-readable reason for a RegExp constructor throw. */
function describeRegexError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  return `not valid JavaScript regex syntax — ${msg}`;
}

/**
 * Compile an Alertmanager regex (`match_re` value or `=~`/`!~` source) to a
 * JavaScript RegExp that is FULLY ANCHORED — Alertmanager wraps every regex as
 * `^(?:<re>)$`, so a partial match never satisfies it. Never throws; on failure
 * it returns `{ ok:false, reason }` so the caller can WARN instead of silently
 * degrading to "this matcher never holds".
 *
 * Two ways the browser cannot faithfully evaluate an RE2 pattern:
 *
 *  1. ReDoS. Alertmanager's RE2 has no catastrophic backtracking; we compile to
 *     a backtracking JS RegExp on the MAIN THREAD, where `(a+)+$` would hang the
 *     tab. Every pattern therefore goes through the project's
 *     `checkRegexSafety()` heuristic first. That heuristic is deliberately
 *     conservative and DOES false-positive on ordinary shapes such as the
 *     domain-suffix matcher `([a-z0-9-]+\.)+eu\.example\.com` — so refusing is
 *     the right call, but refusing QUIETLY is not.
 *  2. Syntax RE2 accepts and JS does not, or reads differently: leading inline
 *     flags (handled above), `\A`, `\z`, `\Q…\E` and POSIX classes (rewritten in
 *     re2-syntax.ts), and `\p{...}` classes. We compile with the `u` flag so a `\p{...}` either
 *     works or throws — WITHOUT `u`, JS reads `\p{Lu}` as the literal text
 *     `p{Lu}`, which is silently backwards from RE2. Because `u` is also
 *     stricter than plain JS in ways RE2 is not (RE2 treats a stray `{name}` as
 *     literal text), a throw falls back to a non-`u` compile — except for
 *     patterns that actually use `\p{…}`/`\P{…}`, where the fallback is exactly
 *     the silent mis-match we are trying to prevent.
 */
function compileAnchored(pattern: string): CompiledRegex {
  const { body: raw, flags } = extractLeadingInlineFlags(expandQuotedText(pattern));
  const posix = translatePosixClasses(translateTextAnchors(raw, flags.includes('m')));
  const body = posix.pattern;
  // The guard reads the pattern that will run, not the one that was typed.
  if (!checkRegexSafety(body).safe) {
    return { ok: false, reason: 'nested-quantifier guard' };
  }
  if (posix.unsupported) {
    return { ok: false, reason: `the class ${posix.unsupported} has no JavaScript form` };
  }
  const source = `^(?:${body})$`;
  try {
    return { ok: true, re: new RegExp(source, `${flags}u`) };
  } catch (uErr) {
    if (/\\[pP]\{/.test(body)) {
      return { ok: false, reason: describeRegexError(uErr) };
    }
    try {
      return { ok: true, re: new RegExp(source, flags) };
    } catch (e) {
      return { ok: false, reason: describeRegexError(e) };
    }
  }
}

/**
 * Report a regex we could not evaluate. Deduplicated by exact text so the same
 * pattern appearing on sibling routes does not spam the panel.
 */
function warnUnevaluatableRegex(m: Matcher, reason: string, warnings: string[]): void {
  const msg =
    `Regex "${m.value}" on label \`${m.name}\` could not be evaluated in the browser ` +
    `(${reason}). Alertmanager uses RE2 and would evaluate it; this result may be wrong.`;
  if (!warnings.includes(msg)) warnings.push(msg);
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Matcher parsing.
 * ────────────────────────────────────────────────────────────────────────── */

/**
 * Split a matcher body on TOP-LEVEL commas — commas that are not inside a
 * quoted string. Returns the list of comma-separated matcher fragments. A body
 * with no top-level comma yields a single-element array (the body itself), so a
 * comma inside `severity=~"critical,page"` is preserved as part of the value.
 */
function splitTopLevelCommas(body: string): string[] {
  const parts: string[] = [];
  let buf = '';
  let inQuote = false;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === '\\' && inQuote) {
      // Keep the escape + next char together inside a quoted value.
      buf += ch + (body[i + 1] ?? '');
      i++;
      continue;
    }
    if (ch === '"') {
      inQuote = !inQuote;
      buf += ch;
      continue;
    }
    if (ch === ',' && !inQuote) {
      parts.push(buf);
      buf = '';
      continue;
    }
    buf += ch;
  }
  parts.push(buf);
  return parts;
}

/**
 * Parse a single `matchers:` entry such as  foo="bar" ,  foo=~"re" ,
 * foo!="x" ,  foo!~"re"  — quoted or unquoted value. The operators are tried
 * longest-first (`=~`/`!~`/`!=` before `=`) so the two-char ops win. Returns
 * null for an unparseable string (surfaced as a warning by the caller).
 */
function parseMatcherString(raw: string): Matcher | null {
  const s = raw.trim();
  // Optional surrounding braces, e.g. {foo="bar"} — Alertmanager accepts both.
  const inner = s.replace(/^\{/, '').replace(/\}$/, '').trim();

  // A quoted label name may hold any character, operators included.
  if (inner.startsWith('"')) {
    const quoted = /^"((?:[^"\\]|\\.)+)"\s*(=~|!~|!=|=)([\s\S]*)$/.exec(inner);
    const value = quoted ? unquote(quoted[3]) : null;
    if (!quoted || value === null) return null;
    return {
      name: unquote(`"${quoted[1]}"`) ?? quoted[1],
      op: quoted[2] as MatcherOp,
      value,
      source: 'matchers',
    };
  }

  // Operator detection, longest token first so `!=`/`=~`/`!~` beat `=`.
  const ops: MatcherOp[] = ['=~', '!~', '!=', '='];
  for (const op of ops) {
    const idx = inner.indexOf(op);
    if (idx <= 0) continue;
    // `=~` and `!~` both contain `~`; ensure we picked the operator that starts
    // at this position and not a `=` that is really part of `=~`.
    const name = inner.slice(0, idx).trim();
    const rest = inner.slice(idx + op.length).trim();
    if (!isValidLabelName(name)) continue;
    // For `=`, make sure the next char is not `~` (that would be `=~`).
    if (op === '=' && rest.startsWith('~')) continue;
    const value = unquote(rest);
    if (value === null) continue;
    return { name, op, value, source: 'matchers' };
  }
  return null;
}

/**
 * A label name without quotes: any UTF-8 text except spaces and the characters
 * Alertmanager reserves (`isReserved` in its matcher lexer, since 0.27).
 */
function isValidLabelName(name: string): boolean {
  return /^[^\s{}!=~,\\"'`]+$/u.test(name);
}

/**
 * Strip surrounding double quotes from a matcher value and unescape `\"` / `\\`.
 * An unquoted value is returned as-is (Alertmanager allows bare values). Returns
 * null only if a quote is opened but never closed.
 */
function unquote(raw: string): string | null {
  const s = raw.trim();
  if (s.length === 0) return '';
  if (s.startsWith('"')) {
    if (s.length < 2 || !s.endsWith('"')) return null;
    const body = s.slice(1, -1);
    return body.replace(/\\(["\\])/g, '$1');
  }
  return s;
}

/**
 * Collect every matcher on a route node from all three sources, in declaration
 * priority (match → match_re → matchers). Every problem pushed to `warnings` is
 * one Alertmanager refuses to load, so `validateTree` reports them as errors
 * before the walk runs.
 */
function collectMatchers(route: RawRoute, warnings: string[]): Matcher[] {
  const out: Matcher[] = [];

  if (isRecord(route.match)) {
    for (const [name, val] of Object.entries(route.match)) {
      out.push({ name, op: '=', value: matchScalar(name, val, warnings), source: 'match' });
    }
  }

  if (isRecord(route.match_re)) {
    for (const [name, val] of Object.entries(route.match_re)) {
      out.push({
        name,
        op: '=~',
        value: matchScalar(name, val, warnings),
        source: 'match_re',
      });
    }
  }

  if (Array.isArray(route.matchers)) {
    for (const m of route.matchers) {
      if (typeof m !== 'string') {
        warnings.push(`Matcher entry ${scalarToString(m)} is not a string.`);
        continue;
      }
      collectFromMatcherEntry(m, out, warnings);
    }
  } else if (typeof route.matchers === 'string') {
    // A single matcher written as a scalar instead of a one-element list.
    collectFromMatcherEntry(route.matchers, out, warnings);
  }

  return out;
}

/**
 * Coerce a `match`/`match_re` value to a string. A non-scalar value (e.g. a
 * list or mapping, which is invalid Alertmanager config) would otherwise be
 * silently stringified into something like `a,b` that never matches — so we
 * surface a warning before degrading gracefully.
 */
function matchScalar(name: string, val: unknown, warnings: string[]): string {
  if (
    val !== null &&
    val !== undefined &&
    typeof val !== 'string' &&
    typeof val !== 'number' &&
    typeof val !== 'boolean'
  ) {
    warnings.push(
      `match value for \`${name}\` is not a scalar.`,
    );
  }
  return scalarToString(val);
}

/**
 * Parse one `matchers:` list entry into the `out` array.
 *
 * Alertmanager's own `ParseMatchers` splits a matcher STRING on top-level commas
 * whether or not it is wrapped in braces, so `{a="1",b="2"}` and `a="1",b="2"`
 * mean the same pair of matchers. Handling only the brace-wrapped form let the
 * single-matcher parser corrupt the unbraced form — `severity=~"critical|page",team="sre"`
 * became ONE matcher whose value was `critical|page",team="sre`, which can
 * report a receiver the real Alertmanager would never pick. Braces are
 * therefore stripped (when present) and the body is ALWAYS split.
 *
 * Unparseable fragments are reported (as load errors, see validateTree).
 */
function collectFromMatcherEntry(entry: string, out: Matcher[], warnings: string[]): void {
  const trimmed = entry.trim();
  const body =
    trimmed.startsWith('{') && trimmed.endsWith('}') ? trimmed.slice(1, -1) : trimmed;

  const fragments = splitTopLevelCommas(body)
    .map((f) => f.trim())
    .filter((f) => f !== '');

  if (fragments.length === 0) {
    warnings.push(`Could not parse matcher "${trimmed}".`);
    return;
  }

  for (const f of fragments) {
    const parsed = parseMatcherString(f);
    if (parsed) out.push(parsed);
    else warnings.push(`Could not parse matcher "${f}".`);
  }
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Matcher evaluation.
 * ────────────────────────────────────────────────────────────────────────── */

/**
 * Does a single matcher hold against the alert labels? A label that is absent
 * is treated as the empty string (Alertmanager semantics), so `foo=""` matches
 * a missing label and `foo!=""` requires the label to be present and non-empty.
 *
 * A regex we cannot evaluate in the browser is treated CONSERVATIVELY — the
 * matcher does not hold, for `=~` and `!~` alike — but it always pushes a
 * warning naming the label and the pattern, so the verdict is never silently
 * wrong.
 */
function matcherHolds(
  m: Matcher,
  labels: Map<string, string>,
  warnings: string[],
): boolean {
  const actual = labels.get(m.name) ?? '';
  switch (m.op) {
    case '=':
      return actual === m.value;
    case '!=':
      return actual !== m.value;
    case '=~':
    case '!~': {
      const compiled = compileAnchored(m.value);
      if (!compiled.ok) {
        warnUnevaluatableRegex(m, compiled.reason, warnings);
        return false;
      }
      // Cap the subject text so even a safe-looking pattern cannot be fed a huge
      // label value and hang the tab (defence-in-depth alongside the safety
      // heuristic in compileAnchored). An over-long value cannot match.
      if (actual.length > MAX_REGEX_TEXT) return false;
      const hit = compiled.re.test(actual);
      return m.op === '=~' ? hit : !hit;
    }
    default:
      return false;
  }
}

/**
 * All matchers on a node must hold for the node to match (logical AND).
 * `every` short-circuits, which is also the least noisy behaviour: a regex we
 * cannot evaluate only warns when it was actually reached, i.e. when it could
 * have changed the verdict.
 */
function nodeMatches(
  matchers: Matcher[],
  labels: Map<string, string>,
  warnings: string[],
): boolean {
  return matchers.every((m) => matcherHolds(m, labels, warnings));
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Grouping inheritance.
 * ────────────────────────────────────────────────────────────────────────── */

/** Read `group_by` as a string array (drops non-string entries defensively). */
function readGroupBy(v: unknown): string[] | undefined {
  if (Array.isArray(v)) {
    const arr = v.filter((x): x is string => typeof x === 'string');
    return arr;
  }
  return undefined;
}

/**
 * Merge a child's own grouping/timer fields over the inherited ones. Any field
 * the child does not set is carried down from the parent unchanged.
 */
function inheritGrouping(parent: Grouping, route: RawRoute): Grouping {
  const own = readGroupBy(route.group_by);
  return {
    group_by: own !== undefined ? own : parent.group_by,
    group_wait:
      typeof route.group_wait === 'string' ? route.group_wait : parent.group_wait,
    group_interval:
      typeof route.group_interval === 'string'
        ? route.group_interval
        : parent.group_interval,
    repeat_interval:
      typeof route.repeat_interval === 'string'
        ? route.repeat_interval
        : parent.repeat_interval,
  };
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Label-input parsing.
 * ────────────────────────────────────────────────────────────────────────── */

/**
 * Parse the alert-labels textarea. Each non-empty, non-comment line is
 * `key=value` or `key="value"`. Whitespace around the key and the `=` is
 * tolerated; the value may be quoted (then unescaped) or bare. Lines that do
 * not contain `=` are reported as warnings and skipped. Never throws.
 */
function parseLabels(
  input: string,
  warnings: string[],
): Map<string, string> {
  const labels = new Map<string, string>();
  const lines = input.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (line === '' || line.startsWith('#')) continue;
    // `"my.label"="x"`: the name ends at its closing quote.
    const quoted = /^"((?:[^"\\]|\\.)+)"\s*=([\s\S]*)$/.exec(line);
    if (quoted) {
      labels.set(unquote(`"${quoted[1]}"`) ?? quoted[1], unquote(quoted[2]) ?? quoted[2].trim());
      continue;
    }
    const eq = line.indexOf('=');
    if (eq <= 0) {
      warnings.push(`Ignored label line without "key=value": "${rawLine.trim()}".`);
      continue;
    }
    const key = line.slice(0, eq).trim();
    if (!isValidLabelName(key)) {
      warnings.push(`Ignored label with invalid name: "${key}".`);
      continue;
    }
    const value = unquote(line.slice(eq + 1)) ?? line.slice(eq + 1).trim();
    labels.set(key, value);
  }
  return labels;
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Route resolution from the config document.
 * ────────────────────────────────────────────────────────────────────────── */

/**
 * Resolve the root route from a parsed YAML document. The input may be a full
 * Alertmanager config (use its `.route`) or a bare route object. Returns null
 * with a reason when no route can be found.
 */
function resolveRoot(doc: unknown): { route: RawRoute } | { error: string } {
  if (!isRecord(doc)) {
    return {
      error:
        'The config is not a YAML mapping. Provide an Alertmanager `route:` block or a full config containing one.',
    };
  }
  // Full config: top-level `route:` key.
  if (isRecord(doc.route)) {
    return { route: doc.route as RawRoute };
  }
  if ('route' in doc && doc.route !== undefined) {
    return { error: 'The top-level `route:` is present but is not a mapping.' };
  }
  // Bare route object: it should look like a route (have routes/receiver/match…).
  const looksLikeRoute =
    'receiver' in doc ||
    'routes' in doc ||
    'match' in doc ||
    'match_re' in doc ||
    'matchers' in doc ||
    'group_by' in doc;
  if (looksLikeRoute) {
    return { route: doc as RawRoute };
  }
  return {
    error:
      'No `route:` block found. Paste a full Alertmanager config or a bare route object (with `receiver`, `routes`, `match`/`matchers`, …).',
  };
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Load-time validation — what Alertmanager refuses before routing anything.
 * ────────────────────────────────────────────────────────────────────────── */

/** The keys of Alertmanager's `Route` struct; its YAML unmarshal is strict. */
const ROUTE_KEYS = new Set([
  'receiver',
  'group_by',
  'continue',
  'match',
  'match_re',
  'matchers',
  'mute_time_intervals',
  'active_time_intervals',
  'routes',
  'group_wait',
  'group_interval',
  'repeat_interval',
]);

/** The names a config defines; null when it has no list, so nothing can be checked. */
interface Defined {
  receivers: Set<string> | null;
  intervals: Set<string> | null;
  /** Undefined names already reported: each is named once. */
  reported: Set<string>;
}

/** The `name:` of each entry of a YAML list. */
function namesIn(list: unknown): string[] {
  return Array.isArray(list) ? list.filter(isRecord).map((entry) => scalarToString(entry.name)) : [];
}

/** The names that stand in a list more than once, each one time. */
function repeated(names: string[]): Set<string> {
  const seen = new Set<string>();
  const twice = new Set<string>();
  for (const name of names) (seen.has(name) ? twice : seen).add(name);
  return twice;
}

/**
 * Which receivers and time intervals the config defines. Most people paste only
 * the `route:` block, and then a name cannot be called undefined. A config with
 * `receivers:` is taken for the whole file, so its interval lists count too.
 */
function definedNames(doc: unknown, errors: string[]): Defined {
  const top: Record<string, unknown> = isRecord(doc) && isRecord(doc.route) ? doc : {};
  const receivers = 'receivers' in top ? namesIn(top.receivers) : null;
  const hasIntervals = 'time_intervals' in top || 'mute_time_intervals' in top;
  for (const name of repeated(receivers ?? [])) {
    errors.push(`notification config name "${name}" is not unique.`);
  }
  return {
    receivers: receivers && new Set(receivers),
    intervals:
      receivers || hasIntervals
        ? new Set([...namesIn(top.time_intervals), ...namesIn(top.mute_time_intervals)])
        : null,
    reported: new Set(),
  };
}

/** What Alertmanager accepts on a child route only. */
function checkRoot(root: RawRoute, errors: string[]): void {
  if (ownReceiver(root) === '') errors.push('root route must specify a default receiver.');
  if (root.continue === true) errors.push('cannot have continue in root route.');
  for (const kind of ['mute', 'active'] as const) {
    const used = root[`${kind}_time_intervals`];
    if (Array.isArray(used) && used.length > 0) {
      errors.push(`root route must not have any ${kind} time intervals.`);
    }
  }
}

/** Receivers and time intervals this route uses and the config does not define. */
function checkNames(node: RawRoute, isRoot: boolean, where: string, defined: Defined, errors: string[]): void {
  const check = (kind: 'receiver' | 'time interval', name: string, known: Set<string> | null) => {
    if (known === null || known.has(name) || defined.reported.has(`${kind} ${name}`)) return;
    defined.reported.add(`${kind} ${name}`);
    errors.push(`${where}: undefined ${kind} "${name}" used in route.`);
  };
  const receiver = ownReceiver(node);
  if (receiver !== '') check('receiver', receiver, defined.receivers);
  if (isRoot) return; // intervals are not allowed there at all
  for (const used of [node.mute_time_intervals, node.active_time_intervals]) {
    if (Array.isArray(used)) for (const name of used) check('time interval', scalarToString(name), defined.intervals);
  }
}

/** `group_by`: no label twice, and `...` (all labels) only on its own. */
function checkGroupBy(node: RawRoute, where: string, errors: string[]): void {
  if (!Array.isArray(node.group_by)) return;
  const labels = node.group_by.map(scalarToString);
  const named = labels.filter((l) => l !== '...');
  if (named.length > 0 && named.length < labels.length) {
    errors.push(`${where}: cannot have wildcard group_by (\`...\`) and other labels at the same time.`);
  }
  for (const name of repeated(named)) errors.push(`${where}: duplicated label "${name}" in group_by.`);
}

/** Prometheus `model.ParseDuration`: unit-ordered y w d h m s ms, or `0`. */
const DURATION_RE = /^(?:0|(?:\d+y)?(?:\d+w)?(?:\d+d)?(?:\d+h)?(?:\d+m)?(?:\d+s)?(?:\d+ms)?)$/;

/**
 * Walk the WHOLE tree (Alertmanager validates every route at load, reached or
 * not) and collect the errors that stop it loading: unknown keys, bad or zero
 * durations, unparseable matchers, regexes RE2 rejects, undefined names, and
 * what is not allowed on the root. Simulating a walk over such a config would show a route the real
 * Alertmanager can never take — an unparseable matcher dropped here turned its
 * route into a catch-all.
 */
function validateTree(
  node: RawRoute,
  isRoot: boolean,
  where: string,
  defined: Defined,
  errors: string[],
): void {
  for (const key of Object.keys(node)) {
    if (!ROUTE_KEYS.has(key)) errors.push(`${where}: unknown field \`${key}\`.`);
  }
  for (const key of ['group_wait', 'group_interval', 'repeat_interval'] as const) {
    const v = node[key];
    if (v === undefined || v === null) continue;
    const s = scalarToString(v);
    if (!DURATION_RE.test(s) || s === '') {
      errors.push(`${where}: \`${key}: ${s}\` is not a valid duration (use e.g. 30s, 5m, 4h).`);
    } else if (key !== 'group_wait' && !/[1-9]/.test(s)) {
      // `0`, `0s`, `0h0m`: `Route.UnmarshalYAML` in Alertmanager's config.go.
      errors.push(`${where}: ${key} cannot be zero.`);
    }
  }
  checkGroupBy(node, where, errors);
  const problems: string[] = [];
  const matchers = collectMatchers(node, problems);
  for (const p of problems) errors.push(`${where}: ${p}`);
  for (const m of matchers) {
    if (m.op !== '=~' && m.op !== '!~') continue;
    const pattern = expandQuotedText(m.value);
    const bad = re2UnsupportedSyntax(pattern);
    if (bad) errors.push(`${where}: regex "${m.value}" on \`${m.name}\` uses ${bad}.`);
    const bracket = unbalancedBracket(pattern);
    if (bracket) errors.push(`${where}: regex "${m.value}" on \`${m.name}\` does not compile: ${bracket}.`);
  }
  if (isRoot && (matchers.length > 0 || problems.length > 0)) {
    errors.push('root route must not have any matchers.');
  }
  if (isRoot) checkRoot(node, errors);
  checkNames(node, isRoot, where, defined, errors);
  const children = Array.isArray(node.routes) ? node.routes : [];
  children.forEach((child, i) => {
    if (isRecord(child)) {
      validateTree(child as RawRoute, false, `${where} → route #${i + 1}`, defined, errors);
    }
  });
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  The tree walk — the heart of the engine.
 * ────────────────────────────────────────────────────────────────────────── */

/**
 * Walk a matched route node. Resolves the receiver + grouping inherited at this
 * node, then evaluates child routes IN ORDER:
 *
 *   • The alert descends into the FIRST matching child (recursing).
 *   • If that child set `continue: true`, evaluation CONTINUES to later siblings
 *     (each of which may itself match and descend, again honouring `continue`).
 *   • If NO child matched (or the matched chain finished without a `continue`
 *     leaving siblings), THIS node is the terminal match and its receiver fires.
 *
 * `viaContinue` marks matches produced only because an ancestor opted into
 * `continue` — i.e. the second and subsequent matches on a sibling list.
 */
function walk(
  node: RawRoute,
  labels: Map<string, string>,
  parentReceiver: string,
  parentGrouping: Grouping,
  path: string[],
  warnings: string[],
  viaContinue: boolean,
  out: RouteMatch[],
): void {
  // Resolve receiver + grouping inherited at this node.
  const receiver = ownReceiver(node) || parentReceiver;
  const grouping = inheritGrouping(parentGrouping, node);

  // Compute THIS node's own matchers exactly once. The same array is reused for
  // the terminal RouteMatch below; computing it again would re-emit any parse
  // warnings (a malformed matcher would otherwise be reported twice — once when
  // the parent scanned this node as a child, once when it terminates here).
  const ownMatchers = nodeOwnMatchers(node, warnings);

  const children = Array.isArray(node.routes) ? node.routes : [];

  // Find matching children, honouring first-match-then-continue semantics.
  let matchedAny = false;
  let stopAfter = false;
  // Whether a PRIMARY (first) matching child has already been consumed. The
  // first matching sibling is the alert's primary path (viaContinue carried
  // unchanged); any later matching sibling is only reachable because an earlier
  // one set `continue: true`, so its subtree is flagged viaContinue.
  let primaryConsumed = false;
  for (let i = 0; i < children.length; i++) {
    if (stopAfter) break;
    const rawChild = children[i];
    if (!isRecord(rawChild)) {
      warnings.push(`Skipped child route #${i + 1}: it is not a mapping.`);
      continue;
    }
    const child = rawChild as RawRoute;
    const childMatchers = nodeOwnMatchers(child, warnings);
    if (!nodeMatches(childMatchers, labels, warnings)) continue;

    matchedAny = true;
    const childContinue = child.continue === true;
    const childLabel = childLabelOf(child, i, childMatchers);

    // The first matching child inherits this node's viaContinue unchanged;
    // every subsequent matching sibling is reached only via an earlier
    // `continue`, so OR in `true` for those descents.
    const childViaContinue = viaContinue || primaryConsumed;

    walk(
      child,
      labels,
      receiver,
      grouping,
      [...path, childLabel],
      warnings,
      childViaContinue,
      out,
    );
    primaryConsumed = true;

    // First matching child that does NOT continue stops the sibling scan; the
    // alert has found its branch. A child with `continue: true` lets the scan
    // proceed to later siblings.
    if (!childContinue) {
      stopAfter = true;
    }
  }

  // No matching child → this node is the terminal match. Reuse the matchers we
  // already computed (and whose warnings we already emitted) above.
  if (!matchedAny) {
    out.push({
      receiver,
      path,
      grouping,
      viaContinue,
      matchers: ownMatchers,
    });
  }
}

/**
 * Per-node matcher cache so a node's `Matcher[]` (and any parse warnings) are
 * computed exactly once even though a node is inspected both as a parent's
 * child and, if terminal, when it is recorded. Keyed by object identity.
 */
const nodeMatcherCache = new WeakMap<RawRoute, Matcher[]>();

/** Collect a node's own matchers once, caching the result (and its warnings). */
function nodeOwnMatchers(node: RawRoute, warnings: string[]): Matcher[] {
  const cached = nodeMatcherCache.get(node);
  if (cached) return cached;
  const computed = collectMatchers(node, warnings);
  nodeMatcherCache.set(node, computed);
  return computed;
}

/**
 * A readable label for a child route in the breadcrumb. Prefers its receiver,
 * else a compact rendering of its first matcher, else `route #N`.
 */
function childLabelOf(child: RawRoute, index: number, matchers: Matcher[]): string {
  const receiver = ownReceiver(child);
  if (receiver !== '') return receiver;
  if (matchers.length > 0) {
    const m = matchers[0];
    return `${m.name}${m.op}${m.value}`;
  }
  return `route #${index + 1}`;
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Public API.
 * ────────────────────────────────────────────────────────────────────────── */

/**
 * Match a sample alert against an Alertmanager route tree.
 *
 * @param configYaml      A full Alertmanager config (its `.route` is used) or a
 *                        bare route object, as YAML.
 * @param alertLabelsInput  Newline-separated `key=value` / `key="value"` lines.
 *
 * NEVER throws. A YAML parse failure or an unresolvable route returns
 * { ok:false, error, warnings:[] }; otherwise { ok:true, matches, warnings }.
 * The root route is always entered (it is the catch-all), so a structurally
 * valid tree always yields at least one match.
 */
export function matchRoute(
  configYaml: string,
  alertLabelsInput: string,
): MatchRouteResult {
  // 0. Defensive: contract is `string`, but never throw on null/non-string.
  if (typeof configYaml !== 'string' || configYaml.trim() === '') {
    return {
      ok: false,
      error: 'Paste an Alertmanager route tree (or a full config with a `route:` block).',
      warnings: [],
    };
  }

  // 1. Parse YAML. Any failure is a fatal, line-referenced error.
  let doc: unknown;
  try {
    doc = yaml.load(configYaml);
  } catch (e) {
    return {
      ok: false,
      error: `Could not parse YAML: ${describeYamlError(e)}`,
      warnings: [],
    };
  }

  // 2. Resolve the root route node.
  const resolved = resolveRoot(doc);
  if ('error' in resolved) {
    return { ok: false, error: resolved.error, warnings: [] };
  }
  const root = resolved.route;

  // 2b. Refuse a config Alertmanager itself would refuse to load.
  const loadErrors: string[] = [];
  const defined = definedNames(doc, loadErrors);
  validateTree(root, true, 'root', defined, loadErrors);
  if (loadErrors.length > 0) {
    return {
      ok: false,
      error: `Alertmanager would refuse to load this config: ${loadErrors.join(' ')}`,
      warnings: [],
    };
  }

  const warnings: string[] = [];

  // 3. Parse the alert labels.
  const labels = parseLabels(
    typeof alertLabelsInput === 'string' ? alertLabelsInput : '',
    warnings,
  );
  if (labels.size === 0) {
    warnings.push(
      'No alert labels were provided. Matching against an empty label set — every `match`/`matchers` clause is compared to empty strings.',
    );
  }

  // 4. The root receiver/grouping are the inheritance baseline. The root is
  //    always entered regardless of its own matchers (it is the catch-all), so
  //    we seed inheritance from it without testing it for a match.
  const rootReceiver = ownReceiver(root);
  const rootGrouping = inheritGrouping({}, root);

  const out: RouteMatch[] = [];
  try {
    walk(root, labels, rootReceiver, rootGrouping, ['root'], warnings, false, out);
  } catch (e) {
    return {
      ok: false,
      error: `Internal error while walking the route tree: ${String(e)}`,
      warnings,
    };
  }

  return { ok: true, matches: out, warnings };
}
