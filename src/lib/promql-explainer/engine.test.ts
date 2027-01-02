import { describe, expect, it } from 'vitest';
import { explain } from './engine';
import { examples } from './examples';

const prose = (q: string) => explain(q).explanation;
const row = (q: string, token: string) =>
  explain(q).breakdown.find((b) => b.token === token)?.meaning ?? '';

/**
 * The product promise is "read what the query actually does", so an
 * explanation that is byte-identical for two queries with different meanings
 * is the worst possible failure: confidently wrong, with nothing to signal it.
 */
describe('explain() — grouping is visible in the prose', () => {
  it('distinguishes 1 - a / b from (1 - a) / b', () => {
    expect(prose('1 - a / b')).not.toBe(prose('(1 - a) / b'));
  });

  it('distinguishes a + b * c from (a + b) * c', () => {
    expect(prose('a + b * c')).not.toBe(prose('(a + b) * c'));
  });

  it('distinguishes x - (y - z) from (x - y) - z', () => {
    expect(prose('x - (y - z)')).not.toBe(prose('(x - y) - z'));
  });

  it('explains the shipped "Memory used (%)" example as 1 minus a ratio', () => {
    // (1 - Avail / Total) * 100 — the subtraction wraps the ratio, and the
    // multiply applies to the whole bracket. Previously rendered as if it were
    // ((1 - Avail) / Total) * 100.
    const q =
      '(1 - node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes) * 100';
    expect(prose(q)).toMatch(/result of/i);
  });

  it('does not bracket a same-precedence left-associative chain', () => {
    // a + b + c is (a+b)+c by default; no grouping information is lost, so the
    // prose should stay flat and readable.
    expect(prose('a + b + c')).not.toMatch(/result of/i);
  });

  it('distinguishes a + b + c from a + (b + c)', () => {
    expect(prose('a + b + c')).not.toBe(prose('a + (b + c)'));
  });
});

describe('explain() — aggregation modifiers are described correctly', () => {
  it('says without(pod) REMOVES pod rather than keeping only pod', () => {
    const meaning = row('sum without(pod) (container_memory_usage_bytes)', 'without(pod)');
    expect(meaning).not.toMatch(/except\s+`?pod/i);
    expect(meaning).toMatch(/removes|drops|aggregates away the/i);
  });

  it('keeps the without() breakdown row consistent with its own prose', () => {
    const q = 'sum without(pod) (container_memory_usage_bytes)';
    expect(prose(q)).toMatch(/except/i); // "grouped by everything except `pod`"
    expect(row(q, 'without(pod)')).not.toMatch(/all labels except/i);
  });

  it('does not claim topk collapses every series into a single result', () => {
    expect(prose('topk(3, node_memory_MemFree_bytes)')).not.toMatch(
      /collapsing every series into a single result/,
    );
  });

  it('does not claim count_values collapses to a single result', () => {
    expect(prose('count_values("version", build_info)')).not.toMatch(
      /collapsing every series into a single result/,
    );
  });

  it('still says sum collapses to a single result when ungrouped', () => {
    expect(prose('sum(up)')).toMatch(/collapsing every series into a single result/);
  });
});

describe('explain() — comments do not fabricate errors', () => {
  it('accepts a trailing comment containing an apostrophe', () => {
    const r = explain("sum(rate(http_requests_total[5m])) # the api team's dashboard");
    expect(r.error).toBeUndefined();
    expect(r.explanation).not.toBe('');
  });

  it('accepts a comment containing an unbalanced paren', () => {
    expect(explain('up # a comment with a ) paren').error).toBeUndefined();
  });

  it('accepts a comment containing an unbalanced brace', () => {
    expect(explain('up{job="a"} # {').error).toBeUndefined();
  });

  it('still reports a genuinely unbalanced expression', () => {
    expect(explain('sum(rate(x[5m])').error).toBeTruthy();
  });

  it('still reports a genuinely unterminated string', () => {
    expect(explain('up{job="a}').error).toBeTruthy();
  });
});

describe('explain() — subqueries are not silently dropped', () => {
  // Durations are humanised in the prose ("1 hour", not "1h").
  it('mentions the subquery window on a function call', () => {
    const p = prose('max_over_time(rate(http_requests_total[5m])[1h:1m])');
    expect(p).toMatch(/subquery over the last 1 hour/);
    expect(p).toMatch(/1 minute step/);
    // The inner range must still be reported too.
    expect(p).toMatch(/5 minutes/);
  });

  it('mentions the subquery window on a parenthesised expression', () => {
    expect(prose('sum_over_time((a + b)[10m:1m])')).toMatch(
      /subquery over the last 10 minutes/,
    );
  });
});

describe('explain() — bundled examples stay explainable', () => {
  it('every shipped example parses without an error', () => {
    for (const ex of examples) {
      const r = explain((ex as { query: string }).query);
      expect(r.error, (ex as { query: string }).query).toBeUndefined();
      expect(r.explanation.length, (ex as { query: string }).query).toBeGreaterThan(0);
    }
  });
});

describe('explain() — rejects what Prometheus rejects', () => {
  it('rejects rate() on an instant vector', () => {
    expect(explain('rate(http_requests_total)').error).toBe(
      'expected type range vector in call to function "rate", got instant vector',
    );
  });

  it('still accepts range-vector arguments, subqueries and parens', () => {
    for (const q of [
      'rate(x_total[5m])',
      'rate((x_total[5m]))',
      'max_over_time(rate(x[5m])[1h:1m])',
      'quantile_over_time(0.9, x[5m])',
      'absent_over_time(up[10m])',
      'sin(x)',
    ]) {
      expect(explain(q).error, q).toBeUndefined();
    }
  });

  it('rejects an unknown function and suggests the closest one', () => {
    const err = explain('rates(x_total[5m])').error ?? '';
    expect(err).toMatch(/unknown function with name "rates"/);
    expect(err).toMatch(/rate\(\)/);
  });

  it('rejects unary minus on a range vector', () => {
    expect(explain('rate(-x[5m])').error).toBe(
      'unary expression only allowed on expressions of type scalar or instant vector, got range vector',
    );
  });

  it('still accepts unary minus on an instant vector or scalar', () => {
    for (const q of ['-x', '-rate(x[5m])', '-(1)', 'rate(x[5m]) * -1']) {
      expect(explain(q).error, q).toBeUndefined();
    }
  });

  it('returns no explanation or breakdown alongside an error', () => {
    for (const q of ['', 'rate(http_requests_total)', 'rate(-x[5m])', 'sum(rate(x[5m])', 'rates(x[5m])']) {
      const r = explain(q);
      expect(r.error, q).toBeTruthy();
      expect(r.explanation, q).toBe('');
      expect(r.breakdown, q).toEqual([]);
    }
  });

  it('reports an invalid duration as a duration error', () => {
    expect(explain('rate(x_total[5x])').error).toMatch(/“5x” is not a valid duration/);
  });
});

describe('explain() — offsets read in the right direction', () => {
  it('reads a negative offset as forward in time', () => {
    const p = prose('x_total offset -5m');
    expect(p).toMatch(/shifted forward in time by 5 minutes/);
    expect(p).not.toMatch(/back in time|in the future/);
    expect(row('x_total offset -5m', 'offset -5m')).toMatch(/forward in time by 5 minutes/);
  });

  it('still reads a positive offset as back in time', () => {
    expect(prose('x_total offset 5m')).toMatch(/shifted back in time by 5 minutes/);
  });
});

describe('explain() — nested clauses read as noun phrases', () => {
  // A verb phrase spliced after "where", "over", "applied to" or "taken from"
  // made the default example read "where adds … over computes …".
  const broken =
    /(where|over|applied to|taken from|by|of) (adds|computes|takes|keeps|counts|averages|estimates)\b/;

  it.each([
    'histogram_quantile(0.95, sum by(le) (rate(http_request_duration_seconds_bucket[5m])))',
    'max_over_time(rate(x[5m])[1h:1m])',
    'topk by (job) (3, rate(x_total[5m]))',
    'rate(a[5m]) / rate(b[5m])',
  ])('%s', (q) => {
    expect(prose(q)).not.toMatch(broken);
  });

  it('reads the default example as a sum of rates', () => {
    expect(
      prose('histogram_quantile(0.95, sum by(le) (rate(http_request_duration_seconds_bucket[5m])))'),
    ).toMatch(/the sum, grouped by `le`.*, of the per-second average rate of increase of/);
  });
});

/* Repairs of January 2027. Expected results: promtool 3.17.0. */

describe('PQ1: a fault inside the braces stops the explanation', () => {
  it('PQ1: names the curly quote and its place', () => {
    const r = explain('sum(rate(x{job=“api”}[5m]))');
    expect(r.error).toMatch(/curly quote “ at character 16\b/i);
    expect(r.error).toMatch(/straight quotes/);
    expect(r.explanation).toBe('');
  });

  it.each([
    ['x{job=="a"}', /“==” at character 6\b/],
    ['x{a=b}', /“b” at character 5\b.*quotes/],
    ['x{a="1" b="2"}', /“b” at character 9\b.*comma/],
    ['x{a}', /“}” at character 4\b/],
    ['x{a=}', /“}” at character 5\b/],
    ['x{5="a"}', /“5” at character 3\b/],
    ['x{,a="b"}', /“,” at character 3\b/],
    ['  x{a=b}', /“b” at character 7\b/],
    ['sum(\n  x{a=b}\n)', /“b” at line 2, character 7\b/],
  ])('PQ1: %s', (q, message) => {
    const r = explain(q);
    expect(r.error).toMatch(message);
    expect(r.explanation).toBe('');
  });

  it.each(['x{}', 'x{a="1",}', 'x{a="1", b!="2", c=~"3", d!~"4"}', "x{a='1'}", 'x{on="1", by="2"}', 'x{"my.label"="1"}'])(
    'PQ1: %s is still explained',
    (q) => {
      expect(explain(q).error).toBeUndefined();
    },
  );
});

describe('PQ2: a range belongs on a selector', () => {
  it('PQ2: rate(sum(x)[5m]) is refused, with the advice to put rate inside sum', () => {
    const r = explain('rate(sum(x)[5m])');
    expect(r.error).toMatch(/^ranges only allowed for vector selectors/);
    expect(r.error).toContain('sum(rate(metric[5m]))');
    expect(r.explanation).toBe('');
  });

  it.each(['rate(x[5m])[5m]', 'rate((x)[5m])', 'rate((a + b)[5m])'])('PQ2: %s is refused', (q) => {
    expect(explain(q).error).toMatch(/^ranges only allowed for vector selectors/);
  });
});

describe('PQ5: a quoted metric name inside the braces', () => {
  it('PQ5: {"http.requests"} names the metric', () => {
    expect(prose('{"http.requests"}')).toBe('The current value of the `http.requests` metric.');
    expect(row('{"http.requests"}', 'http.requests')).toMatch(/metric being queried/);
  });

  it('PQ5: matchers beside the name are kept', () => {
    expect(prose('{"http.requests", job="api"}')).toBe(
      'The current value of the `http.requests` metric where job equals "api".',
    );
    expect(prose('{job="api", "http.requests"}')).toContain('`http.requests` metric');
  });

  it('PQ5: two metric names are an error', () => {
    expect(explain('x{"y"}').error).toMatch(/metric name is set twice/i);
  });
});

describe('PQ6: ^ binds tighter than a minus sign in front', () => {
  it('PQ6: -x ^ 2 is the negation of the power', () => {
    expect(prose('-x ^ 2')).toBe(
      'The negation of the result of (the current value of the `x` metric, then raises that to the power of the scalar 2).',
    );
    expect(prose('-x ^ 2')).not.toBe(prose('(-x) ^ 2'));
    expect(prose('-x ^ 2')).toBe(prose('-(x ^ 2)').replace('the result of (the result of (', 'the result of ('));
  });

  it('PQ6: * and a minus sign on the right side keep their reading', () => {
    expect(prose('-x * 2')).toMatch(/^The negation of the current value of the `x` metric, then multiplies/);
    expect(prose('2 ^ -x')).toMatch(/to the power of the negation of/);
  });
});

describe('PQ8: expr: copied from a rule file', () => {
  it.each(['expr: up == 0', 'expr: sum(rate(x[5m]))', '- expr: up', 'expr:\n  up == 0'])('PQ8: %s', (q) => {
    const r = explain(q);
    expect(r.error).toMatch(/Remove “expr:”/);
    expect(r.explanation).toBe('');
  });

  it('PQ8: a recording-rule name with colons still works', () => {
    expect(prose('job:http_requests:rate5m == 0')).toContain('`job:http_requests:rate5m` metric');
  });
});
