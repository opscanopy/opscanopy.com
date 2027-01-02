# The ten observability and data tools: what is wrong today

Kwame Mensah, 1 January 2027. Live build `bf74ec6`; the code is the same on `growth/2027-01`.

## Summary

- I tried more than 500 inputs on ten tools and compared them with the real programs where there is one.
- The tools are good on ordinary input. The faults sit in input people copy from elsewhere: rule files, dashboards, logs and chats.
- 79 new findings: 21 high, 31 medium, 27 low. 74 are small (S), 5 take one to two days (M).
- 51 are "clear and small" and have a test case at the end of this file.
- The worst kind is a good verdict or a neat result that is wrong: LK1, LK2, LP1, PQ1, RL1, AM2, JY2, TS1.
- One fault touches all ten tools: a snapshot above 24 KB says "Saved" but is not stored (ALL1).
- All December findings I was asked to confirm are still there, except that row 30 ("no problem found") is out of date.
- Four repairs touch tests, texts or code that fix today's behaviour on purpose, so they need a decision or a joint change: LP2, RL4, AM3, GR3.

## How to read this

Everything was measured **[M]** on 1 January 2027 unless it says **[O]** (my opinion) or **[E]** (an estimate). All sizes are estimates [E]. Links were read on the same day. Paths are below `src/lib/` unless they start with `components/`.

| Tools | Expectation rests on |
|---|---|
| Loki alert rule tester, LogQL ↔ PromQL | Loki 3.7.11 running locally, promtool 3.17.0, Loki's documentation |
| PromQL explainer, relabel tester | promtool 3.17.0 |
| Alertmanager route tester | amtool 0.35.1 |
| jq playground | jq 1.8.2 |
| JSON ↔ YAML | PyYAML 6.0.3, RFC 8259 |
| Grafana validator | Grafana's documentation and source; no running Grafana |
| Regex log tester | Chrome and Node 24 |
| Timestamp converter | the format definitions and arithmetic |

The programs are the official release files. "Small" marks a finding that is clear and small: size S, no doubt about the right behaviour, nothing that is right today changes, and a unit test can show it.

## The December findings today

| December | Still there? | What is new |
|---|---|---|
| Row 1, B5 (Loki: pipelines, ratios, `absent_over_time`) | Yes | LK10 lists more functions. The "Coming Soon" section is still on the page |
| Row 6 (regex: `(?P<ip>…)`) | Yes | RX2 |
| Row 8, B6 (LogQL ↔ PromQL: ratios, `topk`) | Yes | LP1 and LP9 show it also happens without a ratio |
| Row 9 (explainer and LogQL) | Yes | – |
| Row 17 (timestamp: zone names, `now-1h`) | Yes | plain `now` is refused too |
| Row 24 (relabel: a whole `scrape_configs`) | Yes | – |
| Row 25, B8, rank 10 (Alertmanager: unknown receiver, mute times) | Yes | AM2 and AM3 add more load errors to rank 10 |
| Row 30 (JSON ↔ YAML: no problem found) | **Out of date** | JY1 to JY6 |
| Row 34 (jq: variables from the command line) | Yes | – |
| Row 36 (Grafana: V2, PromQL inside panels) | Yes | GR2 is the easier V1 form |

Rank 11 still holds as it is described.

## 1. Loki alert rule tester

Page: `/loki-alert-rule-tester/`. **Inputs tried:** About 41 inputs. Real life: a rule file with a warning and a critical rule, an error-count rule per service, a rule copied from Loki's own alerting page. Awkward: empty, spaces, Windows line ends, byte order mark, a tab, curly quotes, a 300 kB log line, Cyrillic text, a `PrometheusRule` object, a promtool test file, a wrong key, `for` longer than `eval_time`.

**Works well:** YAML errors give line and column, a `for` that cannot be reached in the time given is explained, and a query outside the supported part is refused instead of guessed.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Small | Repair |
|---|---|---|---|---|---|---|---|---|---|
| LK1 | Two rules with the same alert name, one `severity: warning`, one `severity: critical` with a higher threshold | Only the last rule is tested. With `exp_alerts: []` the verdict is "1 passed" although the warning fires | Every rule with that name is tested and the firing alerts are added together | promtool 3.17.0 `test rules` evaluates both [M] | `alertlint/engine.ts:717,728,755` | High | S | yes | Keep a list of rules for each name and join their alerts |
| LK2 | `{}`, `{app!="x"}` or `{app=~".*"}` as the selector | "Fired 1 alert(s) … 1 passed" | An error: such a rule never runs | Loki 3.7.11, real query: HTTP 400 "queries require at least one regexp or equality matcher that does not have an empty-compatible value" [M] | `alertlint/engine.ts:235-239` | High | S | yes | After reading the matchers, refuse a selector in which every matcher accepts an empty value |
| LK3 | Rule label `svc: "{{ $labels.app }}"` | The label stays as literal text, so a correct test fails | The label is filled in, as annotations already are | promtool 3.17.0 (rule files are the same: [Loki alerting](https://grafana.com/docs/loki/latest/alert/)) [M] | `alertlint/engine.ts:624-627` | High | S | yes | Call `renderTemplate` for rule labels too |
| LK4 | Annotations with `printf "%.2f" $value`, `humanize`, `humanizePercentage` | The text disappears without a message | `3.00`, `3`, `300%` | promtool 3.17.0 [M] | `alertlint/engine.ts:639-648` | Medium | M | – | Support `printf` and the `humanize` family; name any other function in an error |
| LK5 | Filter or matcher in backticks: `` \|= `error` `` | "Unsupported log pipeline fragment" | Same as with double quotes | Loki 3.7.11, real query; [log queries](https://grafana.com/docs/loki/latest/query/log_queries/) [M] | `alertlint/engine.ts:219,264` | Medium | S | yes | Accept a backtick string wherever a double-quoted one is read |
| LK6 | `\|~ "(?i)error"` | "Invalid regular expression" | Matches upper and lower case | Loki 3.7.11, real query; [log queries](https://grafana.com/docs/loki/latest/query/log_queries/) [M] | `alertlint/engine.ts:356` | Medium | S | yes | Turn leading `(?i)`, `(?s)`, `(?m)` into flags, as the Alertmanager tool does |
| LK7 | `sum(…) by (app) > 0`, `… != 0`, `… > 1e1`, or a `# comment` at the end | "Unsupported metric expression" | Evaluated. The trailing `by` is the form in Loki's own example | Loki 3.7.11, real query; [Loki alerting](https://grafana.com/docs/loki/latest/alert/) [M] | `alertlint/engine.ts:401,454` | Medium | S | yes | Accept `by` on either side, `!=`, exponent numbers, and drop comments outside quotes |
| LK8 | `{app=~"a[a-z]{2}"}` | "Invalid label matcher" | Matches | Loki 3.7.11, real query [M] | `alertlint/engine.ts:235` | Medium | S | yes | Look for the closing brace outside quotes |
| LK9 | Stream label written as a number: `port: 22` | Never matches `{port="22"}` | Matches; labels are text | promtool 3.17.0 reads `port: 22` in a test as text [M] | `alertlint/engine.ts:168` | Medium | S | yes | Turn label values of streams and expected alerts into text |
| LK10 | `avg`, `min`, `max`, `count`, `bytes_rate`, a line filter with `or`, two comparisons joined with `and` | Refused (the refusal is honest) | Evaluated | Loki 3.7.11, real query [M] | `alertlint/engine.ts:244,454,492` | Medium | M | – | Do it together with B5, in one evaluator |
| LK11 | Misspelt keys: `eval_tme`, `exp_alert`, `fro` | Ignored. `exp_alert` then counts as "no alert expected" | An error that names the key | promtool 3.17.0 refuses unknown fields [M] | `alertlint/engine.ts:64-68` | Low | S | – | Compare keys with a known list; include the keys only Loki has |
| LK12 | A `PrometheusRule` object, a bare list of rules, or a promtool test with `input_series` | "No alerting rule named …" or "No test cases found" | Say which format it is and which part to paste | [O] | `alertlint/engine.ts:717-722` | Low | S | – | Recognise `spec.groups`, a top-level list and `input_series` |

## 2. LogQL ↔ PromQL helper

Page: `/logql-promql-helper/`. **Inputs tried:** About 47 inputs. Real life: an error-rate alert, an availability ratio, a multi-line query from a dashboard. Awkward: empty, spaces, Windows line ends, byte order mark, curly quotes, backticks, a bracket inside text, Cyrillic, a query in the other language, subqueries.

**Works well:** `offset` is kept, a dropped log pipeline is named in a note, quantiles keep their number, and a missing range is explained.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Small | Repair |
|---|---|---|---|---|---|---|---|---|---|
| LP1 | PromQL with an operator after the function: `rate(http_requests_total{job="api"}[5m]) > 0.5`, `… * 60`, `1 - rate(…)`, `up{job="api"} == 0` | `count_over_time(…)`; the rate and the threshold are gone | The function and the comparison are kept, or an error | The output means something else; both languages accept the input (promtool 3.17.0, Loki 3.7.11) [M] | `logql-promql/engine.ts:347,504-524` | High | S | yes | Split off a comparison or arithmetic with a number, convert the call, put it back; otherwise refuse |
| LP2 | LogQL `count_over_time({app="x"}[5m])` | PromQL `count_over_time(…)`, which counts scrapes, not events | `increase(…)` | promtool 3.17.0: a counter that grows 10 every 15 s gives 20 for `count_over_time` and 200 for `increase` over 5 minutes [M] | `logql-promql/engine.ts:184` | High | S | – | Map to `increase` with a note. **Needs a decision:** `engine.test.ts:95` and one example pin today's output |
| LP3 | A bracket inside quoted text: `\|= "timeout ("`, `path=~"/v[0-9]{2}/.*"` | "Unclosed “(”" or "Unterminated quoted value" | Converted | Loki 3.7.11, real query [M] | `logql-promql/engine.ts:157,255-265` | Medium | S | yes | Skip quoted text when looking for the closing bracket |
| LP4 | `` {app=`x`} `` in LogQL, `{a='b'}` in PromQL | "must have a double-quoted value" | Converted, with double quotes in the output | Loki 3.7.11, real query; promtool 3.17.0 [M] | `logql-promql/engine.ts:112-113` | Medium | S | yes | Read the quote styles each language allows. Loki refuses single quotes, so keep that error |
| LP5 | A query over several lines | "Please paste a single query on one line." | Converted | Loki 3.7.11, real query; promtool 3.17.0 [M] | `logql-promql/engine.ts:617-618` | Medium | S | yes | Replace line breaks outside quotes with a space |
| LP6 | PromQL subquery `rate(x{a="b"}[5m:1m])` | LogQL with `[5m:1m]` | An error: LogQL has no subqueries | Loki 3.7.11, real query: "unknown unit "m:" in duration" [M] | `logql-promql/engine.ts:356-364` | Medium | S | yes | Refuse a range that contains `:` |
| LP7 | LogQL `first_over_time(…)` | `min_over_time`, with the note "PromQL has no first_over_time" | `first_over_time` | promtool 3.17.0 accepts it without a feature flag [M] | `logql-promql/engine.ts:197` | Low | S | yes | Map it to itself and drop the note |
| LP8 | LogQL with a threshold: `rate({app="x"}[5m]) > 0.5` | "Could not recognise a LogQL metric query" | Converted with the threshold | Loki 3.7.11, real query; promtool 3.17.0 [M] | `logql-promql/engine.ts:345-347` | Medium | S | yes | Same splitting as LP1 |
| LP9 | `sum(a{x="1"}) / sum(b{x="1"})`, PromQL → LogQL | The left side is converted, the right side stays PromQL | An error, until ratios are supported (B6) | Output is half of each language [M] | `logql-promql/engine.ts:655-663` | High | S | yes | Refuse when anything except a comparison or a number is left over |
| LP10 | A query in the other language, for example PromQL in the LogQL direction | Converted as if it belonged there | A hint to switch the direction | [O] | `logql-promql/engine.ts:504-524` | Low | S | – | Log filters mean LogQL; a metric name before `{` means PromQL |
| LP11 | `{app="a\nb"}` (an escaped line break) | The output has a real line break inside the quotes, which is not valid | The same escape | promtool 3.17.0 [M] | `logql-promql/engine.ts:60-62` | Low | S | yes | Escape line breaks and tabs in `quote()` |
| LP12 | `rate({}[5m])`; `last_over_time(…)` from PromQL | Converted without a warning | `{}`: an error. `last_over_time`: a note that Loki needs `unwrap` | Loki 3.7.11, real query: "invalid aggregation last_over_time without unwrap" [M] | `logql-promql/engine.ts:184-211` | Low | S | – | Check the selector; add the note |

## 3. PromQL explainer

Page: `/promql-explainer/`. **Inputs tried:** About 125 queries, each also given to promtool. Real life: a 5xx ratio, a p99 from a histogram, an alert line copied with `expr:`. Awkward: empty, spaces, Windows line ends, byte order mark, curly quotes, a 20,000-character query, LogQL, JSON, Cyrillic, negative numbers, missing brackets.

**Works well:** 82 of the 91 functions of Prometheus 3.17 are known, a wrong name gets "did you mean", and the order of `and`, `or` and `unless` is right.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Small | Repair |
|---|---|---|---|---|---|---|---|---|---|
| PQ1 | `x{job=“api”}`, `x{a=b}`, `x{job=="a"}`, `x{a="1" b="2"}` | Explained as `job equals ""` | An error that points at the character | promtool 3.17.0: "unexpected character inside braces" [M] | `promql-explainer/engine.ts:888-910` | High | S | yes | Stop at the first token that is not expected instead of skipping it |
| PQ2 | `rate(sum(x)[5m])`, `rate(x[5m])[5m]` | Explained as valid | An error: put `rate` inside `sum` | promtool 3.17.0: "ranges only allowed for vector selectors" [M] | `promql-explainer/engine.ts:752-763` | Medium | S | yes | Refuse a range without `:` on anything that is not a selector |
| PQ3 | `{}`, `{a=~".*"}`, `5 > 3`, `rate(x[0s])`, `x{a=~"("}`, `x{__name__="y"}`, `RATE(x[5m])` | Explained as valid | An error for each | promtool 3.17.0 refuses all seven [M] | `promql-explainer/engine.ts:1504` (`checkSemantics`) | Medium | S | yes | Add these checks to `checkSemantics`, in promtool's words |
| PQ4 | `x > Inf`, `x > NaN` | "the `Inf` metric" | The number | promtool 3.17.0 formats it as `+Inf` [M] | `promql-explainer/engine.ts:153` | Low | S | yes | Read `Inf` and `NaN` as numbers, in any case |
| PQ5 | `{"http.requests"}`, `{"http.requests", job="api"}` | "the time series"; the name is lost | The metric name is given | promtool 3.17.0 reads it as `{__name__="http.requests"}` [M] | `promql-explainer/engine.ts:891-896` | High | S | yes | A quoted text without an operator is the metric name |
| PQ6 | `-x ^ 2` | "The negation of x, then raises that to the power of 2" | The negation of (x to the power of 2) | promtool 3.17.0 test: `-2 ^ 2` is −4 [M] | `promql-explainer/engine.ts:669-673` | High | S | yes | Read `^` before the minus sign |
| PQ7 | `rate(x[$__rate_interval])` | "Expected a closing “]” for the range." | Say that this is a Grafana variable and suggest `5m` | promtool 3.17.0 refuses it too; only the message is poor [M] | `promql-explainer/engine.ts:684-695` | Medium | S | – | Recognise `$name` and `${name}` and name Grafana in the error |
| PQ8 | `expr: up == 0`, copied from a rule file | Explains a metric called `expr:up` | An error: remove `expr:` | promtool 3.17.0: "1:7: parse error: unexpected identifier "up"" [M] | `promql-explainer/engine.ts:840-842` | High | S | yes | Join a colon to a name only when there is no space between them |
| PQ9 | `rate(x[90])` | "over the last 90." | "over the last 90 seconds" | promtool 3.17.0 formats it as `1m30s` [M] | `promql-explainer/engine.ts:995-1005` | Low | S | yes | A number without a unit is seconds |
| PQ10 | `rate(x[5m:])` | Explained as a plain range | Say that it is a subquery at the default step | promtool 3.17.0 [M] | `promql-explainer/engine.ts:684-695` | Low | S | yes | Keep "has a colon" separate from "has a step" |
| PQ11 | `rate(x[5m] smoothed)`, `increase(x[5m] anchored)`, and nine new functions such as `histogram_quantiles` and `max_of` | An error, with a misleading "did you mean" | Explained, with the feature flag named | promtool 3.17.0 [M] | `promql-explainer/engine.ts:684-695` | Low | M | – | Add the two modifiers and the functions; mark the experimental ones |

## 4. Prometheus relabel tester

Page: `/prometheus-relabel-tester/`. **Inputs tried:** 53 inputs, 36 of them compared with `promtool check service-discovery`. Real life: Kubernetes pod annotations, hashmod sharding, dropping labels. Awkward: empty, spaces, Windows line ends, byte order mark, JSON labels, a pasted metric line, curly quotes, a wrong key, UTF-8 names, a modulus at 2^53 and above.

**Works well:** More than 30 configurations give exactly promtool's result, among them `$$`, `${1}`, named groups, `(?i)`, labelmap and an empty replacement.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Small | Repair |
|---|---|---|---|---|---|---|---|---|---|
| RL1 | `source_label: [app]` (the `s` is missing) | Result unchanged, no message, "2 kept" | An error that names the key | promtool 3.17.0: "field source_label not found in type relabel.plain" [M] | `prometheus-relabel-tester/engine.ts:253-300` | High | S | yes | Check the keys against the known ones and suggest the nearest |
| RL2 | `regex: '\Aapi\z'`, `regex: '\Qa.b\E'` | Never matches, so `keep` drops the target | Kept | promtool 3.17.0 [M] | `prometheus-relabel-tester/engine.ts:455-459` | High | S | yes | Translate `\A`, `\z` and `\Q…\E` |
| RL3 | `labeldrop` or `labelkeep` with `source_labels` | Accepted | An error | promtool 3.17.0: "labeldrop action requires only 'regex', and no other fields" [M] | `prometheus-relabel-tester/engine.ts:288-295` | Medium | S | yes | Add the check next to the other required-field checks |
| RL4 | `source_labels: app` without brackets | Accepted on purpose | An error, or a warning | promtool 3.17.0: "cannot unmarshal !!str `app` into model.LabelNames" [M] | `prometheus-relabel-tester/engine.ts:263-264` | Medium | S | – | Keep the result and add a warning. **Needs a decision:** the code accepts it deliberately |
| RL5 | hashmod with `modulus: 18446744073709551615` | `…075000`, next to the claim "byte-for-byte" | `…075007` | promtool 3.17.0 [M] | `prometheus-relabel-tester/engine.ts:281,786-792` | Low | S | yes | Keep the modulus and the result as BigInt |
| RL6 | A metric line as labels: `http_requests_total{app="x",code="200"} 12` | Only `code` is kept, with a warning | `__name__`, `app` and `code` | [exposition format](https://prometheus.io/docs/instrumenting/exposition_formats/) [M] | `prometheus-relabel-tester/engine.ts:191` | Medium | S | yes | Read `name{…} value` as one label set |
| RL7 | Labels as JSON or YAML; curly quotes | "No valid label sets found"; curly quotes become part of the value | Read JSON objects; warn about curly quotes | [O] | `prometheus-relabel-tester/engine.ts:191` | Medium | S | – | Try JSON first when the text starts with `{"` or `[` |
| RL8 | `[[:alpha:]]+`; `relabelings:` from a ServiceMonitor | Refused (the first with a good explanation) | Evaluated; for the second, say that the Operator's names are camelCase | promtool 3.17.0 accepts the class [M] | `prometheus-relabel-tester/engine.ts:455-459` | Low | S | – | Translate the classes; recognise `relabelings:` |
| RL9 | "Copy", then paste into `prometheus.yml` | The text also holds `# label sets` and `app="…"` lines | Rules only, or two buttons | Not valid YAML for Prometheus [M] | `components/PrometheusRelabelTesterPlayground.astro:865` | Low | S | – | Copy only the rules; offer the labels separately |
| RL10 | `labelkeep` that removes `__address__` | Shown as kept | A note: Prometheus drops a target without an address | promtool 3.17.0 [M] | `prometheus-relabel-tester/engine.ts:288-295` | Low | S | – | Add the note when `__address__` was there and is gone |

## 5. Alertmanager route tester

Page: `/alertmanager-route-tester/`. **Inputs tried:** 56 inputs, 35 of them compared with `amtool config routes test`. Real life: a team tree with `continue`, a full `alertmanager.yml`, labels copied from an alert. Awkward: empty, spaces, Windows line ends, byte order mark, webhook JSON, curly quotes, all labels on one line, zero durations, UTF-8 names, Helm values.

**Works well:** Nested routes, `continue`, empty and missing labels, inheritance and the older `match` forms gave amtool's receivers in every case tested.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Small | Repair |
|---|---|---|---|---|---|---|---|---|---|
| AM1 | Matchers `"my.label"="x"` and `сервис="x"` | "Alertmanager would refuse to load this config", which is not true | Routed to a | amtool 0.35.1; [configuration](https://prometheus.io/docs/alerting/latest/configuration/): UTF-8 matchers since 0.27 [M] | `alertmanager-route-tester/engine.ts:250-268,504` | High | S | yes | Accept a quoted label name, and any name in the new matcher form |
| AM2 | `group_interval: 0s`, `repeat_interval: 0s`, `group_by: [x, x]`, `group_by: ['...', x]`, `continue` or `mute_time_intervals` on the root, two receivers with one name, `team=~"x("` | A route is shown. For the last one the tool says Alertmanager "would evaluate it" | An error for each: Alertmanager does not start with such a file | amtool 0.35.1: "group_interval cannot be zero", "duplicated label", "cannot have continue in root route", "missing closing )" and so on [M] | `alertmanager-route-tester/engine.ts:195-200,586-613` | High | S | yes | Add the checks to `validateTree`. Belongs to rank 10, which names only some of them |
| AM3 | A root route without a receiver | A warning and an empty receiver name | An error | amtool 0.35.1: "root route must specify a default receiver" [M] | `alertmanager-route-tester/engine.ts:586-613` | Medium | S | – | Make it an error. **Needs a decision:** an existing test (`engine.test.ts:352-362`) pins the warning |
| AM4 | `team=~"[[:alpha:]]+"`, `team=~"\Ax\z"` | No match, no warning; the alert goes to the default | Routed to a | amtool 0.35.1 [M] | `alertmanager-route-tester/engine.ts:181-188` | High | S | yes | Translate both forms, or refuse them as the relabel tester does |
| AM5 | Labels as `{team="x", sev="crit"}`, `team=x sev=crit` or `team=x, sev=crit` | Ignored, or read as one value `x, sev=crit`; default route | Two labels | `{…}` is how Prometheus prints them; `team=x sev=crit` is amtool 0.35.1's own form [M] | `alertmanager-route-tester/engine.ts:490-512` | Medium | S | yes | Read the `{…}` form as the relabel tester does. A bare `a=b c=d` line needs care: a value may contain spaces |
| AM6 | An `AlertmanagerConfig` object or Helm values (`alertmanager.config`) | Refused with a clear message | Find the route inside | [O] | `alertmanager-route-tester/engine.ts:524-553` | Low | M | – | Unwrap Helm values; the Operator object has its own matcher form |

## 6. Grafana dashboard validator

Page: `/grafana-dashboard-validator/`. **Inputs tried:** About 43 inputs, judged by Grafana's documentation and source, not by a running Grafana. Real life: a dashboard with math expressions, an export in the new resource format, an API response. Awkward: empty, spaces, byte order mark, curly quotes, trailing commas, a JSON list, YAML, one panel, 5,000,000 characters and one more.

**Works well:** The size limit is exact, trailing commas and API wrappers are handled and named, and SQL macros, built-in variables and mixed data sources give no false findings.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Small | Repair |
|---|---|---|---|---|---|---|---|---|---|
| GR1 | A math expression: target B with `expression: "$A * 2"` | Error: variable `$A` is not defined | No finding; `$A` is the query A of the same panel | [Grafana expressions](https://grafana.com/docs/grafana/latest/panels-visualizations/query-transform-data/expression-queries/): "referenced with the RefID prefixed with a dollar sign" [M] | `grafana-dashboard-validator/parse.ts:686-716`, `rules.ts:317-335` | High | S | yes | In a target of type `__expr__`, do not count the panel's own `refId`s as variables |
| GR2 | The new resource format with a classic dashboard in `spec` (`apiVersion: dashboard.grafana.app/v1`) | "may not be a dashboard at all", and a false error for each variable | Checked like the classic form | [JSON model](https://grafana.com/docs/grafana/latest/observability-as-code/schema-v2/): `spec` holds the classic model in V1 [M] | `grafana-dashboard-validator/parse.ts:495-506` | High | S | yes | Unwrap `spec` when it holds `panels`, with a note. V2 stays row 36 of December |
| GR3 | A dashboard with `schemaVersion: 42` | "newer than 41" | 42 is known | [Grafana source](https://github.com/grafana/grafana/blob/main/public/app/features/dashboard/state/DashboardMigrator.ts): `DASHBOARD_SCHEMA_VERSION = 42` [M] | `grafana-dashboard-validator/types.ts:27-30` | Medium | S | – | Raise it to 42 together with the tests and the FAQ in five languages, which quote 41. **Not "clear and small"** |
| GR4 | A text panel with `$HOME` or `${PATH}` in a shell example | Error: "the query runs with…" | No error; at most a note | [O] | `grafana-dashboard-validator/rules.ts:317-335` | Low | S | – | Use a softer finding for text panels |
| GR5 | A link with `${__all_variables}` | Variables it passes on are called unused | They count as used | [Data links](https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/configure-data-links): "add all of the current dashboard’s variables" [M] | `grafana-dashboard-validator/rules.ts:354-379` | Low | S | yes | If a link uses it, skip the unused-variable check |
| GR6 | One panel's JSON | Checked as a dashboard | Say that this is a panel | [O] | `grafana-dashboard-validator/parse.ts:504-507` | Low | S | – | Recognise `type` with `targets` or `gridPos` at the top |

## 7. Regex log tester

Page: `/regex-log-tester/`. **Inputs tried:** About 42 inputs. Real life: an nginx line with named groups, a Python pattern, a grok pattern. Awkward: empty, spaces, Windows line ends, a tab, a 40 kB log, curly quotes, Cyrillic, `/error/i` with slashes, `*.log`, 10,000 matches and more.

**Works well:** Named groups, flags and multi-line logs are right, and the limit of 10,000 matches is stated.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Small | Repair |
|---|---|---|---|---|---|---|---|---|---|
| RX1 | Syntax from Go, Python or PCRE: `\AERROR`, `timeout\Z`, `[[:digit:]]+`, `\h+`, `\Q.\E` | "0 matches", nothing else | The same result with a notice that names the JavaScript form | Chrome: these letters stand for themselves in JavaScript [M] | `regex-tester/engine.ts:186-198` | Medium | S | yes | Add them to the notices, next to the one for `\p{…}` |
| RX2 | `\d++`, `(?>…)`, `(?#…)`, `(?x)`, `*.log` | Only the browser's words: "Nothing to repeat" | Say what it is called and what to write | Chrome [M] | `regex-tester/engine.ts:186-198` | Low | S | – | Extend the hint list of row 6 |
| RX3 | The usual quoted-text pattern `"(?:[^"\\]\|\\.)*"` | Blocked as unsafe | Accepted | Node 24: 100,000 characters without a closing quote take 31 ms [M] | `regex-safety.ts` | Medium | M | – | Let alternatives that start with different characters pass the nested-repeat check |
| RX4 | `/error/i`, `%{IP:client}`, `“GET”`, `\bсбой\b` | "0 matches" | A hint: remove the slashes, grok is not a regex, curly quotes, `\b` knows only Latin letters | [O] | `regex-tester/engine.ts:186-198` | Low | S | – | Four more notices, shown only when there is no match |
| RX5 | `(a)\|(b)` on `b` | An unused group looks like an empty one | "not matched" | JavaScript gives `undefined` for one and `""` for the other [M] | `regex-tester/engine.ts:139-151` | Low | S | – | Keep the difference and show it |
| RX6 | Share link for a 40 kB log | A link of 53,532 characters | No link above about 2,000 characters, as in the jq and JSON tools | Measured on the live page [M] | `components/RegexLogTesterPlayground.astro` | Low | S | – | Use the same limit and message |

## 8. jq playground

Page: `/jq-playground/`. **Inputs tried:** 48 programs, each also given to jq 1.8.2. Real life: a pod list, grouping log lines, a command copied from a shell. Awkward: empty, spaces, byte order mark, curly quotes, YAML, a Python dictionary, very large numbers, Cyrillic, 20,001 characters, 2,000,001 bytes.

**Works well:** 44 of 48 programs give exactly jq's output. The other four are the two stated limits and the names of the environment and the input, where a browser cannot agree.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Small | Repair |
|---|---|---|---|---|---|---|---|---|---|
| JQ1 | A shell command as the program: `jq '.a' file.json` | "syntax error, unexpected INVALID_CHARACTER" | The same, with the hint to paste only what is between the quotes | jq 1.8.2 gives the same error [M] | `jq-playground/engine.ts:610-690` | Medium | S | yes | Add a hint when the program starts with `jq ` or a quote |
| JQ2 | Curly quotes, `.foo-bar`, YAML or a Python dictionary as input | jq's words only: "bar/0 is not defined" | Hints: straight quotes, `."foo-bar"`, "this is YAML" | jq 1.8.2 [M] | `jq-playground/engine.ts:610-690` | Low | S | – | Use the same hint line |

## 9. JSON ↔ YAML converter

Page: `/json-yaml-converter/`. **Inputs tried:** 43 inputs, and 80 strings read back with PyYAML 6.0.3. Real life: Kubernetes manifests, a Helm template, CloudFormation. Awkward: empty, spaces, Windows line ends, a tab, byte order mark, curly quotes, JSON Lines, a log line, duplicate keys, big numbers, Cyrillic.

**Works well:** `yes`, `no`, `1.10`, `0755` and dates are quoted correctly, and anchors, merge keys, several documents and CloudFormation tags survive.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Small | Repair |
|---|---|---|---|---|---|---|---|---|---|
| JY1 | A wrong word deep in the file: `True`, `NaN`, `“x”` on line 22 | `Unexpected "{" at line 1, column 1` | The real line and column, and "write `true`" | The word is on line 22. Chrome's message for this case has no position [M] | `json-yaml-converter/diagnose.ts:309-313` | High | S | yes | Find the place with a small scanner; the Grafana validator has one (`parse.ts:100`) |
| JY2 | A Helm, Jinja or Ansible template: `image: {{ .Values.image }}` | `{"[object Object]": null}` and "Nothing this converter can detect was lost" | An error: render the template first, or quote the value | The value is lost [M] | `json-yaml-converter/diagnose.ts:414`, `normalize.ts:186` | High | S | yes | Look for `{{` outside quotes before parsing, and refuse a mapping as a key |
| JY3 | `{"b":"1_000"}` | `b: 1_000`, which PyYAML reads as the number 1000 | `b: '1_000'` | PyYAML 6.0.3; also `1_0.5`, `0x_1F`, `1__0`, `1_` [M] | `json-yaml-converter/diagnose.ts:41`, `engine.ts:305` | Medium | S | yes | Quote text that is a number once the underscores are removed |
| JY4 | Duplicate JSON keys: `{"a":1,"a":2}` | `a: 2`, no message | The same, with a warning | In the other direction the tool refuses them. [RFC 8259 §4](https://www.rfc-editor.org/rfc/rfc8259#section-4): names should be unique [M] | `json-yaml-converter/engine.ts` | Medium | S | yes | Report it from the scanner of JY1 |
| JY5 | `{"__proto__":{"x":1},"a":1}` | The key is missing, no message | The key is kept | Count the keys [M] | `json-yaml-converter/normalize.ts:186` | Low | S | yes | Write the key with `Object.defineProperty` |
| JY6 | JSON Lines: `{"a":1}⏎{"b":2}` | "has to be converted as YAML", which fails too | Say that it is JSON Lines; offer one list, or `---` between documents | Tried in both directions [M] | `json-yaml-converter/diagnose.ts:384-390` | Medium | S | – | Recognise it when every line parses alone |

## 10. Timestamp converter

Page: `/timestamp-converter/`. **Inputs tried:** 57 inputs, judged by the format definitions and by arithmetic. Real life: a syslog line, an nginx line, a Python log line. Awkward: empty, spaces, a tab, Windows line ends, byte order mark, quotes, words with a number, 30 February, the largest date and one more, negative and fractional numbers.

**Works well:** Seconds, milliseconds, microseconds and nanoseconds are told apart correctly, and negative, fractional and limit values are right.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Small | Repair |
|---|---|---|---|---|---|---|---|---|---|
| TS1 | `Jul  1 09:00:00` (syslog), `error 12`, `hello 5` | The year 2001; for words with a number, a date in 2001 | An error: no year, or not a date | [RFC 3164 §4.1.2](https://www.rfc-editor.org/rfc/rfc3164#section-4.1.2): this format has no year [M] | `timestamp-converter/engine.ts:87` | High | S | yes | Accept only known shapes before calling `Date.parse`; require a four-digit year or a slashed date |
| TS2 | `Feb 30 2024`, `02/30/2024` | 1 March | An error, as for `2024-02-30` | The calendar; the tool refuses the ISO spelling [M] | `timestamp-converter/engine.ts:90-98` | Medium | S | yes | Compare the day with the month for every spelling |
| TS3 | `20240701`, `20240701090000` | 1970 and the year 2611, without a note | The same rows, with a note | [O]; both readings are possible | `timestamp-converter/engine.ts:60-84` | Medium | S | yes | Add a note when the digits form a date between 1990 and 2100 |
| TS4 | `01/Jul/2024:09:00:00 +0000` (nginx, Apache), `20240701T090000Z`, `2024-07-01 09:00:00,123` (Python) | "Could not read that" | Read | [nginx `$time_local`](https://nginx.org/en/docs/http/ngx_http_log_module.html), ISO 8601 basic form, [Python logging](https://docs.python.org/3/library/logging.html#logging.Formatter.formatTime) [M] | `timestamp-converter/engine.ts:87-88` | Medium | S | yes | Rewrite these three shapes to ISO before parsing |
| TS5 | A value in quotes, as in JSON: `"2024-07-01T09:00:00Z"` | "Could not read that" | Read | The same text without quotes works [M] | `timestamp-converter/engine.ts:45` | Low | S | yes | Remove one pair of outer quotes |
| TS6 | Share link for a time without a zone | Each reader sees a different moment (a note is shown) | The same moment | Follows from `Date.parse` [M] | `timestamp-converter/engine.ts:99-107` | Low | S | – | Put the sender's offset into the link |
| TS7 | `Tue, 01 Jul 2024 09:00:00 GMT` | Accepted | A note: 1 July 2024 was a Monday | The calendar [M] | `timestamp-converter/engine.ts:87` | Low | S | – | Compare the weekday when one is given |

## 11. Shared by all ten tools

**Inputs tried:** Save, reload and load on the live page, one value below and one above the limit.

**Works well:** A snapshot below the limit brings back exactly the same state in all ten tools.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Small | Repair |
|---|---|---|---|---|---|---|---|---|---|
| ALL1 | Save a snapshot of more than 24 KB | The button says "Saved", but nothing is stored | "Too large to save (limit 24 KB)" | Live page: 40 kB of log, 0 snapshots afterwards [M] | `tool-state/wire.ts:154-168`, `snapshots.ts:88` | High | S | yes | Show "Saved" only if `addSnapshot` returned a new store and the browser kept it |

## Share links, snapshots, Copy and examples

- **Share link:** the same state came back in all nine tools that have one, including jq's `-r` option. The Grafana validator has none, on purpose. See also RX6 and TS6.
- **Snapshot:** the same state came back in all ten tools, below the size limit (ALL1).
- **Copy:** the text can be used as it is in the converters, the LogQL ↔ PromQL helper, jq and the Alertmanager tester (the configuration only). It cannot in the relabel tester (RL9).
- **Examples [O]:** Loki needs two more: a rate per service, and a case-insensitive filter once LK6 is done. Regex has only three; add a Java or Python log line. The timestamp converter has no log format; add one with TS4. The other seven cover the common tasks.

## Larger work, with estimates [E]

| Work | Size | Comes from |
|---|---|---|
| Loki: pipelines (`json`, `logfmt`), ratios, `absent_over_time`, more aggregations | L | B5, LK10 |
| LogQL ↔ PromQL: real expressions, ratios and `topk`. LP1, LP8 and LP9 are the safe first step | L | B6 |
| Grafana: dashboards in format V2 | L | row 36 |
| Loki: functions in annotations | M | LK4 |
| PromQL explainer: new modifiers and experimental functions | M | PQ11 |
| Alertmanager: the Operator object and Helm values | M | AM6 |
| Regex: a guard that lets the quoted-text pattern through | M | RX3 |

## Test cases for the small findings

"Today" is what the engine returned on 1 January 2027, in UTC. ⏎ is a line break. Long texts are cut with …. Some expected error texts are described, not quoted: the wording belongs to the person who builds it.

| No. | Input | Today | Expected |
|---|---|---|---|
| LK1 | two rules `A`: `… > 0` with `severity: warning`, then `… > 100` with `severity: critical`; 1 matching line; `exp_alerts: []` | `pass: No alert fired, as expected (negative test).` | fail: 1 alert fired (`severity: warning`) |
| LK2 | `sum(count_over_time({}[5m])) > 0` | `pass: Fired 1 alert(s) with the expected labels and annotations.` | error that says Loki needs at least one matcher that cannot be empty; the same for `{app!="x"}` and `{app=~".*"}` |
| LK3 | rule label `svc: "{{ $labels.app }}"`, expected labels `app: api, svc: api` | `fail: An expected alert did not match any fired alert (labels/annotations differ).` | pass |
| LK5 | ``count_over_time({app="api"} \|= `error` [5m]) > 0`` | `` error: Unsupported log pipeline fragment "\|= `error`" in tests[0].alert_rule_test[0]. `` | pass |
| LK6 | `count_over_time({app="api"} \|~ "(?i)ERROR" [5m]) > 0` | `error: Invalid regular expression: "(?i)ERROR".` | pass |
| LK7 | `sum(count_over_time({app="api"}[5m])) by (app) > 0` | `error: Unsupported metric expression in tests[0].alert_rule_test[0]. Use count_over_time(<selector>[range]) or rate(...).` | pass |
| LK8 | `count_over_time({app=~"a[a-z]{2}"}[5m]) > 0` | `error: Invalid label matcher "app=~"a[a-z]{2" in tests[0].alert_rule_test[0].` | pass |
| LK9 | stream and expected label `port: 22` (a YAML number), selector `{port="22"}` | `fail: Expected 1 alert(s), but 0 fired.` | pass |
| LP1 | PromQL → LogQL: `rate(http_requests_total{job="api"}[5m]) > 0.5` | `count_over_time({__name__="http_requests_total", job="api"} [5m])` | `rate({__name__="http_requests_total", job="api"} [5m]) > 0.5` |
| LP1 | PromQL → LogQL: `up{job="api"} == 0` | `count_over_time({__name__="up", job="api"} [5m])` | error: a bare selector with a comparison has no LogQL form |
| LP3 | LogQL → PromQL: `sum(count_over_time({app="x"} \|= "timeout (" [5m]))` | `error: Unclosed “(” in the sum() aggregation.` | same result as without the `(` in the text |
| LP3 | LogQL → PromQL: `rate({path=~"/v[0-9]{2}/.*"}[5m])` | `error: Unterminated quoted value for label “path”.` | `rate({path=~"/v[0-9]{2}/.*"}[5m])` |
| LP4 | LogQL → PromQL: ``rate({app=`x`}[5m])`` | `error: Label “app” must have a double-quoted value.` | `rate({app="x"}[5m])` |
| LP4 | PromQL → LogQL: `rate(x{a='b'}[5m])` | `error: Label “a” must have a double-quoted value.` | `rate({__name__="x", a="b"} [5m])` |
| LP5 | LogQL → PromQL: `sum by (app) (⏎  rate({app="x"}[5m])⏎)` | `error: Please paste a single query on one line.` | `sum by(app)(rate({app="x"}[5m]))` |
| LP6 | PromQL → LogQL: `rate(x{a="b"}[5m:1m])` | `rate({__name__="x", a="b"} [5m:1m])` | error: LogQL has no subqueries |
| LP7 | LogQL → PromQL: `first_over_time({app="x"} \| unwrap y [5m])` | `min_over_time({app="x"}[5m])` | `first_over_time({app="x"}[5m])` |
| LP8 | LogQL → PromQL: `rate({app="x"}[5m]) > 0.5` | `error: Could not recognise a LogQL metric query. Expected something like rate({job="api"} \|= "error" [5m]) or count_over_time({app="x"}[1m]).` | `rate({app="x"}[5m]) > 0.5` |
| LP9 | PromQL → LogQL: `sum(a{x="1"}) / sum(b{x="1"})` | `sum(count_over_time({__name__="a", x="1"} [5m])) / sum(b{x="1"})` | error that says to convert each side on its own |
| LP11 | LogQL → PromQL: `rate({app="a\nb"}[5m])` (the two characters `\n`) | `rate({app="a⏎b"}[5m])` | `rate({app="a\nb"}[5m])`, the same two characters |
| PQ1 | `sum(rate(x{job=“api”}[5m]))` | `` Adds the series together, collapsing every series into a single result, over the per-second average rate of increase of the values of the `x` metric where job equals "" and api equals "" over the last 5 minutes. `` | error that names the curly quote |
| PQ1 | `x{job=="a"}` | `` The current value of the `x` metric where job equals "". `` | error; the same for `x{a=b}` and `x{a="1" b="2"}` |
| PQ2 | `rate(sum(x)[5m])` | `` Computes the per-second average rate of increase over the range — the standard way to turn a counter into a rate, applied to the sum, collapsing every series into a single result, of the current value of the `x` metric, evaluated … `` | error: ranges only allowed for vector selectors |
| PQ3 | `{job=~".*"}` | `The current value of the time series where job matches the regular expression ".*".` | error: at least one non-empty matcher is needed |
| PQ3 | `5 > 3` | `The scalar 5, then keeps only the samples that are greater than the scalar 3.` | error: comparisons between scalars must use `bool` |
| PQ3 | `x{a=~"("}` | `` The current value of the `x` metric where a matches the regular expression "(". `` | error: missing closing `)` in the regular expression |
| PQ4 | `x > Inf` | `` The current value of the `x` metric, then keeps only the samples that are greater than the current value of the `Inf` metric. `` | "… greater than the scalar Inf." |
| PQ5 | `{"http.requests"}` | `The current value of the time series.` | "The current value of the `http.requests` metric." |
| PQ6 | `-x ^ 2` | `` The negation of the current value of the `x` metric, then raises that to the power of the scalar 2. `` | the negation of (x to the power of 2) |
| PQ8 | `expr: up == 0` | `` The current value of the `expr:up` metric, then keeps only the samples that are equal to the scalar 0. `` | error that says to remove `expr:` |
| PQ9 | `rate(x[90])` | `` Computes the per-second average rate of increase over the range — the standard way to turn a counter into a rate, applied to the values of the `x` metric over the last 90. `` | "… over the last 90 seconds." |
| PQ10 | `rate(x[5m:])` | `` Computes the per-second average rate of increase over the range — the standard way to turn a counter into a rate, applied to the values of the `x` metric over the last 5 minutes. `` | text that says it is a subquery at the default step |
| RL1 | `- {source_label: [app], target_label: z}` with `app="x"` | `app="x"` | error: Rule 1: unknown field `source_label` |
| RL2 | `- {source_labels: [app], regex: '\Aapi\z', action: keep}` with `app="api"` | `dropped by rule 1` | kept: `app="api"` |
| RL2 | `- {source_labels: [app], regex: '\Qa.b\E', action: keep}` with `app="a.b"` | `dropped by rule 1` | kept: `app="a.b"` |
| RL3 | `- {source_labels: [app], regex: env, action: labeldrop}` with `env="p"` | `app="x"` | error: labeldrop takes only `regex` |
| RL5 | hashmod, `modulus: 18446744073709551615`, `__address__="10.0.0.5:8080"` | `__address__="10.0.0.5:8080" s="5580068225356075000"` | `s="5580068225356075007"` |
| RL6 | `- {source_labels: [__name__], target_label: z}` with `http_requests_total{app="x",code="200"} 12` | `code="200" (warning: Ignored unrecognised label assignment: "http_requests_total{app="x"".…)` | `__name__="http_requests_total" app="x" code="200" z="http_requests_total"` |
| AM1 | matcher `"my.label"="x"`, label `my.label=x` | `error: Alertmanager would refuse to load this config: root → route #1: Could not parse matcher ""my.label"="x"".` | route to a; the same for `сервис="x"` |
| AM2 | `group_interval: 0s` | `route to a` | error: group_interval cannot be zero; the same for repeat_interval |
| AM2 | `group_by: ['...', x]` | `route to a` | error: `...` cannot stand with other labels |
| AM2 | `continue: true` on the root route | `route to a` | error: cannot have continue in root route |
| AM2 | matcher `t=~"x("` | `route to def + 1 warning(s)` | error: missing closing `)` |
| AM4 | matcher `t=~"[[:alpha:]]+"`, label `t=x` | `route to def` | route to a |
| AM5 | labels `{team="x", sev="crit"}`, route on both | `route to def + 2 warning(s)` | route to a, no warning |
| GR1 | target `B` of type `__expr__` with `expression: "$A * 2"`, and a target `A` | `undefined-variable` | no findings; `$C` with no target `C` stays an error |
| GR2 | `{"apiVersion":"dashboard.grafana.app/v1","kind":"Dashboard","metadata":{"name":"u"},"spec":{a clean dashboard with a used variable}}` | `undefined-variable, no-uid, empty-title, schema-version-unknown` | no findings, and a note that `spec` was unwrapped |
| RX1 | pattern `\AERROR`, text `ERROR x` | `0 match(es), notice: none` | 0 matches, with a notice: `\A` is not JavaScript, write `^` |
| RX1 | pattern `[[:digit:]]+`, text `123` | `0 match(es), notice: none` | 0 matches, with a notice: write `[0-9]` or `\d` |
| JQ1 | program `jq '.a' file.json` | `error: syntax error, unexpected INVALID_CHARACTER, expecting end of file` | the same error, plus: paste only the part between the quotes |
| JY1 | `{⏎  "name": "api",⏎  "port": 8080,⏎  "debug": True⏎}` | `failed; messages: error 1:1 json-parse-error` | error at 4:12 that names `True` |
| JY2 | YAML → JSON: `image: {{ .Values.image }}` | `"{\n  \"image\": {\n    \"[object Object]\": null\n  }\n}"; messages: none` | error `{{ … }} is a template placeholder; render the template first or quote it` |
| JY3 | JSON → YAML: `{"a":"1_000"}` | `"a: 1_000\n"; messages: none` | `"a: '1_000'\n"`, and the existing note on quoted values |
| JY5 | JSON → YAML: `{"__proto__":{"x":1},"a":1}` | `"a: 1\n"; messages: none` | output also has `__proto__:` with `x: 1` |
| TS1 | `Jul  1 09:00:00` | `2001-07-01T09:00:00.000Z (date string), notes: 1` | error: the date has no year |
| TS1 | `hello 5` | `2001-05-01T00:00:00.000Z (date string), notes: 0` | error: not a date |
| TS2 | `Feb 30 2024` | `2024-03-01T00:00:00.000Z (date string), notes: 0` | error: February 2024 has 29 days; the same for `02/30/2024` |
| TS3 | `20240701` | `1970-08-23T06:25:01.000Z (epoch seconds), notes: 0` | the same rows, plus a note: this also reads as the date 2024-07-01 |
| TS4 | `01/Jul/2024:09:00:00 +0000` | `error: Could not read that as a Unix timestamp or a date string. Ac…` | 2024-07-01T09:00:00.000Z |
| TS4 | `20240701T090000Z` | `error: Could not read that as a Unix timestamp or a date string. Ac…` | 2024-07-01T09:00:00.000Z |
| TS5 | `"2024-07-01T09:00:00Z"`, with the quotes | `error: Could not read that as a Unix timestamp or a date string. Ac…` | 2024-07-01T09:00:00.000Z |
| GR5 | a clean dashboard with a custom variable `svc`, used only through a data link `/d/b?${__all_variables}` | `unused-variable` | no findings |
| JY4 | JSON → YAML: `{"a":1,"a":2}` | `"a: 2\n"; messages: none` | `"a: 2\n"` and a warning that names the key `a` |
| ALL1 | click Save with a value of 24,577 characters (`wireSnapshotUI` with stand-in elements, or a small function taken out of it) | `button text "Saved", 0 snapshots` | button text says it is too large; 24,576 characters still give "Saved" |

For LK1 and LK2 the rule range is `[5m]`, the log line is at 1 minute and `eval_time` is 5 minutes. For the other Loki cases the stream is `{app: api}`, the line is `1m error one` and the expected alert has the labels of the stream. Every Alertmanager case uses a root route to `def` and one child route to `a`. The Grafana cases use a dashboard with `uid`, `title` and `schemaVersion: 41` and one time series panel.

## What I did not check

- Grafana itself: the findings rest on its documentation and source.
- Loki's own ruler: I ran the queries in Loki and the rule behaviour in promtool.
- Firefox and Safari. JY1 may look different there, because each browser words JSON errors in its own way.
- Phone layout and keyboard, which are Devika Menon's part.
