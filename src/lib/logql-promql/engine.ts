/**
 * LogQL ↔ PromQL Helper — the pure, client-side conversion engine.
 *
 * `convert(direction, query)` best-effort translates a single metric query
 * between Grafana Loki LogQL and Prometheus PromQL and returns a
 * {@link ConvertResult}: the translated `output`, a list of `notes` describing
 * what mapped, was approximated, or was dropped, and an `error` set only when
 * the input cannot be parsed at all.
 *
 * Design rules (load-bearing — the playground depends on them):
 *   • NEVER throws. Every failure path returns `{ output: '', notes, error }`.
 *   • Deterministic: same input → same output. No clocks, no randomness.
 *   • Best-effort, not a full grammar. We recognise the *common* metric-query
 *     shapes and degrade gracefully (with a note) on everything else.
 *
 * Shapes handled, in both directions:
 *   • Label matchers:   {job="api", level=~"error|warn"}  (=, !=, =~, !~)
 *   • Range-aggregations (LogQL):  rate(<sel> [5m]),
 *       count_over_time / bytes_rate / bytes_over_time / sum_over_time /
 *       avg_over_time / max_over_time / min_over_time
 *   • PromQL range functions:      rate / irate / increase / count_over_time /
 *       sum_over_time / avg_over_time / max_over_time / min_over_time (<m>[5m])
 *   • Vector aggregations:  sum / avg / min / max / count by(...) / without(...)
 *   • Comparisons and arithmetic with a NUMBER around the query, kept as written.
 *     A second query in the line is refused: see `splitAroundQuery`.
 *
 * Gaps we explain rather than guess (see notes):
 *   • LogQL line filters (|= "x", |~ "re", != …) and pipeline stages (| json,
 *     | logfmt, | label_format …) have NO PromQL equivalent — dropped + noted.
 *   • A PromQL leaf is a bare metric name; LogQL needs a *stream selector*.
 *     We synthesise `{__name__="<metric>"}` and note that Loki has no such
 *     series — the user must point it at a real log stream.
 */

import { base64UrlEncode, base64UrlDecode } from '../codec';
import type { ConvertResult, Direction, ShareState } from './types';

/* ────────────────────────────────────────────────────────────────────────
 * Small shared helpers
 * ──────────────────────────────────────────────────────────────────────── */

/** Build a failed result. Output is always empty on error. */
function fail(error: string, notes: string[] = []): ConvertResult {
  return { output: '', notes, error };
}

/** A label matcher: `name <op> "value"`. */
interface Matcher {
  name: string;
  op: '=' | '!=' | '=~' | '!~';
  value: string;
}

/** A parsed `{ ... }` selector: its matchers and any leading metric name. */
interface Selector {
  /** Bare metric/identifier prefix before the braces, if present (PromQL). */
  metric: string;
  matchers: Matcher[];
}

/** Escape a double-quoted label value for re-emission. */
function quote(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

/** Render a matcher list back to `{a="b", c=~"d"}` form (or `{}` when empty). */
function renderMatchers(matchers: Matcher[]): string {
  const inner = matchers.map((m) => `${m.name}${m.op}${quote(m.value)}`).join(', ');
  return `{${inner}}`;
}

/**
 * Parse the matcher list inside a `{ ... }` block (the text BETWEEN the braces).
 * Returns the matchers or `{ error }`. Tolerant of whitespace and a trailing
 * comma; never throws.
 */
function parseMatchers(inner: string): Matcher[] | { error: string } {
  const text = inner.trim();
  if (text === '') return [];

  const matchers: Matcher[] = [];
  let i = 0;
  const n = text.length;

  while (i < n) {
    // Skip whitespace and separating commas.
    while (i < n && (/\s/.test(text[i]) || text[i] === ',')) i += 1;
    if (i >= n) break;

    // Label name: a Prometheus/Loki identifier.
    const nameStart = i;
    while (i < n && /[A-Za-z0-9_]/.test(text[i])) i += 1;
    const name = text.slice(nameStart, i);
    if (name === '') {
      return { error: `Unexpected character “${text[i]}” in the label matchers.` };
    }

    while (i < n && /\s/.test(text[i])) i += 1;

    // Operator: =~, !~, !=, = (check the two-char ones first).
    let op: Matcher['op'] | null = null;
    if (text.startsWith('=~', i)) op = '=~';
    else if (text.startsWith('!~', i)) op = '!~';
    else if (text.startsWith('!=', i)) op = '!=';
    else if (text[i] === '=') op = '=';
    if (op === null) {
      return { error: `Expected =, !=, =~ or !~ after label “${name}”.` };
    }
    i += op.length;

    while (i < n && /\s/.test(text[i])) i += 1;

    // Quoted value (double-quoted; honour backslash escapes).
    if (text[i] !== '"') {
      return { error: `Label “${name}” must have a double-quoted value.` };
    }
    i += 1; // opening quote
    let value = '';
    let closed = false;
    while (i < n) {
      const ch = text[i];
      if (ch === '\\' && i + 1 < n) {
        const next = text[i + 1];
        value += next === 'n' ? '\n' : next === 't' ? '\t' : next;
        i += 2;
        continue;
      }
      if (ch === '"') {
        closed = true;
        i += 1;
        break;
      }
      value += ch;
      i += 1;
    }
    if (!closed) {
      return { error: `Unterminated quoted value for label “${name}”.` };
    }

    matchers.push({ name, op, value });
  }

  return matchers;
}

/**
 * Find the LAST top-level `{ ... }` selector in `text` and parse it. Returns the
 * selector plus the slices of text BEFORE and AFTER the braces, so callers can
 * inspect a metric-name prefix or a trailing pipeline. Returns `null` when there
 * is no brace block; `{ error }` when the braces are malformed.
 */
function extractSelector(
  text: string,
): { selector: Selector; before: string; after: string } | null | { error: string } {
  const open = text.indexOf('{');
  if (open === -1) return null;

  // Find the matching close brace (selectors don't nest in these languages).
  const close = text.indexOf('}', open);
  if (close === -1) {
    return { error: 'A selector is missing its closing “}”.' };
  }

  const inner = text.slice(open + 1, close);
  const parsed = parseMatchers(inner);
  if ('error' in parsed) return parsed;

  const before = text.slice(0, open).trim();
  const after = text.slice(close + 1).trim();

  // A bare identifier immediately before the braces is a PromQL metric name.
  let metric = '';
  const metricMatch = before.match(/([A-Za-z_:][A-Za-z0-9_:]*)\s*$/);
  if (metricMatch) metric = metricMatch[1];

  return { selector: { metric, matchers: parsed }, before, after };
}

/* ────────────────────────────────────────────────────────────────────────
 * Function name tables
 * ──────────────────────────────────────────────────────────────────────── */

/** LogQL range-aggregations → the closest PromQL range function. */
const LOGQL_RANGE_TO_PROMQL: Record<string, { fn: string; note?: string; noteFirst?: boolean }> = {
  rate: { fn: 'rate' },
  count_over_time: {
    fn: 'increase',
    note: 'count_over_time counts log lines. Prometheus keeps such a count in a counter, so it became increase(), which estimates how much the counter grew and can give a fraction. PromQL has a count_over_time too, but it counts scrapes, not events.',
    noteFirst: true,
  },
  bytes_rate: {
    fn: 'rate',
    note: 'bytes_rate measures bytes/second of log volume — there is no PromQL counterpart. Mapped to rate() over a placeholder counter; point it at a real bytes metric.',
  },
  bytes_over_time: {
    fn: 'sum_over_time',
    note: 'bytes_over_time sums log bytes in the window — no direct PromQL function. Mapped to sum_over_time() over a placeholder; substitute a real bytes metric.',
  },
  sum_over_time: { fn: 'sum_over_time' },
  avg_over_time: { fn: 'avg_over_time' },
  max_over_time: { fn: 'max_over_time' },
  min_over_time: { fn: 'min_over_time' },
  first_over_time: { fn: 'first_over_time', note: 'first_over_time needs Prometheus 3.14.' },
  last_over_time: { fn: 'last_over_time' },
  stdvar_over_time: { fn: 'stdvar_over_time' },
  stddev_over_time: { fn: 'stddev_over_time' },
  quantile_over_time: { fn: 'quantile_over_time' },
};

/** PromQL range functions → the closest LogQL range-aggregation. */
const PROMQL_RANGE_TO_LOGQL: Record<string, { fn: string; note?: string }> = {
  rate: { fn: 'rate' },
  irate: { fn: 'rate', note: 'LogQL has no irate(); rate() (average over the window) used instead.' },
  increase: {
    fn: 'count_over_time',
    note: 'increase() returns the counter delta over the window; the nearest LogQL shape is count_over_time() of matching log lines.',
  },
  count_over_time: { fn: 'count_over_time' },
  sum_over_time: { fn: 'sum_over_time' },
  avg_over_time: { fn: 'avg_over_time' },
  max_over_time: { fn: 'max_over_time' },
  min_over_time: { fn: 'min_over_time' },
  first_over_time: { fn: 'first_over_time' },
  last_over_time: { fn: 'last_over_time' },
  stdvar_over_time: { fn: 'stdvar_over_time' },
  stddev_over_time: { fn: 'stddev_over_time' },
  quantile_over_time: { fn: 'quantile_over_time' },
};

/** Vector aggregation operators shared (by name) between the two languages. */
const VECTOR_AGGREGATORS = new Set([
  'sum', 'avg', 'min', 'max', 'count', 'stddev', 'stdvar', 'topk', 'bottomk', 'count_values',
]);

/* ────────────────────────────────────────────────────────────────────────
 * Top-level expression decomposition
 *
 * Both languages share the shape:
 *     [agg-op] [by/without(labels)] ( <range-fn>( <inner> [range] ) )
 * We peel that outer aggregation off (if present), translate the inner
 * range-expression, then re-wrap. The peeling is intentionally lenient.
 * ──────────────────────────────────────────────────────────────────────── */

/** A peeled outer vector aggregation. */
interface OuterAgg {
  op: string;
  /** "by" | "without" | "" (no grouping). */
  grouping: 'by' | 'without' | '';
  labels: string[];
  /** The expression inside the aggregation's parentheses. */
  inner: string;
  /**
   * Anything left over after the aggregation body and its grouping clause —
   * typically a threshold comparison (`> 0.2`) or a binary operator. Both
   * languages accept these verbatim, so the caller re-appends it rather than
   * dropping it on the floor.
   */
  tail: string;
}

/** Index of the quote that ends the quoted text at `text[i]` (or the last index). */
function skipQuoted(text: string, i: number): number {
  const q = text[i];
  let j = i + 1;
  while (j < text.length && text[j] !== q) j += text[j] === '\\' && q !== '`' ? 2 : 1;
  return Math.min(j, text.length - 1);
}

const isQuote = (c: string): boolean => c === '"' || c === "'" || c === '`';

/** Find the matching close paren for the open paren at `text[openIdx]`. */
function matchParen(text: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < text.length; i += 1) {
    if (isQuote(text[i])) i = skipQuoted(text, i);
    else if (text[i] === '(') depth += 1;
    else if (text[i] === ')') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Try to peel a leading vector aggregation (`sum by (x) ( … )`). Both
 * `agg by(...) ( … )` and `agg( … ) by (...)` orderings are accepted (PromQL
 * allows the modifier on either side). Returns `null` when `text` is not a
 * recognised aggregation; `{ error }` on a malformed one.
 */
function peelOuterAgg(text: string): OuterAgg | null | { error: string } {
  const t = text.trim();
  const head = t.match(/^([A-Za-z_][A-Za-z0-9_]*)\b/);
  if (!head) return null;
  const op = head[1];
  if (!VECTOR_AGGREGATORS.has(op)) return null;

  let rest = t.slice(op.length).trim();

  let grouping: OuterAgg['grouping'] = '';
  let labels: string[] = [];

  /** Consume a leading `by(...)` / `without(...)` clause from `rest`, if present. */
  function consumeGrouping(): { error: string } | null {
    const g = rest.match(/^(by|without)\b/);
    if (!g) return null;
    const kw = g[1] as 'by' | 'without';
    let after = rest.slice(kw.length).trim();
    if (after[0] !== '(') return { error: `Expected “(” after ${kw} in the aggregation.` };
    const cl = matchParen(after, 0);
    if (cl === -1) return { error: `Unclosed “(” after ${kw}.` };
    const labelText = after.slice(1, cl);
    labels = labelText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    grouping = kw;
    rest = after.slice(cl + 1).trim();
    return null;
  }

  // by/without may appear before the parenthesised body.
  const preErr = consumeGrouping();
  if (preErr) return preErr;

  // The aggregation body: a parenthesised expression.
  if (rest[0] !== '(') {
    // Not the agg(...) shape we handle — let the caller treat the whole thing
    // as a plain range-expression.
    return null;
  }
  const close = matchParen(rest, 0);
  if (close === -1) return { error: `Unclosed “(” in the ${op}() aggregation.` };
  const inner = rest.slice(1, close);
  const tail = rest.slice(close + 1).trim();

  // by/without may instead trail the body (PromQL).
  let leftover = tail;
  if (grouping === '' && tail) {
    rest = tail;
    const postErr = consumeGrouping();
    if (postErr) return postErr;
    // consumeGrouping() advances `rest` past the clause it consumed; whatever
    // remains is a genuine trailing expression.
    leftover = grouping === '' ? tail : rest;
  }

  return { op, grouping, labels, inner, tail: leftover.trim() };
}

/* ────────────────────────────────────────────────────────────────────────
 * Calculations around the query
 *
 * `100 * rate(x[5m]) > 5` is one query with arithmetic around it. Both languages
 * read that arithmetic the same way, so it is kept as written. A second QUERY in
 * the line is refused: converting only one side gives half of each language, and
 * without its line filter an error ratio divides a query by itself.
 * ──────────────────────────────────────────────────────────────────────── */

/** What stands around a query: the signs, and whether another query is in it. */
interface Around {
  secondQuery: boolean;
  /** The operator beside the other query, else the last one; null when what follows is no query. */
  op: string | null;
  /** Where the first thing that is not a number, sign or bracket starts. */
  end: number;
}

const NUMBER_RE = /^(?:0x[0-9a-f]+|(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(?![\w.])/i;
const SIGN_RE = /^(?:==|!=|>=|<=|[-+*/%^<>])/;
const WORD_RE = /^[\p{L}_][\p{L}\p{N}_:]*/u;

/** Read numbers, signs and brackets from the start of `text` until something else comes. */
function readAround(text: string): Around {
  let op: string | null = null;
  // After a sign or an opening bracket, `-` belongs to the number behind it.
  let afterSign = false;
  let i = 0;
  while (i < text.length) {
    const rest = text.slice(i);
    if (rest[0] === '#') break; // a comment runs to the end of the line
    const number = NUMBER_RE.exec(rest);
    if (number) {
      afterSign = false;
      i += number[0].length;
      continue;
    }
    const sign = SIGN_RE.exec(rest);
    if (sign) {
      if (!afterSign) op = sign[0];
      afterSign = true;
      i += sign[0].length;
      continue;
    }
    // `5m`: a duration is neither a number nor a second query.
    if (/^\d/.test(rest)) return { secondQuery: true, op: null, end: i };
    const word = WORD_RE.exec(rest)?.[0] ?? '';
    if (/^(?:and|or|unless|atan2)$/i.test(word)) return { secondQuery: true, op: word, end: i };
    if (rest[0] === '{' || (word && !/^(?:bool|inf|nan)$/i.test(word))) return { secondQuery: true, op, end: i };
    if (word ? !/bool/i.test(word) : rest[0] === ')') afterSign = false;
    else if (rest[0] === '(') afterSign = true;
    i += word.length || 1;
  }
  return { secondQuery: false, op, end: text.length };
}

/** Length of the query at the start of `text`: a call, or a selector with its modifiers. */
function queryLength(text: string, toPromql: boolean): number {
  const name = /^[A-Za-z_:][A-Za-z0-9_:]*/.exec(text)?.[0] ?? '';
  const body = name.length + (/^\s*/.exec(text.slice(name.length))?.[0].length ?? 0);

  if (name && text[body] === '(') {
    const close = matchParen(text, body);
    if (close === -1) return text.length;
    // LogQL lets a range aggregation carry its own grouping.
    const grouping = toPromql ? /^\s*(?:by|without)\s*\([^)]*\)/.exec(text.slice(close + 1)) : null;
    return close + 1 + (grouping?.[0].length ?? 0);
  }
  // A log selector without a range aggregation is no metric query: read it whole.
  if (toPromql) return text.length;

  let end = name.length;
  if (text[body] === '{') {
    let close = body;
    while (close < text.length && text[close] !== '}') {
      close = isQuote(text[close]) ? skipQuoted(text, close) + 1 : close + 1;
    }
    end = Math.min(close + 1, text.length);
  }
  const modifiers = /^(?:\s*(?:\[[^\]]*\]|offset\s+-?\w+|@\s*(?:\w+\(\s*\)|[\d.]+)))+/i.exec(text.slice(end));
  return end + (modifiers?.[0].length ?? 0);
}

interface SplitQuery {
  /** Numbers, signs and opening brackets in front, as written. */
  lead: string;
  query: string;
  /** What follows the query, trimmed. */
  tail: string;
}

/** Split `1 - rate(x[5m]) > 0` into what stands before, the query, and what follows. */
function splitAroundQuery(text: string, toPromql: boolean): SplitQuery {
  const start = readAround(text);
  const lead = text.slice(0, start.end);
  // Nothing but numbers, or a lead no operator ends: let the translator refuse it.
  if (!start.secondQuery || (lead.trim() !== '' && !/[-+*/%^<>=(]\s*(?:bool\s*)?$/i.test(lead))) {
    return { lead: '', query: text, tail: '' };
  }
  const rest = text.slice(lead.length);
  const length = queryLength(rest, toPromql);
  return { lead, query: rest.slice(0, length).trim(), tail: rest.slice(length).trim() };
}

/** Is there a line filter, parser or other pipeline stage in this LogQL query? */
function hasPipeline(query: string): boolean {
  // One pass, so a long line cannot slow it down: quoted text becomes one `"`, and
  // what stands in braces (`env=~"a|b"`) is left out.
  let bare = '';
  let inBraces = false;
  for (let i = 0; i < query.length; i += 1) {
    const c = query[i];
    if (isQuote(c)) i = skipQuoted(query, i);
    if (c === '{') inBraces = true;
    else if (c === '}') inBraces = false;
    else if (!inBraces) bare += isQuote(c) ? '"' : c;
  }
  return /\||!~|!=\s*"/.test(bare);
}

/** The error for a tail that is more than a calculation with a number, else null. */
function tailError(tail: string, wholeQuery: string, toPromql: boolean, lead: string): string | null {
  const around = readAround(tail);
  if (!around.secondQuery) {
    // Only numbers, signs and `bool` are left here, and perhaps a comment.
    const odd = !toPromql && /inf|nan|0x\w+/i.exec(`${lead} ${tail}`.replace(/#.*/g, ''));
    return odd
      ? `LogQL has no “${odd[0]}”, only numbers such as 0.5 or 1e9.`
      : null;
  }
  if (around.op === null) {
    return (
      `Could not read “${tail}” behind the query. Only a comparison or a calculation ` +
      'with a number can stand there.'
    );
  }
  return (
    'This is a calculation with two queries, and only one can be converted at a time. ' +
    `Convert each side of “${around.op}” on its own, then join the results with “${around.op}” again.` +
    (toPromql && hasPipeline(wholeQuery)
      ? ' Mind the line filter or parser: PromQL has none. Without it both sides of an error ratio ' +
        'are the same query, and the result is always 1. Each side needs its own metric.'
      : '')
  );
}

/** Put the untouched calculation back around the converted query, and say so. */
function rejoin(lead: string, converted: string, tail: string, notes: string[]): string {
  const sameMeaning =
    'comparison and binary operators have the same meaning in both languages. ' +
    'Verify it against your data.';
  if (lead) {
    notes.push(`Carried the leading expression “${lead.trim()}” through unchanged — ${sameMeaning}`);
  }
  if (tail) {
    notes.push(`Carried the trailing expression “${tail}” through unchanged — ${sameMeaning}`);
  }
  return `${lead}${converted}${tail && !tail.startsWith(')') ? ' ' : ''}${tail}`;
}

/* ────────────────────────────────────────────────────────────────────────
 * Range-expression translation (the leaf level)
 * ──────────────────────────────────────────────────────────────────────── */

/** Match a `fn ( <body> )` call, returning the name and inner body. */
function parseCall(text: string): { fn: string; body: string } | null {
  const t = text.trim();
  const m = t.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
  if (!m) return null;
  const openIdx = t.indexOf('(', m[1].length);
  const close = matchParen(t, openIdx);
  if (close === -1) return null;
  // Anything trailing the call (other than whitespace) means this isn't a clean
  // single call — let the caller decide.
  if (t.slice(close + 1).trim() !== '') return null;
  return { fn: m[1], body: t.slice(openIdx + 1, close) };
}

/**
 * Pull a trailing `[5m]` (or `[1h:]`) range, plus an optional `offset 1d` after
 * it, off a selector body. Both languages spell `<sel>[range] offset <dur>`, so
 * the offset is returned ready to re-emit (` offset 1d`, or '').
 */
function splitRange(body: string): { sel: string; range: string | null; offset: string } {
  const m = body.match(/\[([^\]]*)\]\s*(?:offset\s+(-?[0-9a-z]+))?\s*$/i);
  if (!m || m.index === undefined) return { sel: body.trim(), range: null, offset: '' };
  return {
    sel: body.slice(0, m.index).trim(),
    range: m[1].trim(),
    offset: m[2] ? ` offset ${m[2]}` : '',
  };
}

/** Both languages reject a range function with no `[range]`; never invent one. */
function missingRange(lang: string, fn: string): { error: string } {
  return {
    error: `${fn}() needs a [range] on its selector — ${lang} rejects it without one (e.g. ${fn}(… [5m])).`,
  };
}

/**
 * Range functions whose FIRST argument is a scalar rather than the selector.
 * Both languages spell `quantile_over_time(φ, <selector>[range])`, so the φ has
 * to survive the round trip — dropping it emits a call that is invalid in
 * either language.
 */
const LEADING_SCALAR_FNS = new Set(['quantile_over_time']);

/**
 * Split `0.99, {app="x"} [5m]` into its leading scalar argument and the rest.
 * Returns null when there is no top-level comma. Depth-aware so a comma inside
 * `{…}`, `(…)` or `[…]` is not mistaken for the argument separator.
 */
function splitLeadingArg(body: string): { arg: string; rest: string } | null {
  let depth = 0;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (c === '(' || c === '[' || c === '{') depth++;
    else if (c === ')' || c === ']' || c === '}') depth--;
    else if (c === ',' && depth === 0) {
      return { arg: body.slice(0, i).trim(), rest: body.slice(i + 1).trim() };
    }
  }
  return null;
}

/* ── LogQL → PromQL ──────────────────────────────────────────────────────── */

/** Translate the inner range-expression of a LogQL query to PromQL. */
function logqlRangeToPromql(text: string, notes: string[]): string | { error: string } {
  // LogQL lets an unwrapped range aggregation carry its own grouping
  // (`quantile_over_time(…) by (host)`); PromQL range functions cannot.
  const grouped = text.match(/\)\s*((?:by|without)\s*\([^)]*\))\s*$/);
  if (grouped && grouped.index !== undefined) {
    text = text.slice(0, grouped.index + 1);
    notes.push(
      `Dropped the range-aggregation grouping “${grouped[1]}” — PromQL range functions take no ` +
        'by/without clause. Wrap the result in an aggregation (e.g. max by (…) (…)) if you need it.',
    );
  }
  const call = parseCall(text);
  if (!call) {
    return {
      error:
        'Could not recognise a LogQL metric query. Expected something like ' +
        'rate({job="api"} |= "error" [5m]) or count_over_time({app="x"}[1m]).',
    };
  }

  const map = LOGQL_RANGE_TO_PROMQL[call.fn];
  if (!map) {
    return {
      error: `Unsupported LogQL range function “${call.fn}”. Supported: ${Object.keys(
        LOGQL_RANGE_TO_PROMQL,
      ).join(', ')}.`,
    };
  }
  if (map.note) {
    if (map.noteFirst) notes.unshift(map.note);
    else notes.push(map.note);
  }

  const { lead, body } = takeLeadingScalar(call.fn, call.body, notes);

  const { sel: selBody, range, offset } = splitRange(body);
  if (!range) return missingRange('Loki', call.fn);

  const extracted = extractSelector(selBody);
  if (extracted && 'error' in extracted) return extracted;
  if (!extracted) {
    return { error: 'The LogQL selector has no “{…}” stream selector to translate.' };
  }

  const { selector, after } = extracted;

  const unwrap = after.match(/\|\s*unwrap\s+(?:(?:duration_seconds|duration|bytes)\(\s*([A-Za-z0-9_]+)\s*\)|([A-Za-z0-9_]+))/);
  if (unwrap) {
    notes.push(
      `“unwrap ${unwrap[1] ?? unwrap[2]}” makes an extracted log label the sample value. PromQL samples ` +
        'are already numbers — point the query at a metric that records that value.',
    );
  }

  // LogQL pipeline stages (line filters, parsers, label filters) live after the
  // selector and have no PromQL analog — surface them, then drop.
  if (after) {
    notes.push(
      `Dropped the LogQL pipeline “${after}”. PromQL has no log-line filters or ` +
        'parser stages (|=, |~, | json, | logfmt, | label_format, …) — apply that ' +
        'filtering with label matchers on your Prometheus metric instead.',
    );
  }

  // PromQL keeps label matchers but needs a metric name, not a log stream.
  notes.push(
    'PromQL selects a metric, not a log stream. Replace the {…} matchers with a real ' +
      'Prometheus metric name (e.g. http_requests_total{…}); the labels are kept as-is.',
  );

  const matcherText = renderMatchers(selector.matchers);
  return `${map.fn}(${lead}${matcherText}[${range}]${offset})`;
}

/**
 * Peel a leading scalar argument off a range-function body when the function
 * takes one (see {@link LEADING_SCALAR_FNS}), returning it pre-formatted for
 * re-emission. Warns rather than throwing when it is missing, so a malformed
 * call still produces a best-effort translation.
 */
function takeLeadingScalar(
  fn: string,
  rawBody: string,
  notes: string[],
): { lead: string; body: string } {
  if (!LEADING_SCALAR_FNS.has(fn)) return { lead: '', body: rawBody };
  const split = splitLeadingArg(rawBody);
  if (!split) {
    notes.push(
      `${fn}() takes a quantile as its first argument (e.g. ${fn}(0.99, …)); none was found, ` +
        'so the translated query is incomplete — add the quantile manually.',
    );
    return { lead: '', body: rawBody };
  }
  return { lead: `${split.arg}, `, body: split.rest };
}

/* ── PromQL → LogQL ──────────────────────────────────────────────────────── */

/** Translate the inner range-expression of a PromQL query to LogQL. */
function promqlRangeToLogql(text: string, notes: string[]): string | { error: string } {
  const call = parseCall(text);

  // A bare instant vector (`http_requests_total{…}`) with no range function:
  // LogQL has no instant metric selector — it always needs a range-aggregation.
  if (!call) {
    const extracted = extractSelector(text);
    if (extracted && 'error' in extracted) return extracted;
    // The selector has to be the whole text. `topk(5, rate(x{…}[5m]))` holds one
    // too, and wrapping that would drop everything around it.
    const isBare = extracted
      ? extracted.before === extracted.selector.metric && /^(?:$|\[|@|offset\b)/i.test(extracted.after)
      : /^[A-Za-z_:][A-Za-z0-9_:]*$/.test(text.trim());
    if (!isBare) {
      return {
        error:
          'Could not recognise a PromQL query. Expected something like ' +
          'rate(http_requests_total{job="api"}[5m]) or sum by(job)(rate(metric[1m])).',
      };
    }
    const selector: Selector =
      extracted && !('error' in extracted)
        ? extracted.selector
        : { metric: text.trim(), matchers: [] };
    notes.push(
      'A bare PromQL selector has no LogQL equivalent — LogQL metric queries must ' +
        'wrap a stream in a range-aggregation. Wrapped it in count_over_time([5m]); ' +
        'adjust the function and range to suit.',
    );
    const streamSel = promqlSelectorToLogqlStream(selector, notes);
    return `count_over_time(${streamSel} [5m])`;
  }

  const map = PROMQL_RANGE_TO_LOGQL[call.fn];
  if (!map) {
    return {
      error: `Unsupported PromQL range function “${call.fn}”. Supported: ${Object.keys(
        PROMQL_RANGE_TO_LOGQL,
      ).join(', ')}.`,
    };
  }
  if (map.note) notes.push(map.note);
  // Loki reads a number out of a log line only through unwrap.
  if (!/^rate|^count/.test(map.fn)) {
    notes.push(
      `Loki refuses ${map.fn}() without unwrap and the label that holds the number, ` +
        'e.g. {…} | logfmt | unwrap duration [5m].',
    );
  }

  const { lead, body } = takeLeadingScalar(call.fn, call.body, notes);

  const { sel: selBody, range, offset } = splitRange(body);
  if (!range) return missingRange('Prometheus', call.fn);

  const extracted = extractSelector(selBody);
  if (extracted && 'error' in extracted) return extracted;

  let selector: Selector;
  if (extracted) {
    selector = extracted.selector;
    // Mirror of the LogQL->PromQL direction, which already surfaces a dropped
    // pipeline. Anything trailing the PromQL selector (`offset 1h`, `@ end()`)
    // was previously discarded in silence while the UI reported a clean map.
    if (extracted.after) {
      notes.push(
        `Dropped the PromQL modifier “${extracted.after}”. Re-add the equivalent in LogQL ` +
          'if you need it (LogQL supports `offset`, but not `@` modifiers).',
      );
    }
  } else {
    // Bare metric name inside the range function, e.g. rate(up[5m]).
    const bare = selBody.trim();
    if (!/^[A-Za-z_:][A-Za-z0-9_:]*$/.test(bare)) {
      return { error: `Could not parse the selector inside ${call.fn}(): “${selBody}”.` };
    }
    selector = { metric: bare, matchers: [] };
  }

  const streamSel = promqlSelectorToLogqlStream(selector, notes);
  return `${map.fn}(${lead}${streamSel} [${range}]${offset})`;
}

/**
 * Turn a PromQL selector (metric name + matchers) into a LogQL stream selector.
 * The metric name becomes a synthetic `__name__` matcher with a note, since
 * Loki has no metric series — only labelled log streams.
 */
function promqlSelectorToLogqlStream(selector: Selector, notes: string[]): string {
  const matchers = [...selector.matchers];
  if (selector.metric) {
    matchers.unshift({ name: '__name__', op: '=', value: selector.metric });
    notes.push(
      `Loki has no metric named “${selector.metric}”. Kept it as {__name__="${selector.metric}"} ` +
        'for reference, but you must point this at a real log stream (e.g. {job="…"}) for it to run.',
    );
  } else if (matchers.length === 0) {
    notes.push(
      'The selector had no labels. Loki requires at least one stream label — add one ' +
        '(e.g. {job="…"}) before running this in Loki.',
    );
  }
  return renderMatchers(matchers);
}

/* ────────────────────────────────────────────────────────────────────────
 * Top-level convert()
 * ──────────────────────────────────────────────────────────────────────── */

/**
 * Translate a single metric query between LogQL and PromQL.
 *
 * @param direction Which way to translate.
 * @param query     The source query string.
 * @returns A {@link ConvertResult}. Never throws; unparseable input yields
 *          `{ output: '', notes, error }`.
 */
export function convert(direction: Direction, query: string): ConvertResult {
  const notes: string[] = [];

  if (typeof query !== 'string') return fail('No query was provided.');
  const trimmed = query.replace(/\r/g, '').trim();
  if (trimmed === '') {
    return fail('The query is empty. Paste a LogQL or PromQL metric query to translate.');
  }
  if (direction !== 'logql-to-promql' && direction !== 'promql-to-logql') {
    return fail('Unknown conversion direction.');
  }

  // Reject obvious multi-line / multi-statement pastes early with a clear hint.
  if (/\n/.test(trimmed)) {
    return fail('Please paste a single query on one line.');
  }

  const toPromql = direction === 'logql-to-promql';

  // ── Peel an optional outer vector aggregation (sum/avg/… by/without(...)). ──
  const outer = splitAroundQuery(trimmed, toPromql);
  const peeled = peelOuterAgg(trimmed.slice(outer.lead.length));
  if (peeled && 'error' in peeled) return fail(peeled.error, notes);

  // One query, with or without a calculation around it.
  const translateRange = (text: string): string | { error: string } => {
    const part = splitAroundQuery(text, toPromql);
    const bad = tailError(part.tail, trimmed, toPromql, part.lead);
    if (bad) return { error: bad };
    // Brackets alone, `(up{job="x"})`, are no calculation.
    const signs = `${part.lead} ${part.tail}`.replace(/#.*/g, '');
    if (!toPromql && /[-+*/%^<>=]/.test(signs) && !parseCall(part.query)) {
      const compares = /[<>]|[=!]=/.test(signs);
      return {
        error:
          `A bare selector with a ${compares ? 'comparison' : 'calculation'} has no LogQL form: ` +
          `“${part.query}” is a stored value, and Loki can only count or measure log lines. ` +
          'Put a range function around it first, e.g. rate(…[5m]).',
      };
    }
    const converted = toPromql
      ? logqlRangeToPromql(part.query, notes)
      : promqlRangeToLogql(part.query, notes);
    return typeof converted === 'string' ? rejoin(part.lead, converted, part.tail, notes) : converted;
  };

  if (peeled) {
    const bad = tailError(peeled.tail, trimmed, toPromql, outer.lead);
    if (bad) return fail(bad);

    // Note operators that aren't symmetric across the languages.
    if (peeled.op === 'count_values') {
      notes.push(
        'count_values is a PromQL aggregation with no LogQL equivalent and may not translate cleanly.',
      );
    }
    if ((peeled.op === 'topk' || peeled.op === 'bottomk') && toPromql) {
      notes.push(`${peeled.op} exists in both languages but takes a leading numeric argument; verify the count.`);
    }

    const innerOut = translateRange(peeled.inner.trim());
    if (typeof innerOut !== 'string') return fail(innerOut.error, notes);

    // Re-assemble the aggregation. Both languages share `op by/without(...)(…)`.
    const grouping =
      peeled.grouping === ''
        ? ''
        : ` ${peeled.grouping}(${peeled.labels.join(', ')})`;
    // Re-append anything that trailed the aggregation (a threshold comparison
    // or binary operator with a number). Both languages accept these verbatim,
    // so carrying them through is a truer translation than dropping them — and
    // dropping them silently inverted the meaning of every alert-rule expression.
    const output = rejoin(outer.lead, `${peeled.op}${grouping}(${innerOut})`, peeled.tail, notes);
    return { output, notes };
  }

  // ── No outer aggregation: translate the (range-)expression directly. ──
  const out = translateRange(trimmed);
  if (typeof out !== 'string') return fail(out.error, notes);
  return { output: out, notes };
}

/* ────────────────────────────────────────────────────────────────────────
 * Shareable-URL state (base64url in the location hash)
 * ──────────────────────────────────────────────────────────────────────── */

/**
 * Encode the current direction + query into a URL hash fragment, e.g.
 *   "#s=eyJkaXJlY3Rpb24iOiJsb2dxbC10by1wcm9tcWwiLCJxdWVyeSI6Ii4uLiJ9".
 */
export function encodeState(direction: Direction, query: string): string {
  const payload: ShareState = { direction, query };
  return '#s=' + base64UrlEncode(JSON.stringify(payload));
}

/**
 * Decode the current `location.hash` into a ShareState, or null when absent /
 * malformed. SSR-safe: returns null when `window` is undefined.
 */
export function decodeState(): ShareState | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash ?? '';
  const m = hash.match(/[#&]s=([^&]+)/);
  if (!m) return null;
  try {
    const json = base64UrlDecode(m[1]);
    const parsed = JSON.parse(json) as Partial<ShareState>;
    if (
      (parsed.direction === 'logql-to-promql' || parsed.direction === 'promql-to-logql') &&
      typeof parsed.query === 'string'
    ) {
      return { direction: parsed.direction, query: parsed.query };
    }
    return null;
  } catch {
    return null;
  }
}
