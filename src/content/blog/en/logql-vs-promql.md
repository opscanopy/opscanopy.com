---
title: "LogQL vs PromQL: the same query in both languages"
description: "LogQL borrows PromQL’s shape but starts from log lines, not metrics. How the two query languages line up, where they translate cleanly, and where they don’t."
pubDate: 2026-06-05
updatedDate: 2027-01-02
tags: ["logql", "promql", "observability"]
relatedTool:
  name: "LogQL ↔ PromQL Helper"
  href: "/logql-promql-helper"
---

![LogQL vs PromQL: the same query in both languages, side by side](/blog/logql-vs-promql-hero.svg)
<!-- keywords: promql vs logql | logql to promql, logql vs promql | source: marketing brief, ahrefs unchecked (2026-10-04) -->

If you’ve written Prometheus queries, Grafana Loki’s LogQL looks reassuringly familiar — `rate(...)`, `sum by (...)`, `[5m]` range vectors, the same comparison operators. That familiarity is deliberate, and it’s genuinely useful: a lot of PromQL muscle memory transfers directly. But the two languages start from different raw material, and the moment you forget that, your translation breaks in ways that are hard to spot. PromQL queries a **metrics** database. LogQL queries **log lines** and turns them into metrics on the fly. Everything that maps cleanly, and everything that doesn’t, follows from that one difference.

## The two halves of LogQL

Every LogQL query begins with a **log selector** and an optional **pipeline** — the part that has no PromQL equivalent because PromQL never touches raw logs:

```logql
{app="api", env="prod"} |= "panic" | logfmt | level="error"
```

That selects the `api`/`prod` stream, keeps lines containing `panic`, parses them as logfmt, then filters to `level=error`. The result is still a set of log lines. To get something you can graph or alert on — a number over time — you wrap it in a **metric query**:

```logql
sum by (app) (count_over_time({app="api", env="prod"} |= "panic" | logfmt | level="error" [5m]))
```

Only the outer half of that expression resembles PromQL. The inner `{...} |= ... | logfmt | ...` part is pure Loki, and it’s where most translation effort actually goes.

![The same query written in PromQL and LogQL side by side, with equivalent parts connected by arrows](/blog/logql-vs-promql-diagram.svg)

## Where LogQL and PromQL line up

The aggregation layer is where the languages converge, and the correspondences are close to one-to-one.

A PromQL counter rate:

```promql
sum by (status) (rate(http_requests_total{job="api"}[5m]))
```

The LogQL shape that answers the same question from logs:

```logql
sum by (status) (rate({job="api"} | logfmt [5m]))
```

The aggregation operators (`sum`, `avg`, `min`, `max`, `count`, `topk`) and the `by` / `without` grouping clauses behave identically. (PromQL’s `quantile` has no LogQL twin; use `quantile_over_time` on an unwrapped value. Loki’s docs list [the operators it supports](https://grafana.com/docs/loki/latest/query/metric_queries/#built-in-aggregation-operators).) Comparison operators (`>`, `<`, `==`, `!=`) and binary arithmetic work the same way, which is why an alert threshold ports over almost verbatim:

```promql
# PromQL: more than 10 errors/sec
sum(rate(http_requests_total{status=~"5.."}[5m])) > 10
```

```logql
# LogQL: more than 10 error lines/sec
sum(rate({job="api"} | logfmt | status=~"5.." [5m])) > 10
```

Loki’s `_over_time` family also mirrors Prometheus’s range functions where the concept survives: `count_over_time`, `rate`, `bytes_rate`, `avg_over_time`, `max_over_time`, `quantile_over_time`. If you’ve used `avg_over_time(metric[5m])` in PromQL, the unwrapped LogQL form reads the same once you’ve extracted a numeric value to operate on.

## Where they diverge — and why a literal port fails

The traps cluster around the half of LogQL that PromQL doesn’t have.

**`rate` means two different things.** In PromQL, `rate(counter[5m])` accounts for counter resets — it’s built for monotonically increasing series. In LogQL, `rate({...}[5m])` is per-second **line count**, with no reset semantics, because log lines don’t reset. The keyword matches; the meaning doesn’t. If you reach for `increase()` expecting PromQL counter behaviour, there’s simply nothing to increase. If a log line carries a counter value, [`rate_counter`](https://grafana.com/docs/loki/latest/query/metric_queries/#unwrapped-range-aggregations) over `| unwrap` is the exception.

**You must extract a value before you can do math on it.** PromQL samples are already numbers. Loki lines are text, so any aggregation over a *value* (latency, bytes, a numeric field) needs a parser plus `unwrap`:

```logql
quantile_over_time(0.99, {job="api"} | logfmt | unwrap duration_seconds [5m]) by (route)
```

There is no PromQL counterpart to `| logfmt`, `| json`, `| pattern`, or `| unwrap` — they exist precisely because the input is unstructured. Translating *from* PromQL means inventing this extraction step; translating *to* PromQL means deleting it and assuming a metric already exists.

**Selector syntax overlaps but isn’t interchangeable.** Both use `{label="value"}` with `=`, `!=`, `=~`, `!~`. But a PromQL selector names a metric and matches series labels; a Loki stream selector names log streams and *must* match at least one indexed stream label. A line filter like `|= "text"` has no PromQL analogue at all — the closest PromQL gets is matching on a label value, never on free text inside a sample.

**High-cardinality fields behave differently.** In PromQL, grouping by a high-cardinality label is usually a metrics-design smell. In LogQL, extracted pipeline labels (from `logfmt`/`json`) are computed at query time and aren’t indexed, so `by (user_id)` is feasible in a way it rarely is in Prometheus — at a real cost in query throughput, but without the storage explosion. The mental model for what’s “expensive” doesn’t transfer.

## PromQL vs LogQL: syntax differences side by side

The divergences above are easier to keep straight as a lookup. Left: the PromQL construct. Right: the closest LogQL form, or the reason there isn’t one.

```text
# PromQL                                  # LogQL
http_requests_total{job="api"}            {job="api"}                       (a stream, not a metric)
(no free-text match)                      {job="api"} |= "timeout"          (also != |~ !~)
(samples are already parsed)              {job="api"} | json                (also logfmt, pattern, regexp)
rate(http_requests_total[5m])             rate({job="api"}[5m])             (lines/sec, no counter resets)
increase(http_requests_total[5m])         count_over_time({job="api"}[5m])  (lines in the window)
avg_over_time(latency_seconds[5m])        avg_over_time({job="api"} | logfmt | unwrap latency_seconds [5m])
(no byte functions)                       bytes_rate({job="api"}[5m])       (log volume)
histogram_quantile(0.99, ...)             quantile_over_time(0.99, ... | unwrap ... [5m])
rate(x[5m] offset 1h)                     rate({job="api"}[5m] offset 1h)
label_replace(...)                        label_replace(...)  or  | label_format
```

Two placement rules cause most first-attempt syntax errors when converting LogQL to PromQL or back. In LogQL the range `[5m]` goes after the whole pipeline, just inside the closing parenthesis of the range function, never directly after the selector when a pipeline follows. And a `quantile_over_time` over unwrapped values computes the quantile from raw values in the window, not from pre-aggregated buckets, so it won’t match a `histogram_quantile` result exactly, even when both describe the same requests.

## A practical translation checklist

When you move a query between the two languages, walk these in order:

1. **Identify the metric layer.** Strip the PromQL query down to its aggregation (`sum by (...) (rate(...))`); that part ports almost as-is.
2. **Reconstruct the input.** In LogQL, replace the metric name with a `{stream}` selector plus the line filters and parser (`| logfmt`, `| json`) needed to get to the same data.
3. **Add `unwrap` for value math.** Any average, quantile, or sum over a number — not a line count — needs an extracted, unwrapped field.
4. **Re-check `rate` semantics.** Decide whether you mean per-second line count (Loki) or counter rate (Prometheus). They are not the same number.
5. **Accept that some things won’t map.** `histogram_quantile` over native Prometheus histograms, counter `resets()`, and recording-rule-backed series have no clean LogQL form — and free-text line filters have no PromQL form.

One failure no translation fixes: if the dashboard you paste the query into came from an export, its panels can still point at a placeholder such as `${DS_LOKI}` instead of a real datasource, and every panel reports [`Datasource ${DS_LOKI} was not found`](/blog/grafana-datasource-was-not-found/) whatever the query says.

## Translate it without the guesswork

Holding both dialects in your head at once is exactly the kind of context-switching that produces silent bugs — a `rate` that means the wrong thing, a missing `unwrap`, a selector that compiles but matches nothing. The **LogQL ↔ PromQL Helper** does the mechanical part for you: paste a query in either language, get the closest equivalent in the other, plus explicit notes on what mapped cleanly and what couldn’t. From LogQL to PromQL, for example, it turns `count_over_time` into `increase()` and says why: PromQL has a `count_over_time` too, but that one counts scrapes, not events. What it can’t translate, such as a `topk(5, …)` query or `rate_counter`, it refuses with an error instead of guessing. It runs entirely in your browser — your queries never leave the device — so you can sanity-check a translation before it lands in a dashboard or an alert rule.

[Open the LogQL ↔ PromQL Helper →](/logql-promql-helper/)
