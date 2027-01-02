# Build, first wave: rules and alerts (package 1)

- All 19 repairs are built, each with a test that failed on the old code.
- Tests of the five folders: 408 of 408 pass [M]. On the old code 111 of them failed, all new ones [M].
- Type check of the whole project: 0 errors [M]. `git diff --check`: clean [M].
- Two old tests changed, the two the spec names (LP2 and AM3).
- Size: both limited tools stay under the new limit of 1,500 bytes. Current figures are in "Wave 2".
- The first example of every tool gives the same result. On the PromQL explainer its names now show as code instead of raw backticks.
- The three checks that were softer than the real programs are strict since wave 2.
- Sentences that are no longer true: 1 FAQ answer and 1 page (LP2), 1 FAQ answer and 1 blog sentence (B8), each in five languages.
- Not done: no full build and no browser test, as the task says.

[M] measured, [E] estimate, [O] opinion.

## The 19 repairs

"Before" is the first failing test on commit `3dfb4af`. "After" counts all tests whose name starts with the number. Test files: `engine.test.ts` in the folder of the tool.

| No. | Test | Before | After |
|---|---|---|---|
| LK1 | "a firing warning is not hidden by a quiet critical rule of the same name" | expected 'pass' to be 'fail' | 3 of 3 pass |
| LK2 | "{} needs a matcher that cannot be empty" | expected true to be false (rule was accepted) | 9 of 9 |
| LK3 | "{{ $labels.app }} in a rule label is filled in" | "An expected alert did not match any fired alert" | 3 of 3 |
| LP1 | "rate(http_requests_total{job="api"}[5m]) > 0.5" | output was `count_over_time(…)`, not `rate(…) > 0.5` | 14 of 14 |
| LP9 | "LP9 (promql-to-logql): sum(a{x="1"}) / sum(b{x="1"})" | no error was given | 1 of 1 |
| Dec B6 | "B6 (logql-to-promql): sum(rate({app="a"} \|= "error" [5m])) / sum(rate({app="a"}[5m]))" | no error was given | 21 of 21 |
| LP2 | "count_over_time({app="x"}[5m])" | output was `count_over_time(…)`, not `increase(…)` | 7 of 7 |
| PQ1 | "names the curly quote and its place" | no error was given | 16 of 16 |
| PQ2 | "rate(sum(x)[5m]) is refused, with the advice to put rate inside sum" | no error was given | 4 of 4 |
| PQ5 | "{"http.requests"} names the metric" | "The current value of the time series." | 3 of 3 |
| PQ6 | "-x ^ 2 is the negation of the power" | "The negation of the current value of …" | 2 of 2 |
| PQ8 | "expr: up == 0" | no error was given | 5 of 5 |
| RL1 | "source_label names the field and the nearest known one" | expected true to be false (rule was accepted) | 4 of 4 |
| RL2 | "\Aapi\z against api" | expected false to be true (no match) | 19 of 19 |
| Dec B8 | "B8-a: an undefined receiver on a child route" | the alert went to `ghost` | 13 of 13 |
| AM1 | ""my.label"="x"" | "Could not parse matcher" | 9 of 9 |
| AM2 | "{"route":{"receiver":"def","routes":[{"receiver":"a","group_interval":"0s"}]}}" | the file was accepted | 12 of 12 |
| AM3 | "AM3-a: route: {routes: [{match: {team: a}, receiver: x}]}" | the file was accepted | 4 of 4 |
| AM4 | "t=~"[[:alpha:]]+" with t=x" | the alert went to `def`, not `a` | 12 of 12 |

P21, the raw backticks of spec 4.3, for `promql-explainer/render.ts`: "names in the prose and in the list become <code>" in `render.test.ts`. Before: output contained a backtick. After: 2 of 2.

Some tests passed before as well: they hold what must not change, or check that a long input is answered quickly.

## Old tests that changed

| No. | Test | Change | Reason |
|---|---|---|---|
| LP2 | `logql-promql/engine.test.ts`, "keeps [1h] offset 1d going LogQL -> PromQL" | `count_over_time` → `increase` | The old output counts scrapes, not log lines |
| AM3 | `alertmanager-route-tester/engine.test.ts`, "warns when a resolved path has no receiver anywhere up the chain" → "refuses a root route without a receiver" | A warning becomes an error | Alertmanager does not start with such a file |

## Sentences that are no longer true

I changed none of them.

| Place | What is wrong | Because of |
|---|---|---|
| `src/data/tool-faqs/en.ts:104`; `de`, `es`, `fr`, `pt-br` `:98` | `*_over_time` is listed as carried over directly. New text: spec 4.9, **but take `topk` out of it**, see below | LP2 |
| `src/pages/logql-promql-helper.astro:206-210` and `:252`; the four translations `:211` and `:255` | The same. Spec 4.9 has the English change | LP2 |
| `src/data/tool-faqs/en.ts:307`; `de`, `es`, `fr`, `pt-br` `:301` | "only its route block is read". The receivers and time intervals are now checked too. **Not in the spec** | Dec B8 |
| `src/content/blog/en/debug-alertmanager-routing.md:259`; the four translations `:261` | "of which only the `route` block is read". **Not in the spec** | Dec B8 |

Proposed English for the last two [O]: "a full alertmanager.yml: the tester walks its route block and checks that the receivers and time intervals it names exist".

**Worth a look, not clearly false:**

- `src/data/tool-faqs/en.ts:103` and the translations `:97`: `count_over_time()` "translates well". It does, but under another name.
- `src/pages/alertmanager-route-tester.astro:68` and the translations `:67`: a full file "uses its route: block". True, but incomplete.
- **`topk`**, in `en.ts:104` and in its new text in the spec. The helper has never converted `topk(5, …)` from LogQL [M]. From PromQL it gave a wrong result that lost the 5; now it gives an error [M].

## Not as the spec says

1. **Size limits**, see the next section.
2. **P21:** the spec names the shared helper `inlineCode()`. It leaves quotation marks as they are, and an old test of the explainer wants them escaped. So `render.ts` has its own small function: first escape, then make the code marks.
3. **LK2:** a selector with only `!~`, such as `{app!~"web"}`, is still evaluated. Loki refuses it too, by its source code [O]. Two old tests use it.
4. **AM2:** a bare `repeat_interval: 0` still loads. `0s` and `0h0m` are errors. An old test uses the bare `0`.
5. **AM2:** a regex with an unclosed `[` still loads, with a warning. An old test wants that. A missing or extra `)` is an error.

**Points 1 and 3 to 5 are settled in wave 2**, see the last section.

## Size

Each engine bundled and minified with esbuild, then `gzipSync` level 9, YAML library left out [M]. The "before" figures of the two limited engines are the ones in spec section 8. The real build can differ a little, because it shares files between pages.

| Engine | Before | After | Growth | Limit |
|---|---|---|---|---|
| LogQL helper | 4,238 | 5,617 | + 1,379 | **700, exceeded** |
| Alertmanager tester | 3,895 | 5,244 | + 1,349 | **600, exceeded** |
| PromQL explainer | 8,712 | 9,314 | + 602 | none of its own |
| Relabel tester | 5,730 | 6,468 | + 738 | none of its own |
| AlertLint | 5,214 | 5,411 | + 197 | none of its own |

The explainer's `render.ts` grows by 32 bytes; the other four do not change.

The spec's prototype held only LP2 with B6, and only B8 with AM3. Reading the line around a query (LP1) and the matcher, regex and root checks (AM1, AM2, AM4) are the rest. I found nothing to remove without losing a repair or a message text. I suggest raising the limits to 1,500 bytes each [O].

## What else changed for a visitor

- **LP8 works now**, and the bracket half of LP3: a LogQL query with a number around it, and a bracket in quoted text. Both use the same splitting as LP1.
- PromQL → LogQL: `topk(5, …)` and one aggregation inside another are an error now. Before, they became a wrong `count_over_time`.
- A bare selector with a comparison, such as `up{job="api"} == 0`, is an error that says to add a range function.
- `… > 5m` gets the "two queries" text, because `5m` is no number. That follows the rule in the spec, but the text does not fit well.
- The second converter example, `sum by(level)`, gives `increase` now, as planned. All other examples give the same result.

## Found, not repaired

- AlertLint: annotations can use the labels of the rule. Prometheus gives them only the labels of the series.
- AlertLint: of two recording rules with the same name only the last one counts.

## Files

- `src/lib/alertlint/`: `engine.ts`, `engine.test.ts`
- `src/lib/logql-promql/`: `engine.ts`, `engine.test.ts`
- `src/lib/promql-explainer/`: `engine.ts`, `render.ts` and the tests of both
- `src/lib/prometheus-relabel-tester/`: `engine.ts`, `engine.test.ts`, new `re2-syntax.ts`
- `src/lib/alertmanager-route-tester/`: `engine.ts`, `types.ts` (comments only), `engine.test.ts`. It imports the new `re2-syntax.ts`

Exported functions keep their names, arguments and return types.

## Check it again

In PowerShell:

```powershell
Set-Location D:/my-projects/opscanopy.com
npx vitest run src/lib/alertlint src/lib/logql-promql src/lib/promql-explainer src/lib/prometheus-relabel-tester src/lib/alertmanager-route-tester
```

---

## Wave 2

- All five points are done. Nothing is committed.
- Tests of my five folders: 426 of 426 pass [M]. Before the repairs the 10 new tests for points 2 and 5 failed [M].
- The Loki page no longer loads its engine beside the worker: about 19.7 KB gzip less [M].
- In the four tools nothing but "Copy link" makes a link. Old links open as before.
- **For someone else:** the browser tests J3 and J8 still expect the old address, see "Open".

### 1. Loki page: the engine is loaded once

The share functions are in the new `src/lib/alertlint/share.ts`. The page loads the engine itself only when a browser cannot start the worker.

| | Before | After |
|---|---|---|
| Who asks for `engine.ts` (dev server, 1280 and 360 px) [M] | the page and the worker | only the worker |
| Engine on the page, gzip | 4,593 + YAML library 14,053 + regex check 1,082 = **19,728 bytes** [M] | 0 |
| Share functions, with the Base64 code they use | part of the engine | 454 bytes [M] |

"Before" is from the build of 1 January, 16:34, in `dist/_astro/`. "After" is bundled with esbuild, because this task allows no build. 275 of the 454 bytes are a file that the page loads today as well.

- **Same links:** the old and the new functions gave identical results for 6 texts (umlauts, emoji, 50,000 characters) in both directions, and for 6 broken or unusual links [M].
- `share.test.ts` holds one existing link as a fixed text.
- With the worker blocked, the page still gives a result [M].

### 2. As strict as the real programs

| No. | Input | Where the program refuses it |
|---|---|---|
| LK2 | `{app!~"web"}` | Loki 3.7.11: [`validateMatchers`](https://github.com/grafana/loki/blob/v3.7.11/pkg/logql/syntax/parser.go#L147-L154) leaves out every matcher that [matches an empty value](https://github.com/grafana/loki/blob/v3.7.11/pkg/util/matchers.go#L7-L27) and refuses a selector with none left. The ruler [reads each rule this way](https://github.com/grafana/loki/blob/v3.7.11/pkg/ruler/compat.go#L259) |
| AM2 | `repeat_interval: 0`, `group_interval: 0` | Alertmanager 0.35.1: [`config.go`](https://github.com/prometheus/alertmanager/blob/v0.35.1/config/config.go#L950-L955), "repeat_interval cannot be zero". A bare `0` [is read as a duration of zero](https://github.com/prometheus/common/blob/v0.72.1/model/time.go#L227-L231) |
| AM2 | a regex with an unclosed `[` | Alertmanager 0.35.1 compiles each regex while it loads: [`match_re`](https://github.com/prometheus/alertmanager/blob/v0.35.1/config/common/matchers.go#L55-L63), [`matchers`](https://github.com/prometheus/alertmanager/blob/v0.35.1/pkg/labels/matcher.go#L68-L72). Go refuses a missing `]` |

I read the sources; I did not run Loki or Alertmanager. `{app!~""}` does not match an empty value, so it is still accepted, and so is `group_wait: 0`.

| New tests | Before | After |
|---|---|---|
| "LK2: {app!~"web"} needs a matcher …", "LK2: {app!~"web", x!="y"} …" | expected true to be false (accepted) | pass |
| "AM2: the unclosed [ in … is a load error", 4 cases | the alert went to `def` | pass |
| "AM2: a bare 0 is refused for group_interval / repeat_interval, as 0s is" | the alert went to `def` | pass |

**Old tests that changed**

| Test | Change | Reason |
|---|---|---|
| `alertlint/engine.test.ts`, "does not let app!~"web" exclude the stream app="webserver"" | `{app!~"web"}` → `{app=~".+", app!~"web"}` | Loki refuses the old selector. What is tested stays the same |
| The same file, "app!~"web" still excludes an exactly-matching stream" | The same | The same |
| `alertmanager-route-tester/engine.test.ts`, "an invalid regex in match_re cannot match (no throw)" → "… is a load error (no throw)" | Expects an error that names the missing `]` | Alertmanager does not load the file |
| The same file, "a regex JS cannot compile at all warns …" | `([unclosed` → `(?P<site>anything)` | The warning is for a regex that Alertmanager accepts and the browser cannot read |
| The same file, "valid durations, time-interval keys and RE2 octal escapes still load" | `repeat_interval: 0` → `4h`, and `group_wait: 0` on the child | Only `group_wait` may be zero |

### 3. Address bar

By keyboard, at 1280 and 360 px, in all four tools [M]. Statistics addresses were blocked. 0 script errors.

| Step | Before | After |
|---|---|---|
| Open the page | empty | empty |
| Type | empty; regex tester: the text | empty |
| Ctrl+Enter | the text | empty |
| Choose an example | the text | empty |
| Press "Copy link" | the text was already there | empty |
| Open the copied link | same text | same text |
| Open an old link | opens | opens |
| Old link, Run without a change | link stays | link stays |
| Old link, then type | old or new text in the address | empty at once |

- In the regex tester a change of the pattern or of a flag removes the old link too.
- An ordinary anchor such as `#why-it-exists` stays; checked in the regex and the Alertmanager tester.
- Some runs were cut off when a teammate's save reloaded the page, or when a tab ran out of memory. I repeated each of them until every step had a result.

### 4. Phone L2

Link with the receiver `platform-team-production-database-pager-oncall` [M]:

| Width | Before | After |
|---|---|---|
| 320 px | one line, 193 px cut off | two lines, all visible |
| 360 px | one line, 153 px cut off | two lines, all visible |
| 1280 px | one line | one line |

No sideways scrolling. For "before" I put the removed class back in the browser.

### 5. `… > 5m` in the LogQL helper

It now uses the text that exists: "Could not read “> 5m” behind the query. Only a comparison or a calculation with a number can stand there." Cost: **16 bytes** [M]. Tests: "B6 (…): a duration is not a second query", 2 cases. Before: the text about two queries. After: pass.

### Sizes

Engines without the YAML library, same method as in "Size" above [M].

| Engine | Commit `3dfb4af` | Wave 1 | Now | Growth | Limit |
|---|---|---|---|---|---|
| LogQL helper | 4,238 | 5,617 | 5,633 | + 1,395 | 1,500 |
| Alertmanager tester | 3,895 | 5,244 | 5,242 | + 1,347 | 1,500 |
| AlertLint | 5,214 | 5,411 | 5,064 | − 150 | none |

The PromQL explainer and the relabel tester did not change.

### Sentences that are no longer true

I searched the pages, FAQs, posts and guides for the address bar, share links and the inputs of point 2. Wave 2 adds no new false sentence. The list of wave 1 above still counts.

### Open

- **Browser tests J3 and J8** (`tests/e2e/`) wait for the text in the address after an example. By reading them, they will fail for these four tools, and for every other tool under the new rule. The expectation in `j3-chips-hash-reload.spec.ts` and `j8-locale-boot.spec.ts` has to change. Not my files, and I did not run them.
- **The regex tester has the same double load**, but small: its engine with the regex check is 2,241 bytes gzip on the page beside the worker [M]. The share functions are in `src/lib/regex-tester/engine.ts`, which is not my folder.
- Not run, as the task says: all tests of the project, type check, build. So the "after" of point 1 is still to be confirmed on the finished build.

### Files of wave 2

- New: `src/lib/alertlint/share.ts`, `src/lib/alertlint/share.test.ts`
- `src/lib/alertlint/`: `engine.ts`, `engine.test.ts`
- `src/lib/alertmanager-route-tester/`: `engine.ts`, `engine.test.ts`
- `src/lib/logql-promql/`: `engine.ts`, `engine.test.ts`
- `src/lib/prometheus-relabel-tester/re2-syntax.ts`: `unbalancedParen` is now `unbalancedBracket`
- `src/components/`: the four playgrounds
