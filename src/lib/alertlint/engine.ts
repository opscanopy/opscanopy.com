/**
 * AlertLint preview engine — a CLIENT-SIDE, deterministic evaluator that gives
 * honest pass/fail feedback on Grafana Loki alerting & recording rules.
 *
 * ┌──────────────────────────────────────────────────────────────────────────┐
 * │  THIS IS A PREVIEW SUBSET OF LogQL — NOT THE REAL LOKI ENGINE.             │
 * │                                                                            │
 * │  The production engine will be Loki's own query path compiled to WASM.    │
 * │  Until then, this file implements just enough of LogQL to run the bundled │
 * │  examples and similarly-shaped, hand-written rules:                       │
 * │                                                                            │
 * │    • stream selectors:        {app="foo", level="error"}                  │
 * │    • equality matchers:       label="v"  /  label!="v"                     │
 * │    • regex matchers:          label=~"re" / label!~"re"                    │
 * │    • line filters:            |= "x"  != "x"  |~ "re"  !~ "re"             │
 * │    • metric queries:          count_over_time(<logsel> [<range>])         │
 * │                               rate(<logsel> [<range>])                     │
 * │    • aggregation:             sum( <metric> )   sum by (l) ( <metric> )    │
 * │    • comparison thresholds:   > >= < <= ==                                  │
 * │                                                                            │
 * │  Anything outside this subset is reported as an error rather than guessed. │
 * │  The clock is SYNTHETIC: time is derived purely from log offsets and the   │
 * │  test's eval_time, never from wall-clock — so runs are reproducible.       │
 * └──────────────────────────────────────────────────────────────────────────┘
 */

import yaml from 'js-yaml';
import { checkRegexSafety } from '../regex-safety';
import type { RunResult, TestResult } from './types';

/* ────────────────────────────────────────────────────────────────────────── *
 *  Parsed-document shapes (loose — user input is validated as we read it).
 * ────────────────────────────────────────────────────────────────────────── */

interface LokiRule {
  alert?: string;
  record?: string;
  expr: string;
  for?: string;
  labels?: Record<string, string>;
  annotations?: Record<string, string>;
}

interface LokiRuleGroup {
  name?: string;
  rules?: LokiRule[];
}

interface LokiRulerFile {
  groups?: LokiRuleGroup[];
}

interface TestLogStream {
  stream?: Record<string, string>;
  logs?: string[];
}

interface ExpAlert {
  exp_labels?: Record<string, string>;
  exp_annotations?: Record<string, string>;
}

interface AlertRuleTest {
  eval_time?: string;
  alertname?: string;
  exp_alerts?: ExpAlert[];
}

interface ExpSample {
  value?: number;
  labels?: string | Record<string, string>;
}

interface RecordingRuleTest {
  eval_time?: string;
  record?: string;
  exp_samples?: ExpSample[];
}

interface TestCase {
  interval?: string;
  input_streams?: TestLogStream[];
  alert_rule_test?: AlertRuleTest[];
  recording_rule_test?: RecordingRuleTest[];
}

interface TestFile {
  rule_files?: string[];
  evaluation_interval?: string;
  tests?: TestCase[];
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Errors carrying enough context for a line-referenced message.
 * ────────────────────────────────────────────────────────────────────────── */

class EvalError extends Error {}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Duration / offset parsing.  Supports the units used by Loki tests:
 *  s, m, h, d, w  (e.g. "30s", "6m", "1h").  Returns seconds.
 * ────────────────────────────────────────────────────────────────────────── */

const UNIT_SECONDS: Record<string, number> = {
  ms: 0.001,
  s: 1,
  m: 60,
  h: 3600,
  d: 86400,
  w: 604800,
};

/**
 * The whole string must be an optional sign followed by one or more
 * `<integer><unit>` terms — the Prometheus/Loki duration grammar.
 *
 * Anchoring matters: a scanning regex `(\d+)(s|m|h|d|w)` finds a unit ANYWHERE,
 * so "500ms" read as 500 *minutes*, "1.5h" silently became 5 hours, and "-5m"
 * lost its sign. `ms` must be tried before the single-letter units.
 */
const DURATION_RE = /^([+-])?((?:\d+(?:ms|[smhdw]))+)$/i;
const DURATION_TERM_RE = /(\d+)(ms|[smhdw])/gi;

/** Parse a Prometheus/Loki style duration like "0m", "30s", "1h30m" → seconds. */
function parseDuration(raw: string | number | undefined, ctx: string): number {
  if (raw === undefined || raw === null) return 0;
  if (typeof raw === 'number') return raw; // already seconds
  const s = String(raw).trim();
  if (s === '') return 0;
  if (/^[+-]?0+$/.test(s)) return 0; // bare "0" is a valid zero duration

  const whole = s.match(DURATION_RE);
  if (!whole) {
    throw new EvalError(`Could not parse duration "${raw}" in ${ctx}. Use units like 30s, 5m, 1h.`);
  }

  // Compound durations ("1h30m") sum their terms.
  let total = 0;
  DURATION_TERM_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = DURATION_TERM_RE.exec(whole[2])) !== null) {
    total += Number(m[1]) * UNIT_SECONDS[m[2].toLowerCase()];
  }
  return whole[1] === '-' ? -total : total;
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Log store.  Each entry has an absolute synthetic timestamp (seconds from
 *  t=0) and the stream labels it belongs to, plus the raw line text.
 * ────────────────────────────────────────────────────────────────────────── */

interface LogEntry {
  t: number; // synthetic seconds from t=0
  labels: Record<string, string>;
  line: string;
}

/**
 * Build the in-memory log store from the test's input_streams.
 * Each log line is "<offset> <message>", e.g. "0m  Failed password for root".
 * The offset is the time (from t=0) the line was emitted; the remainder of the
 * string (after the first run of whitespace) is the log line content.
 */
function buildLogStore(streams: TestLogStream[]): LogEntry[] {
  const store: LogEntry[] = [];
  streams.forEach((stream, si) => {
    const labels = stream.stream ?? {};
    const logs = stream.logs ?? [];
    logs.forEach((raw, li) => {
      const text = String(raw);
      const space = text.search(/\s/);
      if (space === -1) {
        throw new EvalError(
          `input_streams[${si}].logs[${li}] "${text}" must be "<offset> <message>", e.g. "0m Failed login".`,
        );
      }
      const offset = text.slice(0, space);
      const line = text.slice(space + 1).replace(/^\s+/, '');
      const t = parseDuration(offset, `input_streams[${si}].logs[${li}]`);
      store.push({ t, labels, line });
    });
  });
  return store;
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Stream-selector & line-filter parsing.
 * ────────────────────────────────────────────────────────────────────────── */

type MatcherOp = '=' | '!=' | '=~' | '!~';

interface LabelMatcher {
  label: string;
  op: MatcherOp;
  value: string;
}

interface LineFilter {
  op: '|=' | '!=' | '|~' | '!~';
  value: string;
}

interface LogSelector {
  matchers: LabelMatcher[];
  filters: LineFilter[];
}

/** Parse the `{...}` label-matcher block. */
function parseMatchers(inside: string, ctx: string): LabelMatcher[] {
  const matchers: LabelMatcher[] = [];
  const body = inside.trim();
  if (body === '') return matchers;
  // Split on commas that are not inside quotes.
  const parts = splitTopLevel(body, ',');
  for (const part of parts) {
    const p = part.trim();
    if (p === '') continue;
    const m = p.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*(=~|!~|!=|=)\s*"((?:[^"\\]|\\.)*)"$/);
    if (!m) {
      throw new EvalError(`Invalid label matcher "${p}" in ${ctx}.`);
    }
    matchers.push({ label: m[1], op: m[2] as MatcherOp, value: unescape(m[3]) });
  }
  return matchers;
}

/**
 * Parse a log-stream selector with optional line filters:
 *   {app="x", level=~"err.*"} |= "boom" != "ok" |~ "re" !~ "re"
 * Returns the selector and the index just past the consumed selector.
 */
function parseLogSelector(expr: string, ctx: string): LogSelector {
  const open = expr.indexOf('{');
  const close = expr.indexOf('}', open + 1);
  if (open === -1 || close === -1) {
    throw new EvalError(`Expected a stream selector "{...}" in ${ctx}.`);
  }
  const matchers = parseMatchers(expr.slice(open + 1, close), ctx);
  // Loki answers HTTP 400 to a selector that an unlabelled stream would match,
  // so a rule with one never runs and must not be reported as firing
  // (`validateMatchers` in its pkg/logql/syntax/parser.go).
  const acceptsEmpty = (m: LabelMatcher) => matchesLabels({ t: 0, labels: {}, line: '' }, [m]);
  if (matchers.every(acceptsEmpty)) {
    throw new EvalError(
      `Loki would refuse the selector ${expr.slice(open, close + 1)} in ${ctx}. ` +
        'Loki needs at least one matcher that cannot be empty, e.g. {app="api"} or {app=~".+"}.',
    );
  }
  const filters: LineFilter[] = [];

  // Walk the remainder for line filters.
  let rest = expr.slice(close + 1).trim();
  const filterRe = /^(\|=|!=|\|~|!~)\s*"((?:[^"\\]|\\.)*)"/;
  while (rest.length > 0) {
    const fm = rest.match(filterRe);
    if (!fm) {
      // Anything left that isn't a known filter is outside the subset.
      throw new EvalError(`Unsupported log pipeline fragment "${rest}" in ${ctx}.`);
    }
    filters.push({ op: fm[1] as LineFilter['op'], value: unescape(fm[2]) });
    rest = rest.slice(fm[0].length).trim();
  }
  return { matchers, filters };
}

/** Split a string on a delimiter, ignoring delimiters inside double quotes. */
function splitTopLevel(s: string, delim: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuote = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '"' && s[i - 1] !== '\\') inQuote = !inQuote;
    if (ch === delim && !inQuote) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

/** Unescape the limited escapes valid inside a LogQL double-quoted string. */
function unescape(v: string): string {
  return v.replace(/\\(["\\nt])/g, (_, c) => {
    if (c === 'n') return '\n';
    if (c === 't') return '\t';
    return c;
  });
}

/** Does a log entry satisfy all label matchers? */
function matchesLabels(entry: LogEntry, matchers: LabelMatcher[]): boolean {
  for (const m of matchers) {
    const actual = entry.labels[m.label] ?? '';
    switch (m.op) {
      case '=':
        if (actual !== m.value) return false;
        break;
      case '!=':
        if (actual === m.value) return false;
        break;
      // Loki/Prometheus compile LABEL-matcher regexes fully anchored, as
      // `^(?:pattern)$` — `namespace=~"prod"` never matches "production".
      // (LINE filters below stay unanchored: those are substring searches.)
      case '=~':
        if (!safeRegex(m.value, true).test(actual)) return false;
        break;
      case '!~':
        if (safeRegex(m.value, true).test(actual)) return false;
        break;
    }
  }
  return true;
}

/** Does a log line satisfy all line filters? */
function matchesFilters(line: string, filters: LineFilter[]): boolean {
  for (const f of filters) {
    switch (f.op) {
      case '|=':
        if (!line.includes(f.value)) return false;
        break;
      case '!=':
        if (line.includes(f.value)) return false;
        break;
      case '|~':
        if (!safeRegex(f.value).test(line)) return false;
        break;
      case '!~':
        if (safeRegex(f.value).test(line)) return false;
        break;
    }
  }
  return true;
}

const regexCache = new Map<string, RegExp>();
/**
 * Compile a user-supplied regex, guarded against catastrophic backtracking.
 *
 * `anchored` wraps the pattern as `^(?:…)$`, which is how Loki/Prometheus
 * compile LABEL matchers. Line filters pass `false` (the default) because
 * `|~` / `!~` after the stream selector are genuine substring searches.
 * Both variants are cached under distinct keys.
 */
function safeRegex(pattern: string, anchored = false): RegExp {
  const key = (anchored ? 'a ' : 'u ') + pattern;
  let re = regexCache.get(key);
  if (!re) {
    // Reject catastrophic-backtracking shapes before compiling so a malicious
    // label-matcher or line-filter regex cannot wedge the evaluation thread.
    // Surfaced through the existing { ok:false, error } path via EvalError.
    const safety = checkRegexSafety(pattern);
    if (!safety.safe) {
      throw new EvalError(
        `Unsafe regular expression "${pattern}": ${
          safety.reason ?? 'it has a shape prone to catastrophic backtracking.'
        }`,
      );
    }
    try {
      re = new RegExp(anchored ? `^(?:${pattern})$` : pattern);
    } catch {
      throw new EvalError(`Invalid regular expression: "${pattern}".`);
    }
    regexCache.set(key, re);
  }
  return re;
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Metric vector model.  After a metric query + aggregation we have a set of
 *  series, each keyed by its label set (post-aggregation) with a scalar value.
 * ────────────────────────────────────────────────────────────────────────── */

interface Series {
  labels: Record<string, string>;
  value: number;
}

/** Stable string key for a label set (sorted), used to group series. */
function labelKey(labels: Record<string, string>): string {
  return Object.keys(labels)
    .sort()
    .map((k) => `${k}=${JSON.stringify(labels[k])}`)
    .join(',');
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Expression evaluation.  We evaluate the rule's `expr` against the log store
 *  at a given evaluation time `evalT` (synthetic seconds from t=0).
 *
 *  Grammar (preview subset):
 *    expr        := aggOrMetric (cmpOp number)?
 *    cmpOp       := > | >= | < | <= | ==
 *    aggOrMetric := "sum" ("by" "(" labels ")")? "(" metric ")"  |  metric
 *    metric      := ("count_over_time"|"rate") "(" logSel "[" range "]" ")"
 * ────────────────────────────────────────────────────────────────────────── */

interface EvalOutput {
  /** The resulting series vector (after comparison filtering, if any). */
  series: Series[];
  /** True when the expression contained a comparison (alert-shaped). */
  hasComparison: boolean;
}

const CMP_RE = /(>=|<=|==|>|<)\s*(-?\d+(?:\.\d+)?)\s*$/;

/** Evaluate `expr` at synthetic time `evalT`, returning a series vector. */
function evalExpr(expr: string, store: LogEntry[], evalT: number, ctx: string): EvalOutput {
  let work = expr.trim();
  let hasComparison = false;
  let cmpOp: string | null = null;
  let threshold = 0;

  const cmp = work.match(CMP_RE);
  if (cmp) {
    hasComparison = true;
    cmpOp = cmp[1];
    threshold = Number(cmp[2]);
    work = work.slice(0, cmp.index).trim();
  }

  const series = evalAggOrMetric(work, store, evalT, ctx);

  if (!hasComparison) {
    return { series, hasComparison };
  }

  // A comparison keeps only the series that satisfy it (Prometheus filter semantics).
  const kept = series.filter((s) => compare(s.value, cmpOp as string, threshold));
  return { series: kept, hasComparison };
}

function compare(value: number, op: string, threshold: number): boolean {
  switch (op) {
    case '>':
      return value > threshold;
    case '>=':
      return value >= threshold;
    case '<':
      return value < threshold;
    case '<=':
      return value <= threshold;
    case '==':
      return value === threshold;
    default:
      return false;
  }
}

/** Evaluate either a `sum(...)` aggregation or a bare metric query. */
function evalAggOrMetric(
  expr: string,
  store: LogEntry[],
  evalT: number,
  ctx: string,
): Series[] {
  const trimmed = expr.trim();
  const sumMatch = trimmed.match(/^sum\s*(?:by\s*\(([^)]*)\)\s*)?\(([\s\S]*)\)\s*$/i);
  if (sumMatch) {
    const byLabels = (sumMatch[1] ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    const inner = evalMetric(sumMatch[2], store, evalT, ctx);
    return aggregateSum(inner, byLabels);
  }
  return evalMetric(trimmed, store, evalT, ctx);
}

/** sum() / sum by (labels)() over a series vector. */
function aggregateSum(series: Series[], byLabels: string[]): Series[] {
  const groups = new Map<string, Series>();
  for (const s of series) {
    const groupLabels: Record<string, string> = {};
    for (const l of byLabels) {
      if (s.labels[l] !== undefined) groupLabels[l] = s.labels[l];
    }
    const key = labelKey(groupLabels);
    const existing = groups.get(key);
    if (existing) {
      existing.value += s.value;
    } else {
      groups.set(key, { labels: groupLabels, value: s.value });
    }
  }
  return [...groups.values()];
}

/**
 * Evaluate a metric query: count_over_time(<logsel>[range]) or rate(...).
 * Produces one series per distinct stream label set, valued by the number of
 * matching log lines in the window (evalT - range, evalT]  (count_over_time)
 * or that count divided by the range in seconds (rate).
 */
function evalMetric(expr: string, store: LogEntry[], evalT: number, ctx: string): Series[] {
  const m = expr.trim().match(/^(count_over_time|rate)\s*\(([\s\S]*)\)\s*$/i);
  if (!m) {
    throw new EvalError(
      `Unsupported metric expression in ${ctx}. Use count_over_time(<selector>[range]) or rate(...).`,
    );
  }
  const fn = m[1].toLowerCase();
  const body = m[2].trim();

  // Pull the trailing range: "...} [5m]"
  // Same duration grammar as parseDuration (ms included, `ms` before `m`).
  const rangeMatch = body.match(/\[\s*((?:[0-9]+(?:ms|[smhdw]))+)\s*\]\s*$/i);
  if (!rangeMatch) {
    throw new EvalError(`Missing range "[...]" in ${ctx}, e.g. count_over_time({app="x"}[5m]).`);
  }
  const rangeSeconds = parseDuration(rangeMatch[1], ctx);
  const selectorText = body.slice(0, rangeMatch.index).trim();
  const selector = parseLogSelector(selectorText, ctx);

  const windowStart = evalT - rangeSeconds;

  // Group matching log lines by their stream label set, counting per group.
  const counts = new Map<string, Series>();
  for (const entry of store) {
    if (entry.t <= windowStart || entry.t > evalT) continue;
    if (!matchesLabels(entry, selector.matchers)) continue;
    if (!matchesFilters(entry.line, selector.filters)) continue;
    const key = labelKey(entry.labels);
    const existing = counts.get(key);
    if (existing) {
      existing.value += 1;
    } else {
      counts.set(key, { labels: { ...entry.labels }, value: 1 });
    }
  }

  let series = [...counts.values()];
  if (fn === 'rate') {
    const denom = rangeSeconds > 0 ? rangeSeconds : 1;
    series = series.map((s) => ({ labels: s.labels, value: s.value / denom }));
  }
  return series;
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  `for:` duration handling.  An alert only fires at evalT if the comparison
 *  held continuously across the [evalT - for, evalT] window. We approximate
 *  Prometheus's behaviour by sampling the expression at the test `interval`
 *  cadence across that window and requiring every sample to be firing.
 * ────────────────────────────────────────────────────────────────────────── */

interface FiringAlert {
  labels: Record<string, string>;
  /**
   * THIS series' own value at evalT — what `{{ $value }}` must render. Each
   * member of a `sum by (...)` group carries its own number; reporting the
   * group maximum for all of them puts another series' figure in the alert.
   */
  value?: number;
}

interface AlertEvaluation {
  alerts: FiringAlert[];
  /** Optional explanation appended to the assertion's message. */
  note?: string;
}

/**
 * Determine which alerts fire for a rule at synthetic time `evalT`.
 * Honors the rule's `for:` window using the supplied sampling interval.
 */
function evaluateAlertRule(
  rule: LokiRule,
  store: LogEntry[],
  evalT: number,
  intervalSeconds: number,
  evalLabel: string,
  ctx: string,
): AlertEvaluation {
  const forSeconds = parseDuration(rule.for, `${ctx} (for:)`);

  // A `for:` longer than the evaluation time cannot possibly have elapsed —
  // the pending window would reach back before t=0, where no data exists. The
  // alert is Pending at evalT, never Firing. Say so instead of silently
  // collapsing the window to whatever samples happen to be in range (which
  // validated every long-`for` rule as if `for` were 0).
  if (forSeconds > 0 && forSeconds > evalT) {
    return {
      alerts: [],
      note: `for: ${String(rule.for)} exceeds eval_time ${evalLabel} — the alert would still be Pending, not Firing.`,
    };
  }

  // Sample times across the for-window, oldest → newest, inclusive of evalT.
  const sampleTimes: number[] = [];
  const step = intervalSeconds > 0 ? intervalSeconds : 60;
  for (let t = evalT - forSeconds; t < evalT; t += step) {
    if (t >= 0) sampleTimes.push(t);
  }
  sampleTimes.push(evalT);

  // The firing series must be present (and pass the comparison) at every sample.
  let intersection: Map<string, Series> | null = null;
  // The most recent sample's vector — the loop only exits early once the
  // intersection is empty, so whenever alerts survive this holds evalT.
  let latest = new Map<string, Series>();
  for (const t of sampleTimes) {
    const out = evalExpr(rule.expr, store, t, ctx);
    if (!out.hasComparison) {
      throw new EvalError(
        `Alerting rule "${rule.alert ?? '(unnamed)'}" expr must contain a comparison (>, >=, <, <=, ==) to fire.`,
      );
    }
    const present = new Map<string, Series>();
    for (const s of out.series) present.set(labelKey(s.labels), s);
    latest = present;

    if (intersection === null) {
      intersection = present;
    } else {
      for (const key of [...intersection.keys()]) {
        if (!present.has(key)) intersection.delete(key);
      }
    }
    // Early-out: nothing held across the window.
    if (intersection.size === 0) break;
  }

  const alerts: FiringAlert[] = [];
  if (intersection) {
    for (const [key, s] of intersection) {
      const value = latest.get(key)?.value ?? s.value;
      // Alert label set = rule.labels merged over the series' own labels. They
      // are templates over the series' labels, and one that comes out empty is
      // no label at all (Prometheus: `labels.Builder.Set`).
      const labels: Record<string, string> = { ...s.labels };
      for (const [k, v] of Object.entries(rule.labels ?? {})) {
        const text = typeof v === 'string' ? renderTemplate(v, s.labels, value) : v;
        if (text === '') delete labels[k];
        else labels[k] = text;
      }
      alerts.push({ labels, value });
    }
  }
  return { alerts };
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Label and annotation templating.  We support the `{{ $value }}` and `{{ $labels.x }}`
 *  forms that appear in typical Loki annotations, plus literal text.
 * ────────────────────────────────────────────────────────────────────────── */

/** The two known forms (first group), or the `{{` of any other template. */
const TEMPLATE = /\{\{(?:\s*(\$value|\.Value|(?:\$labels|\.Labels)\.([a-zA-Z_]\w*))\s*\}\})?/g;

/** A float as Go's `%v` writes it: 1e-05, not 0.00001. */
function goFloat(v: number): string {
  if (Math.abs(v) === Infinity) return v > 0 ? '+Inf' : '-Inf';
  const text = v !== 0 && Math.abs(v) < 1e-4 ? v.toExponential() : String(v);
  return text.replace(/e([+-])(\d)$/, 'e$10$2');
}

/** Fill in the known forms. Any other template stays in the text as it is. */
function renderTemplate(tpl: string, labels: Record<string, string>, value?: number): string {
  return tpl.replace(TEMPLATE, (all, known?: string, label?: string) => {
    if (!known) return all;
    if (label) return labels[label] ?? '';
    return value !== undefined ? goFloat(value) : '';
  });
}

/** A text that decides the verdict must not hold a template this preview cannot fill in. */
function requireKnownTemplates(rule: LokiRule, what: 'label' | 'annotation', key: string, tpl: unknown): void {
  if (typeof tpl !== 'string') return;
  for (const m of tpl.matchAll(TEMPLATE)) {
    if (m[1]) continue;
    const end = tpl.indexOf('}}', m.index);
    const named = tpl.slice(m.index, end < 0 ? undefined : end + 2);
    throw new EvalError(
      `Rule "${rule.alert ?? '(unnamed)'}": the ${what} “${key}” holds the template ${named}, ` +
        'which this preview cannot fill in. It knows only {{ $value }} and {{ $labels.name }}.',
    );
  }
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Diff helpers for alert assertions.
 * ────────────────────────────────────────────────────────────────────────── */

function labelsEqual(a: Record<string, string>, b: Record<string, string>): boolean {
  const ak = Object.keys(a);
  const bk = Object.keys(b);
  if (ak.length !== bk.length) return false;
  for (const k of ak) {
    if (a[k] !== b[k]) return false;
  }
  return true;
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Recording-rule sample parsing.
 * ────────────────────────────────────────────────────────────────────────── */

/** Parse exp_samples `labels`, which may be a string `metric{a="b"}` or an object. */
function parseSampleLabels(labels: ExpSample['labels']): Record<string, string> {
  if (!labels) return {};
  if (typeof labels === 'object') return labels;
  const open = labels.indexOf('{');
  if (open === -1) return {}; // just a metric name, no labels
  const close = labels.lastIndexOf('}');
  const inside = labels.slice(open + 1, close);
  const out: Record<string, string> = {};
  for (const part of splitTopLevel(inside, ',')) {
    const p = part.trim();
    if (!p) continue;
    const m = p.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*"((?:[^"\\]|\\.)*)"$/);
    if (m) out[m[1]] = unescape(m[2]);
  }
  return out;
}

const FLOAT_TOLERANCE = 1e-6;

/* ────────────────────────────────────────────────────────────────────────── *
 *  Public API.
 * ────────────────────────────────────────────────────────────────────────── */

/**
 * Run the promtool-style test file against the Loki ruler file. Never throws on
 * user input: parse/eval failures are returned as { ok: false, error }.
 */
export function runTests(rulesYaml: string, testYaml: string): RunResult {
  const started = nowMs();
  const empty = { total: 0, passed: 0, failed: 0, durationMs: 0 };

  let ruler: LokiRulerFile;
  let test: TestFile;

  try {
    ruler = (yaml.load(rulesYaml) ?? {}) as LokiRulerFile;
  } catch (e) {
    return fail(`Could not parse rules YAML: ${describeYamlError(e)}`, empty);
  }
  try {
    test = (yaml.load(testYaml) ?? {}) as TestFile;
  } catch (e) {
    return fail(`Could not parse test YAML: ${describeYamlError(e)}`, empty);
  }

  try {
    // Index every rule by alertname and by record name for quick lookup. Alert
    // names repeat on purpose (one rule per severity), so each keeps a list.
    const alertRules = new Map<string, LokiRule[]>();
    const recordRules = new Map<string, LokiRule>();
    const groups = ruler.groups ?? [];
    if (!Array.isArray(groups)) {
      throw new EvalError('Rules file must have a top-level `groups:` list.');
    }
    for (const group of groups) {
      for (const rule of group.rules ?? []) {
        if (!rule || typeof rule.expr !== 'string') {
          throw new EvalError(`Rule in group "${group.name ?? '?'}" is missing a string \`expr\`.`);
        }
        if (rule.alert) {
          const sameName = alertRules.get(rule.alert);
          if (sameName) sameName.push(rule);
          else alertRules.set(rule.alert, [rule]);
        }
        else if (rule.record) recordRules.set(rule.record, rule);
        else throw new EvalError('Each rule needs either an `alert:` or a `record:` field.');
      }
    }

    const results: TestResult[] = [];
    const defaultInterval = parseDuration(test.evaluation_interval ?? '1m', 'evaluation_interval');
    const cases = test.tests ?? [];
    if (!Array.isArray(cases) || cases.length === 0) {
      throw new EvalError('Test file must define at least one entry under `tests:`.');
    }

    for (let ci = 0; ci < cases.length; ci++) {
      const tc = cases[ci];
      const intervalSeconds = tc.interval
        ? parseDuration(tc.interval, `tests[${ci}].interval`)
        : defaultInterval;
      const store = buildLogStore(tc.input_streams ?? []);

      // ── Alerting-rule assertions ───────────────────────────────────────
      for (let ai = 0; ai < (tc.alert_rule_test ?? []).length; ai++) {
        const art = (tc.alert_rule_test as AlertRuleTest[])[ai];
        const ctx = `tests[${ci}].alert_rule_test[${ai}]`;
        const evalLabel = String(art.eval_time ?? '0m');
        const evalT = parseDuration(art.eval_time, `${ctx}.eval_time`);
        const alertname = art.alertname ?? '';
        const rules = alertRules.get(alertname);

        if (!rules) {
          results.push({
            name: alertname || '(missing alertname)',
            evalTime: evalLabel,
            status: 'fail',
            kind: 'alert',
            message: `No alerting rule named “${alertname}” was found in the rules file.`,
          });
          continue;
        }

        const expected = art.exp_alerts ?? [];

        // Every rule with this name is evaluated and the alerts are joined, each
        // with its own rendered annotations, as promtool does.
        const notes = new Set<string>();
        const compared = new Set(expected.flatMap((e) => Object.keys(e?.exp_annotations ?? {})));
        const actualAlerts = rules.flatMap((rule) => {
          // promtool refuses a broken template even when the alert does not fire.
          for (const [k, v] of Object.entries(rule.labels ?? {})) requireKnownTemplates(rule, 'label', k, v);
          for (const k of compared) requireKnownTemplates(rule, 'annotation', k, rule.annotations?.[k]);
          const { alerts: firing, note } = evaluateAlertRule(
            rule,
            store,
            evalT,
            intervalSeconds,
            evalLabel,
            ctx,
          );
          if (note) notes.add(note);
          return firing.map((f) => {
            // Each firing series renders its OWN value; computeRuleValue is only
            // a fallback for the single-unlabelled-series shape.
            const value = f.value ?? computeRuleValue(rule, store, evalT, ctx);
            const annotations: Record<string, string> = {};
            for (const [k, v] of Object.entries(rule.annotations ?? {})) {
              annotations[k] = renderTemplate(v, f.labels, value);
            }
            return { labels: f.labels, annotations };
          });
        });

        const verdict = compareAlerts(alertname, expected, actualAlerts);
        results.push({
          ...verdict,
          message: [verdict.message, ...notes].join(' '),
          evalTime: evalLabel,
          kind: 'alert',
        });
      }

      // ── Recording-rule assertions ──────────────────────────────────────
      for (let ri = 0; ri < (tc.recording_rule_test ?? []).length; ri++) {
        const rrt = (tc.recording_rule_test as RecordingRuleTest[])[ri];
        const ctx = `tests[${ci}].recording_rule_test[${ri}]`;
        const evalLabel = String(rrt.eval_time ?? '0m');
        const evalT = parseDuration(rrt.eval_time, `${ctx}.eval_time`);
        const recordName = rrt.record ?? '';
        const rule = recordRules.get(recordName);

        if (!rule) {
          results.push({
            name: recordName || '(missing record)',
            evalTime: evalLabel,
            status: 'fail',
            kind: 'recording',
            message: `No recording rule named “${recordName}” was found in the rules file.`,
          });
          continue;
        }

        const out = evalExpr(rule.expr, store, evalT, ctx);
        const verdict = compareSamples(recordName, rrt.exp_samples ?? [], out.series);
        results.push({ ...verdict, evalTime: evalLabel, kind: 'recording' });
      }
    }

    const passed = results.filter((r) => r.status === 'pass').length;
    const failed = results.length - passed;
    return {
      ok: true,
      summary: {
        total: results.length,
        passed,
        failed,
        durationMs: Math.max(0, Math.round(nowMs() - started)),
      },
      results,
    };
  } catch (e) {
    const msg = e instanceof EvalError ? e.message : `Unexpected evaluation error: ${String(e)}`;
    return fail(msg, { ...empty, durationMs: Math.max(0, Math.round(nowMs() - started)) });
  }
}

/**
 * Fallback scalar `$value` for annotation templating, used only when a firing
 * alert did not carry its own sample value.
 *
 * Restricted to the ONE case where a whole-expression value is unambiguous: a
 * single, unlabelled series. With a `sum by (...)` group there is no single
 * right answer — reducing across series handed every alert its neighbour's
 * number — so we return undefined and the template renders empty.
 */
function computeRuleValue(
  rule: LokiRule,
  store: LogEntry[],
  evalT: number,
  ctx: string,
): number | undefined {
  // Strip the comparison so we report the underlying measured value.
  const noCmp = rule.expr.replace(CMP_RE, '').trim();
  const series = evalAggOrMetric(noCmp, store, evalT, ctx);
  if (series.length === 1 && Object.keys(series[0].labels).length === 0) {
    return series[0].value;
  }
  return undefined;
}

/** Compare expected vs. actual alerts and produce a TestResult (sans evalTime/kind). */
function compareAlerts(
  alertname: string,
  expected: ExpAlert[],
  actual: { labels: Record<string, string>; annotations: Record<string, string> }[],
): Omit<TestResult, 'evalTime' | 'kind'> {
  // First-class negative test: empty exp_alerts asserts NO alert fires.
  if (expected.length === 0) {
    if (actual.length === 0) {
      return {
        name: alertname,
        status: 'pass',
        message: `No alert fired, as expected (negative test).`,
      };
    }
    return {
      name: alertname,
      status: 'fail',
      message: `Expected no alert to fire, but ${actual.length} did.`,
      diff: { expected: [], actual: actual.map((a) => a.labels) },
    };
  }

  if (actual.length !== expected.length) {
    return {
      name: alertname,
      status: 'fail',
      message: `Expected ${expected.length} alert(s), but ${actual.length} fired.`,
      diff: {
        expected: expected.map((e) => e.exp_labels ?? {}),
        actual: actual.map((a) => a.labels),
      },
    };
  }

  // Greedily match each expected alert to an unused actual alert.
  const used = new Set<number>();
  for (const exp of expected) {
    const expLabels = exp.exp_labels ?? {};
    const expAnnos = exp.exp_annotations ?? {};
    let matchedIdx = -1;
    for (let i = 0; i < actual.length; i++) {
      if (used.has(i)) continue;
      if (!labelsEqual(actual[i].labels, expLabels)) continue;
      if (!annotationsMatch(actual[i].annotations, expAnnos)) continue;
      matchedIdx = i;
      break;
    }
    if (matchedIdx === -1) {
      return {
        name: alertname,
        status: 'fail',
        message: `An expected alert did not match any fired alert (labels/annotations differ).`,
        diff: {
          expected: { labels: expLabels, annotations: expAnnos },
          actual: actual.map((a) => ({ labels: a.labels, annotations: a.annotations })),
        },
      };
    }
    used.add(matchedIdx);
  }

  return {
    name: alertname,
    status: 'pass',
    message: `Fired ${actual.length} alert(s) with the expected labels and annotations.`,
  };
}

/** Every expected annotation must be present and equal; extra actuals are fine. */
function annotationsMatch(
  actual: Record<string, string>,
  expected: Record<string, string>,
): boolean {
  for (const [k, v] of Object.entries(expected)) {
    if (actual[k] !== v) return false;
  }
  return true;
}

/** Compare expected recording samples against the computed series vector. */
function compareSamples(
  recordName: string,
  expected: ExpSample[],
  series: Series[],
): Omit<TestResult, 'evalTime' | 'kind'> {
  if (series.length !== expected.length) {
    return {
      name: recordName,
      status: 'fail',
      message: `Expected ${expected.length} sample(s) for “${recordName}”, but computed ${series.length}.`,
      diff: {
        expected: expected.map((e) => ({ value: e.value, labels: parseSampleLabels(e.labels) })),
        actual: series.map((s) => ({ value: s.value, labels: s.labels })),
      },
    };
  }

  const used = new Set<number>();
  for (const exp of expected) {
    const expLabels = parseSampleLabels(exp.labels);
    const expValue = Number(exp.value ?? 0);
    let matched = -1;
    for (let i = 0; i < series.length; i++) {
      if (used.has(i)) continue;
      if (!labelsEqual(series[i].labels, expLabels)) continue;
      if (Math.abs(series[i].value - expValue) > FLOAT_TOLERANCE) continue;
      matched = i;
      break;
    }
    if (matched === -1) {
      return {
        name: recordName,
        status: 'fail',
        message: `No computed sample matched expected value ${expValue} with the given labels.`,
        diff: {
          expected: { value: expValue, labels: expLabels },
          actual: series.map((s) => ({ value: s.value, labels: s.labels })),
        },
      };
    }
    used.add(matched);
  }

  return {
    name: recordName,
    status: 'pass',
    message: `Computed ${series.length} sample(s) matching the expected value(s).`,
  };
}

/* ────────────────────────────────────────────────────────────────────────── *
 *  Small utilities.
 * ────────────────────────────────────────────────────────────────────────── */

function fail(error: string, summary: RunResult['summary']): RunResult {
  return { ok: false, error, summary, results: [] };
}

/** Best-effort line-referenced description of a js-yaml parse error. */
function describeYamlError(e: unknown): string {
  if (e && typeof e === 'object') {
    const err = e as { reason?: string; mark?: { line?: number; column?: number }; message?: string };
    if (err.reason && err.mark && typeof err.mark.line === 'number') {
      return `${err.reason} (line ${err.mark.line + 1}, column ${(err.mark.column ?? 0) + 1}).`;
    }
    if (err.message) return err.message;
  }
  return String(e);
}

/** Monotonic-ish millisecond clock for UI timing only (never used as the eval clock). */
function nowMs(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now();
  }
  return Date.now();
}
