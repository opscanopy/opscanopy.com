import { describe, it, expect } from 'vitest';
import { convert, encodeState } from './engine';
import { base64UrlDecode } from '../codec';

// `decodeState()` reads `window.location.hash` and is intentionally left
// untested here — it's DOM-touching and untestable under this project's
// node-environment vitest config (same precedent as `ip-hash.ts` and the
// AlertLint share-link codec; verified instead via the manual/browser check).

describe('encodeState()', () => {
  it('produces a "#s=" fragment', () => {
    const hash = encodeState('logql-to-promql', 'rate({app="api"}[5m])');
    expect(hash.startsWith('#s=')).toBe(true);
  });

  it('base64url-decodes + JSON-parses back to the original direction and query', () => {
    const hash = encodeState('promql-to-logql', 'rate(http_requests_total{job="api"}[5m])');
    const payload = JSON.parse(base64UrlDecode(hash.slice('#s='.length)));
    expect(payload).toEqual({
      direction: 'promql-to-logql',
      query: 'rate(http_requests_total{job="api"}[5m])',
    });
  });

  it('round-trips a query containing quotes, unicode and newline-free special characters', () => {
    const query = 'sum by(level) (count_over_time({job="ingress", msg=~"café.*"} | logfmt [1m]))';
    const hash = encodeState('logql-to-promql', query);
    const payload = JSON.parse(base64UrlDecode(hash.slice('#s='.length))) as {
      direction: string;
      query: string;
    };
    expect(payload.direction).toBe('logql-to-promql');
    expect(payload.query).toBe(query);
  });

  it('produces no "+", "/" or "=" characters (URL-safe)', () => {
    const hash = encodeState('logql-to-promql', 'x'.repeat(200));
    expect(hash.slice('#s='.length)).not.toMatch(/[+/=]/);
  });
});

/**
 * The engine's contract (types.ts): it "emits the closest equivalent it can AND
 * a clear notes[] entry explaining every gap … rather than silently losing
 * meaning". Silent truncation is therefore a bug, not a documented limitation.
 */
describe('convert() — nothing is dropped silently', () => {
  it('keeps a threshold comparison after the outer aggregation', () => {
    const r = convert(
      'logql-to-promql',
      'sum by (app) (rate({app="checkout", env="prod"} |= "error" [5m])) > 0.2',
    );
    expect(r.error).toBeUndefined();
    expect(r.output).toContain('> 0.2');
  });

  it('keeps a binary operator tail in the promql-to-logql direction too', () => {
    const r = convert(
      'promql-to-logql',
      'sum by (job) (rate(http_requests_total[5m])) > 100',
    );
    expect(r.error).toBeUndefined();
    expect(r.output).toContain('> 100');
  });

  it('never returns an output that silently omits a trailing comparison', () => {
    for (const [dir, q] of [
      ['logql-to-promql', 'sum(rate({app="a"}[5m])) >= 1'],
      ['logql-to-promql', 'sum(rate({app="a"}[5m])) != 0'],
      ['promql-to-logql', 'sum(rate(m[5m])) < 5'],
    ] as const) {
      const r = convert(dir, q);
      const tail = q.slice(q.lastIndexOf(')') + 1).trim();
      expect(r.error ? '' : r.output, `${dir}: ${q}`).toContain(tail);
    }
  });

  it('warns when a PromQL modifier after the selector cannot be carried over', () => {
    const r = convert('promql-to-logql', 'rate(http_requests_total{job="api"} offset 1h [5m])');
    expect(r.error).toBeUndefined();
    // Mirrors the LogQL->PromQL direction, which already notes a dropped pipeline.
    expect(r.notes.join(' ')).toMatch(/offset/i);
  });

  it('does not claim a clean mapping while discarding an offset', () => {
    const r = convert('promql-to-logql', 'rate(http_requests_total{job="api"} offset 1h [5m])');
    expect(r.notes.length).toBeGreaterThan(0);
  });
});

describe('convert() — range and offset are kept, never invented', () => {
  it('keeps [1h] offset 1d going LogQL -> PromQL', () => {
    const r = convert('logql-to-promql', 'count_over_time({job="sshd"}[1h] offset 1d)');
    expect(r.error).toBeUndefined();
    expect(r.output).toBe('increase({job="sshd"}[1h] offset 1d)');
    expect(r.notes.join(' ')).not.toMatch(/defaulted|Dropped the LogQL pipeline/);
  });

  it('keeps the offset going PromQL -> LogQL', () => {
    const r = convert('promql-to-logql', 'rate(http_requests_total{job="api"}[5m] offset 1h)');
    expect(r.error).toBeUndefined();
    expect(r.output).toContain('[5m] offset 1h)');
  });

  it('rejects a LogQL range aggregation with no [range]', () => {
    const r = convert('logql-to-promql', 'rate({job="x"})');
    expect(r.output).toBe('');
    expect(r.error).toMatch(/range/i);
  });

  it('rejects a PromQL range function with no [range]', () => {
    const r = convert('promql-to-logql', 'rate(http_requests_total)');
    expect(r.output).toBe('');
    expect(r.error).toMatch(/range/i);
  });
});

describe('convert() — unwrap range aggregations', () => {
  const q = 'quantile_over_time(0.99, {job="nginx"} | json | unwrap request_time [5m]) by (host)';

  it('converts a grouped unwrap query instead of failing to recognise it', () => {
    const r = convert('logql-to-promql', q);
    expect(r.error).toBeUndefined();
    expect(r.output).toBe('quantile_over_time(0.99, {job="nginx"}[5m])');
  });

  it('explains the unwrap and the dropped grouping in the notes', () => {
    const notes = convert('logql-to-promql', q).notes.join(' ');
    expect(notes).toMatch(/unwrap request_time/);
    expect(notes).toMatch(/by \(host\)/);
  });
});

describe('convert() — quantile_over_time keeps its quantile argument', () => {
  it('preserves the quantile going LogQL -> PromQL', () => {
    const r = convert(
      'logql-to-promql',
      'quantile_over_time(0.99, {app="api"} | unwrap latency [5m])',
    );
    expect(r.error).toBeUndefined();
    expect(r.output).toMatch(/quantile_over_time\(\s*0\.99\s*,/);
  });

  it('preserves the quantile going PromQL -> LogQL', () => {
    const r = convert(
      'promql-to-logql',
      'quantile_over_time(0.95, http_request_duration_seconds{job="api"}[5m])',
    );
    expect(r.error).toBeUndefined();
    expect(r.output).toMatch(/quantile_over_time\(\s*0\.95\s*,/);
  });

  it('never emits a one-argument quantile_over_time', () => {
    for (const [dir, q] of [
      ['logql-to-promql', 'quantile_over_time(0.99, {app="api"} | unwrap latency [5m])'],
      ['promql-to-logql', 'quantile_over_time(0.5, m{a="b"}[1m])'],
    ] as const) {
      const r = convert(dir, q);
      if (r.error) continue;
      // A valid call has a comma before the selector.
      const call = r.output.slice(r.output.indexOf('quantile_over_time('));
      expect(call, `${dir}: ${q}`).toMatch(/quantile_over_time\([^)]*,/);
    }
  });
});

/* Repairs of January 2027. Expected results: promtool 3.17.0 and Loki 3.7.11. */

const LP2_NOTE =
  'count_over_time counts log lines. Prometheus keeps such a count in a counter, so it became increase(), which estimates how much the counter grew and can give a fraction. PromQL has a count_over_time too, but it counts scrapes, not events.';

const twoQueries = (op: string) =>
  `This is a calculation with two queries, and only one can be converted at a time. Convert each side of “${op}” on its own, then join the results with “${op}” again.`;
const FILTER_HINT =
  ' Mind the line filter or parser: PromQL has none. Without it both sides of an error ratio are the same query, and the result is always 1. Each side needs its own metric.';

describe('LP2: LogQL count_over_time becomes increase', () => {
  it.each([
    ['count_over_time({app="x"}[5m])', 'increase({app="x"}[5m])'],
    ['count_over_time({job="sshd"}[1h] offset 1d)', 'increase({job="sshd"}[1h] offset 1d)'],
    [
      'sum by(level) (count_over_time({job="ingress"} | logfmt [1m]))',
      'sum by(level)(increase({job="ingress"}[1m]))',
    ],
    [
      'sum(count_over_time({app="x"} |= "error" [5m])) > 10',
      'sum(increase({app="x"}[5m])) > 10',
    ],
    ['topk(3, count_over_time({app="x"}[5m]))', null],
    ['count_over_time({app="x"}[5m]) by (pod)', 'increase({app="x"}[5m])'],
  ])('LP2: %s', (query, output) => {
    const r = convert('logql-to-promql', query);
    if (output === null) {
      expect(r.output).not.toContain('count_over_time');
      return;
    }
    expect(r.error).toBeUndefined();
    expect(r.output).toBe(output);
    expect(r.notes[0]).toBe(LP2_NOTE);
    expect(r.notes.length).toBeGreaterThan(1);
  });

  it('LP2: the other direction keeps count_over_time', () => {
    const r = convert('promql-to-logql', 'count_over_time(up{job="x"}[5m])');
    expect(r.output).toBe('count_over_time({__name__="up", job="x"} [5m])');
    expect(r.notes).not.toContain(LP2_NOTE);
  });
});

describe('B6 and LP9: two queries in one line are refused', () => {
  it.each([
    ['logql-to-promql', 'sum(rate({app="a"}[5m])) > 5m', '> 5m'],
    ['promql-to-logql', 'rate(a{x="1"}[5m]) * 10s', '* 10s'],
  ] as const)('B6 (%s): a duration is not a second query: %s', (direction, query, tail) => {
    expect(convert(direction, query).error).toBe(
      `Could not read “${tail}” behind the query. Only a comparison or a calculation with a number can stand there.`,
    );
  });

  it.each([
    ['B6', 'logql-to-promql', 'sum(rate({app="a"} |= "error" [5m])) / sum(rate({app="a"}[5m]))', twoQueries('/') + FILTER_HINT],
    ['B6', 'logql-to-promql', 'sum(rate({app="a"}[5m])) / sum(rate({app="b"}[5m]))', twoQueries('/')],
    ['B6', 'logql-to-promql', 'sum(rate({app="a"}[5m])) and sum(rate({app="b"}[5m]))', twoQueries('and')],
    ['LP9', 'promql-to-logql', 'sum(a{x="1"}) / sum(b{x="1"})', twoQueries('/')],
    ['B6', 'promql-to-logql', 'sum(rate(a{x="1"}[5m])) / on(x) group_left sum(rate(b{x="1"}[5m]))', twoQueries('/')],
    // The sign is the one between the two queries, not the first in the line.
    ['B6', 'logql-to-promql', 'sum(rate({app="a"}[5m])) * 100 / -sum(rate({app="b"} | json [5m]))', twoQueries('/') + FILTER_HINT],
    ['B6', 'logql-to-promql', 'rate({app="a"}[5m]) / rate({app="b"}[5m])', twoQueries('/')],
    ['B6', 'promql-to-logql', 'rate(a{x="1"}[5m]) > rate(b{x="1"}[5m])', twoQueries('>')],
    ['B6', 'promql-to-logql', 'a{x="1"} unless b{x="1"}', twoQueries('unless')],
    ['B6', 'promql-to-logql', 'sum(rate(a{x="1"}[5m]) / rate(b{x="1"}[5m]))', twoQueries('/')],
  ] as const)('%s (%s): %s', (_id, direction, query, error) => {
    const r = convert(direction, query);
    expect(r.error).toBe(error);
    expect(r.output).toBe('');
  });

  it.each([
    'sum(rate({app="a"}[5m])) * 60 > 5',
    'sum(rate({app="a"}[5m])) > bool 0.5',
    'sum(rate({app="a"}[5m])) / (1024 * 1024)',
    'sum(rate({app="a"}[5m])) > 1e3',
    'sum(rate({app="a"}[5m])) < +Inf',
    'sum(rate({app="a"}[5m])) > 5 # per second, see the runbook',
  ])('B6: a number behind the query stays as it is: %s', (query) => {
    const r = convert('logql-to-promql', query);
    expect(r.error).toBeUndefined();
    expect(r.output).toBe(query);
  });

  it('B6: quoted text does not count as a second query or as a bracket', () => {
    const r = convert('logql-to-promql', 'sum(rate({app="a"} |= ") / sum(b" [5m])) > 1');
    expect(r.error).toBeUndefined();
    expect(r.output).toBe('sum(rate({app="a"}[5m])) > 1');
  });
});

describe('B6: a long line is answered at once', () => {
  it.each(['\\"', '{', '(', '+1', ' '])('B6: %j many times', (piece) => {
    const t0 = Date.now();
    const r = convert('logql-to-promql', `sum(rate({a="b"}[5m])) / x ${piece.repeat(50000)}`);
    expect(r.output).toBe('');
    expect(Date.now() - t0).toBeLessThan(1000);
  });
});

describe('LP1: an operator beside a PromQL function is kept', () => {
  it.each([
    [
      'rate(http_requests_total{job="api"}[5m]) > 0.5',
      'rate({__name__="http_requests_total", job="api"} [5m]) > 0.5',
    ],
    [
      'rate(http_requests_total{job="api"}[5m]) * 60',
      'rate({__name__="http_requests_total", job="api"} [5m]) * 60',
    ],
    ['1 - rate(x{job="api"}[5m])', '1 - rate({__name__="x", job="api"} [5m])'],
    ['(1 - rate(x{job="api"}[5m])) * 100', '(1 - rate({__name__="x", job="api"} [5m])) * 100'],
    ['100 * sum(rate(x{job="api"}[5m])) > 5', '100 * sum(rate({__name__="x", job="api"} [5m])) > 5'],
    ['sum(rate(x{job="api"}[5m]) * 60)', 'sum(rate({__name__="x", job="api"} [5m]) * 60)'],
  ])('LP1: %s', (query, output) => {
    const r = convert('promql-to-logql', query);
    expect(r.error).toBeUndefined();
    expect(r.output).toBe(output);
    expect(r.notes.join(' ')).toMatch(/through unchanged/);
  });

  it.each(['up{job="api"} == 0', 'up == 0', '1 - up{job="api"}', 'sum(up{job="api"} == 0)'])(
    'LP1: a bare selector beside an operator has no LogQL form: %s',
    (query) => {
      const r = convert('promql-to-logql', query);
      expect(r.output).toBe('');
      expect(r.error).toMatch(/^A bare selector with a (comparison|calculation) has no LogQL form/);
    },
  );

  it.each([
    'max(sum by(x) (rate(m{a="b"}[5m])))',
    'topk(5, rate(m{a="b"}[5m]))',
    'rate(m{a="b"}[5m]) foo',
  ])('LP1: what cannot be read is refused, never turned into count_over_time: %s', (query) => {
    const r = convert('promql-to-logql', query);
    expect(r.output).toBe('');
    expect(r.error).toBeTruthy();
  });

  it('LP1: a bare selector alone is still wrapped', () => {
    expect(convert('promql-to-logql', 'up{job="node"}').output).toBe(
      'count_over_time({__name__="up", job="node"} [5m])',
    );
    expect(convert('promql-to-logql', 'up').output).toBe('count_over_time({__name__="up"} [5m])');
    expect(convert('promql-to-logql', '(up{job="node"})').output).toBe(
      '(count_over_time({__name__="up", job="node"} [5m]))',
    );
  });
});

/* Each refusal and each query with unwrap was tried with Loki's own parser
 * (logcli 3.7.11, `logcli fmt`). */
describe('what Loki refuses is not called the same', () => {
  it.each([
    ['rate(m{a="b"}[5m]) + Inf', 'Inf'],
    ['rate(m{a="b"}[5m]) > +inf', 'inf'],
    ['sum by(x) (rate(m{a="b"}[5m])) * NaN', 'NaN'],
    ['sum(rate(m{a="b"}[5m]) + Inf)', 'Inf'],
    ['Inf - rate(m{a="b"}[5m])', 'Inf'],
    ['100 * NaN * sum(rate(m{a="b"}[5m]))', 'NaN'],
    ['rate(m{a="b"}[5m]) > 0x1F', '0x1F'],
  ])('%s', (query, word) => {
    const r = convert('promql-to-logql', query);
    expect(r.output).toBe('');
    expect(r.error).toBe(
      `LogQL has no “${word}”, only numbers such as 0.5 or 1e9.`,
    );
  });

  it('first_over_time exists in PromQL too', () => {
    const r = convert('logql-to-promql', 'first_over_time({app="a"} | unwrap ms [5m])');
    expect(r.output).toBe('first_over_time({app="a"}[5m])');
    expect(r.notes[0]).toBe('first_over_time needs Prometheus 3.14.');
  });

  it('a comment or a label with that name is no number', () => {
    for (const query of ['rate(inf{nan="Inf"}[5m]) > 1 # not Inf', 'sum by(inf) (rate(m{a="b"}[5m])) > 1e9']) {
      const r = convert('promql-to-logql', query);
      expect(r.error).toBeUndefined();
      expect(r.output).not.toBe('');
    }
  });

  it.each(['sum', 'avg', 'min', 'max', 'stddev', 'stdvar', 'first', 'last'])(
    '%s_over_time says that Loki needs unwrap',
    (name) => {
      const fn = `${name}_over_time`;
      const r = convert('promql-to-logql', `${fn}(m{a="b"}[5m])`);
      expect(r.output).toBe(`${fn}({__name__="m", a="b"} [5m])`);
      expect(r.notes[0]).toBe(
        `Loki refuses ${fn}() without unwrap and the label that holds the number, ` +
          'e.g. {…} | logfmt | unwrap duration [5m].',
      );
    },
  );

  it('quantile_over_time too, and count_over_time and rate not', () => {
    expect(convert('promql-to-logql', 'sum(quantile_over_time(0.9, m{a="b"}[5m])) > 1').notes[0]).toMatch(
      /^Loki refuses quantile_over_time\(\) without unwrap/,
    );
    for (const fn of ['count_over_time', 'rate', 'increase', 'irate']) {
      expect(convert('promql-to-logql', `${fn}(m{a="b"}[5m])`).notes.join(' ')).not.toMatch(/unwrap/);
    }
  });
});
