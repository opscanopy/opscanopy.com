# Four tools on paper

**Nothing of this is built.** No code of it is in the repository.

Zanele Dlamini (Growth Opportunity Scout), 2027-01-01. Branch `growth/2027-01`. Ranks are the fixed numbers in [opportunities.md](opportunities.md).

## Summary

- **Order of the proposals:** 1. grok debugger, 2. one schedule on five schedulers, 3. steps in the jq playground, 4. Prometheus alert rule tests.
- **The renewal check,** first of the five proposals, is built in this goal. Its plan is in [docs/plans/growth-2027-01/](../plans/growth-2027-01/).
- **My advice has changed since the founder read the list.** A second search found good free rivals for the first three. I had missed them.
- **Grok:** build only if the founder wants it for completeness. Logit.io was right on all eight of my cases.
- **Five schedulers:** do not build the page. Repair and extend our cron tester instead, about 7 hours.
- **jq steps:** a fair gift to people who already use our playground, 12 hours, no new download. Few new visitors.
- **Prometheus tests:** the only open field. My trial matches the real program on 13 of 13 files. It costs 48 hours and 5.5 MB.
- **If only one is built:** Prometheus tests. If the download is too large for the founder, jq steps.

## How to read this

- **[M]** measured or read at the source, **[E]** estimate, **[O]** opinion. Everything is from **2027-01-01** unless another date is given.
- **Demand** is the number of Google's search suggestions, read with the method of [keywords.md](../research/2027-01/keywords.md), and lifetime views on Stack Overflow. Nobody here has search volumes.
- **Sizes** are gzip at the highest level, unless Brotli is named. Our site sends Brotli today. [M]
- **Visits** are the low, middle and high estimates of opportunities.md for the third month after release.

| | Rank | Visits a month [E] | Hours [E] | New download | Rival that does the same |
|---|---|---|---|---|---|
| Grok debugger | 15 | 0.1 / 0.6 / 3.0 | 20 | 36 KB [M] | Yes, Logit.io and others |
| Five schedulers | 21 | 0.06 / 0.3 / 1.5 | 24 | Under 15 KB [E] | Yes, crontabsheet and Devsly |
| jq steps | 22 | 0.03 / 0.1 / 0.7 | 12 | None | Yes, geekychris |
| Prometheus tests | 36 | 0.6 / 3.0 / 15 | 48 | 5.5 MB, 3.8 MB in Brotli [M] | **None found** |

**Costs that are the same for every new page:** one English page means four translated pages, so five more pages to build. Texts are the page in five languages and its questions and answers in `src/data/tool-faqs/`. Checks are the type check, unit tests, audit gate, footer, sitemap dates and search guard. `connect-src 'self'` in `public/_headers` stays as it is, and no tool here needs more.

---

## 1. Grok debugger

### Demand

| Phrase people type | Suggestions [M] |
|---|---|
| [grok debugger](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=grok%20debugger) | 10: "online", "elastic", "kibana", "github", "multiline" and more |
| [grok pattern](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=grok%20pattern) | 10: "tester", "validator", "generator", "examples", "list" and more |
| [logstash grok pattern](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=logstash%20grok%20pattern) | 10: "custom", "multiple", "syslog", "cisco" and more |
| [grok pattern tester](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=grok%20pattern%20tester) | 6, of which 3 on the subject |

Stack Overflow: [94,076 views](https://stackoverflow.com/q/25156517), [71,101](https://stackoverflow.com/q/20849583), [58,852](https://stackoverflow.com/q/24307965), [51,425](https://stackoverflow.com/q/26474873), [50,851](https://stackoverflow.com/q/23523790). [M] xAI's model is also called Grok, so some searches for the bare word mean something else.

### Who has the problem

Someone who reads logs with Logstash or an Elasticsearch ingest pipeline. A new log line gets the tag `_grokparsefailure`, and nothing says where the pattern stopped. They have one line, one pattern and no wish to restart Logstash for each try.

### What exists, tried on 2027-01-01 [M]

I typed the same inputs into two rivals. The right answers come from `jls-grok`, the library inside Logstash.

| Input | Right answer | [Logit.io](https://logit.io/tools/grok-debugger) | [BitSentry](https://bitsentry.ai/tools/grok-pattern-tester) |
|---|---|---|---|
| `(?<queue>[a-z]+) from %{IP:client} took %{NUMBER:sec:float}s` on `mailq from 2001:db8::1 took 0.25s` | mailq, 2001:db8::1, 0.25 | Right | Right |
| `(?>a+)ab` on `aaab` | No match | Right, and it says that 3 of 4 characters matched | Refuses it: "Invalid group" |
| `%{WORD:w} %{WORD:w}` on `one two` | `w` is a list of both | Right | Wrong: fields `w` and `w_1` |
| `%{SYSLOGLINE}` on a login failure from sshd | Five fields | Right | "Unknown grok pattern" |
| `%{NOSUCH:x}` | An error with the name | Right, with the position | Right |
| `(?<x>[[:alnum:]]+)` on `--abc9--` | abc9 | Right | Wrong: no match |
| `(?<x>\h+)` on `zz1f--` | 1f | Right | Wrong: no match |

Logit.io also answered a slow pattern at once. During the test it sent no POST request at all. It is free, needs no account, offers both pattern sets and takes custom patterns. [DevToolLab](https://devtoollab.com/tools/grok-pattern-tester) drops a named group and cuts an IPv6 address (Freya). The [Grok Constructor](https://grokconstructor.appspot.com/), which Elastic's manual names, sends the line to its server. Six more exist, such as [1stop.tools](https://1stop.tools/tools/grok-pattern-tester) and [grokdebugger.com](https://grokdebugger.com/); I did not try them.

**What ours would do better:** five languages, no advertising for a product, and two things I did not see elsewhere: a note when Logstash drops an empty field, and the difference between Logstash and Elasticsearch. That is little. [O]

### How it works in the browser

| Block | Licence | Version | Size [M] | Use |
|---|---|---|---|---|
| [logstash-patterns-core](https://github.com/logstash-plugins/logstash-patterns-core) | Apache-2.0 | commit 74a4098, 2026-07-29 | 362 patterns: new names 16.5 KB, old names 12.7 KB | The patterns as text |
| [oniguruma-to-es](https://github.com/slevithan/oniguruma-to-es) | MIT | 4.3.6 | 19.9 KB, 18.1 KB in Brotli | Translates Ruby's regular expressions into JavaScript's |
| [vscode-oniguruma](https://github.com/microsoft/vscode-oniguruma), the alternative | MIT | 2.0.1 | 7.9 KB and 161 KB | The real engine as WebAssembly |

- **Loaded on first use:** translator and one pattern set, about 36 KB together. The second set loads when it is chosen.
- **Our code:** `src/lib/regex-tester/` (shape of the result), `src/lib/regex-safety.ts` (limits), `src/lib/jq-playground/runner.ts` and `worker.ts` (a worker that is stopped after a time limit), `src/components/RegexLogTesterPlayground.astro` and `src/components/playground/`.
- **The trial:** I expanded all 362 patterns with the new names. Without help, JavaScript accepts 138. With renamed groups it accepts 268. With the translator it accepts **362 of 362**. [M]
- **Do not use** grok-js: its last version is from 2020.

**What JavaScript's regular expressions cannot run** [M]

| Construct | Where it occurs | What happens without the translator |
|---|---|---|
| Atomic group `(?>…)` | `BASE10NUM`, `QUOTEDSTRING`, `WINPATH`, `YEAR`, and so every pattern built on them, such as `NUMBER`, `TIMESTAMP_ISO8601` and `COMBINEDAPACHELOG`. Together with `RAILS3HEAD` 94 of 362 | Error "Invalid group" |
| `\h` for a hex digit | `RUUID` | **No error, never matches** |
| `[[:alnum:]]` | `UNIXPATH` | **No error, wrong characters** |
| `(?m)` in Ruby's sense | `RAILS3HEAD` | Error "Invalid group" |
| `a++` | No official pattern, but users write it | Error "Nothing to repeat" |
| Field names such as `[source][ip]` | 188 patterns with the new names | Error "Invalid capture group name" |
| The same name twice | 4 patterns | Error "Duplicate capture group name" |

One trap: in Ruby's grok a dot also matches a line break. The translator needs the flag `m` for that; then all 22 cases below are right.

### The first version

- **Inputs:** one pattern; up to 200 log lines; optional own patterns, one `NAME regex` on each line; the choice between new field names (ECS) and old ones.
- **Output:** for each line matched or not, and the fields with value and type. A second view shows the fields as JSON.
- **First example:** `%{TIMESTAMP_ISO8601:time} %{LOGLEVEL:level} \[%{DATA:thread}\] sent %{NUMBER:bytes:int} bytes` with `2027-01-01T10:15:30Z INFO [main] sent 512 bytes`.
- **Errors:** an unknown pattern with its name and position; a broken own pattern with its line; a type other than `int` or `float`; "stopped after 3 seconds"; for a line that does not match, how far the pattern came.
- **Left out on purpose:** several patterns tried in turn, a pattern generator, whole Logstash files, Elasticsearch's own types.
- **It must say that it cannot know:** which pattern version your Logstash carries, your own pattern files, and the setting `ecs_compatibility`. Elasticsearch [has other defaults and more types](https://www.elastic.co/docs/reference/enrich-processor/grok-processor) than [Logstash](https://www.elastic.co/docs/reference/logstash/plugins/plugins-filters-grok).

### Reference cases

**Source for all 22:** [jls-grok 0.11.5](https://github.com/jordansissel/ruby-grok) on Ruby 3.4.13 with the patterns above, run by me on 2027-01-01. [M] Logstash's filter depends on this library, but runs it on JRuby. **Repeat the list once in a real Logstash before release.**

| # | Pattern | Line | Result |
|---|---|---|---|
| 1 | `%{TIMESTAMP_ISO8601:time} %{LOGLEVEL:level} \[%{DATA:thread}\] sent %{NUMBER:bytes:int} bytes` | `2027-01-01T10:15:30Z INFO [main] sent 512 bytes` | time as written, level INFO, thread main, bytes 512 as a number |
| 2 | `(?<queue>[a-z]+) from %{IP:client} took %{NUMBER:sec:float}s` | `mailq from 2001:db8::1 took 0.25s` | mailq, 2001:db8::1, 0.25 as a number |
| 3 | `%{COMBINEDAPACHELOG}` | `127.0.0.1 - frank [10/Oct/2000:13:55:36 -0700] "GET /apache_pb.gif HTTP/1.0" 200 2326 "http://www.example.com/start.html" "Mozilla/4.08 [en] (Win98; I ;Nav)"` | `[source][address]` 127.0.0.1, `[user][name]` frank, `[url][original]` /apache_pb.gif, status 200, and `[apache][access][user][identity]` empty |
| 4 | `%{SYSLOGLINE}` | `Jan  1 10:15:30 web1 sshd[4242]: Failed password for root from 10.0.0.5 port 22 ssh2` | host web1, process sshd, pid 4242, timestamp, message |
| 5 | `%{WORD:w} %{WORD:w}` | `one two` | `w` is a list: one, two |
| 6 | `%{NUMBER:n}` | `abc 123 def` | 123: a pattern may match anywhere |
| 7 | `^%{NUMBER:n}$` | `abc 123 def` | No match |
| 8 | `%{NOSUCH:x}` | `abc` | Error: pattern %{NOSUCH:x} not defined |
| 9 | `%{WORD:a}(?: %{NUMBER:n})?` | `abc` | a is abc, n is empty. Logstash then drops n |
| 10 | `(?>a+)ab` | `aaab` | No match. With `(?:a+)ab` it would match |
| 11 | `a++ab` | `aaab` | No match |
| 12 | `(?<x>[[:alnum:]]+)` | `--abc9--` | abc9 |
| 13 | `(?<x>\h+)` | `zz1f--` | 1f |
| 14 | `(?i)error %{INT:code}` | `ERROR 42` | 42 |
| 15 | `%{IP:[source][ip]}` | `10.0.0.5` | field `[source][ip]` |
| 16 | `%{QS:q}` | `say "hi \" there" ok` | `"hi \" there"`, with its quotes |
| 17 | `%{NUMBER:bytes:int}` | `-` | No match |
| 18 | `%{EMAILADDRESS:mail}` | `to jane@example.com now` | jane@example.com |
| 19 | `%{GREEDYDATA:all}` | two lines: `line1`, `line2` | Both lines |
| 20 | `%{ID:id}` with the own pattern `ID [0-9A-F]{2}-\d+` | `order 7F-22` | 7F-22 |
| 21 | `%{URI:u}` | `see https://example.com:8443/a/b?x=1#frag end` | https://example.com:8443/a/b?x=1#frag |
| 22 | `%{DATA:d}` | `abc` | Empty: `DATA` takes as little as it can |

### Cost, hours and risks

- **Download:** 36 KB [M]. **Pages:** five. **Upkeep:** the Tech Lead compares the pattern files once a year and the translator when it has a new version, about an hour. [E]
- **Hours [E], 20:** engine 8, page 4, design 0.5, tests 2.5, English text 2, translation 2, fact check 0.5, search check 0.5.

| Risk | How high [O] | Answer |
|---|---|---|
| Nobody finds the page, because Logit.io is as good and older | High | Do not build, or accept it |
| A pattern takes very long | Medium | Worker with a limit of 3 seconds, as in the jq playground |
| JRuby's engine differs from Ruby's | Low | Run the 22 cases in a real Logstash |
| The word "grok" now means an AI model | Medium | Title says "Logstash" |

**What would stop it:** more than one of the 22 cases is wrong in a real Logstash and cannot be repaired, or Bing's search data show no search for it.

### Questions for the founder

1. Is a tool welcome that is only as good as a free rival, for the sake of a complete logs category?
2. New page, or a tab in the regex tester as Freya proposes? I advise the page, if at all: a tab has no title of its own.
3. Both pattern sets, or only the new names? I advise both.

### Address, title, links

- **Address:** `/grok-debugger/`
- **Title:** `Grok Debugger for Logstash Patterns, In Your Browser`
- **Description:** `Test a grok pattern on real log lines. See each field with its type, and where a line stops matching. Both Logstash pattern sets. Your logs stay in the browser.`
- **Links from:** `/regex-log-tester/`, `/logql-promql-helper/`, `/loki-alert-rule-tester/`, the category page for logs, and the post `regex-for-log-lines`.

---

## 2. One schedule on five schedulers

### Demand

| Phrase people type | Suggestions [M] |
|---|---|
| [cron timezone](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=cron%20timezone) | 10: "github actions", "gitlab", "utc", "converter" and more |
| [cron daylight saving](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=cron%20daylight%20saving) | 9, of which 8 on the subject: "how does cron handle daylight savings time" and more |
| [kubernetes cronjob timezone](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=kubernetes%20cronjob%20timezone) | 8 |

Stack Overflow: [88,825 views](https://stackoverflow.com/q/13289751) on a time zone for cron, [58,634](https://stackoverflow.com/q/13195999) on "Daylight Savings and Cron", [13,234](https://stackoverflow.com/q/65132563) on GitHub and [11,320](https://stackoverflow.com/q/68950893) on Kubernetes. [M] People search the subject; nobody types a phrase for a comparison tool.

### Who has the problem

A backup at 02:30 or a bill at 01:30. Twice a year the job is missing or runs twice. Often the same schedule moved from a server to Kubernetes or GitHub, where the rule is another one.

### What exists, tried on 2027-01-01 [M]

- **[crontabsheet](https://crontabsheet.com/tools/cron-dst-checker.html)** does exactly this for Debian cron, cronie, systemd, Kubernetes, EventBridge and GitHub. I entered `30 2 * * *`. It took the zone of my browser, which has no clock changes, and said so, which is right. My script could not set New York, so I compared its table of rules with my own runs: **they agree on every rule.** It reports 3,920 comparisons with the Kubernetes library and no difference.
- **[Devsly](https://devsly.io/dev/cron-studio)** gives dates for five dialects and a systemd timer. Its table for 14 March and 7 November 2027 is also equal to my results. It marks GitHub's autumn hour as open, as I do.
- **crontab.guru** shows "next at 2027-03-14 02:30:00" for `30 2 * * *` with the clock set to the evening before in New York. That time does not exist.
- **Our cron tester** is right that `30 2` has no run on 14 March, but says nothing about it. In autumn it leaves out the second 01:00 of `0 * * * *`, which real cron does run.
- Six more came up, such as [cronviewer](https://cronviewer.com/) and [cronpreview](https://cronpreview.com/). I did not try them.

**What ours would do better:** five languages. Nothing else. [O] Therefore my advice is the **small version**: repair the autumn hour in our cron tester and add one line, "On 14 March this run is missing on Kubernetes and comes at 03:00 on Linux". About 7 hours with five languages. [E]

### How it works in the browser

- **No new library.** Time zones come from the browser's own `Intl`.
- **Our code:** `src/lib/cron-tester/engine.ts` (`explain`, `matchesAt`, `nextRunEpochSeconds`), `src/lib/cron-tester/wall-clock.ts` (`zoneClock`, `zoneOffsetMinutes`), `src/components/CronTesterPlayground.astro`, `src/components/CronToSystemdPlayground.astro`.
- **New:** one small rule file for each scheduler, under 15 KB in all [E], loaded on first use.

### The first version

- **Inputs:** a schedule with five fields and a time zone.
- **Output:** the next clock change in spring and in autumn, and a table: five schedulers, each with its starts that night, in local time and UTC. Each cell carries "run", "manual" or "not known".
- **First example:** `30 2 * * *` in `America/New_York`, with the dates fixed for the page that is built.
- **Errors:** what our cron tester says today; an unknown zone; "this zone has no clock change"; a text that one scheduler refuses, with the reason.
- **Left out on purpose:** Quartz, GitLab and Jenkins, seconds, rate schedules, `CRON_TZ` lines.
- **It must say that it cannot know:** the zone of your server, whether the machine was off, a late start on GitHub, `startingDeadlineSeconds` and `concurrencyPolicy` in Kubernetes, and `Persistent=` or `RandomizedDelaySec=` in systemd.

### Reference cases

**Sources**

| Scheduler | How I know it |
|---|---|
| crontab | Real runs of Debian cron 3.0pl1-197 and cronie 1.7.2 with a faked clock, equal in every case [M]. They match [cron(8)](https://man7.org/linux/man-pages/man8/cron.8.html) and [Debian's page](https://manpages.debian.org/trixie/cron/cron.8.en.html) |
| Kubernetes | Real runs of [robfig/cron](https://github.com/robfig/cron) 3.0.1, which the [CronJob controller](https://github.com/kubernetes/kubernetes/blob/master/pkg/controller/cronjob/utils.go) calls [M]. **The [manual](https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/) is silent** |
| systemd | `systemd-analyze calendar`, version 257 [M]. **The manuals [systemd.time](https://www.freedesktop.org/software/systemd/man/latest/systemd.time.html) and [systemd.timer](https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html) are silent** |
| GitHub | [Manual](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows): "scheduled workflows in skipped hours advance to the next valid time. For example, a 2:30 AM schedule advances to 3:00 AM." **Silent on autumn** |
| EventBridge Scheduler | [Manual](https://docs.aws.amazon.com/scheduler/latest/UserGuide/schedule-types.html): skipped in spring, "runs only once" in autumn; its example shows the second pass. **Silent on schedules that run all day** |

**Spring, Berlin, 28 March 2027. 02:00 to 03:00 does not exist.** CET is before the change, CEST after it.

| # | Schedule | crontab | GitHub | Kubernetes | EventBridge | systemd |
|---|---|---|---|---|---|---|
| 1 | `30 2 * * *` | 03:00 | 03:00 | None, next on 29 March | None | None, next on 29 March |
| 2 | `0 2 * * *` | 03:00 | 03:00, by the rule | None | None | None |
| 3 | `30 1 * * *` | 01:30 | 01:30 | 01:30 | 01:30 | 01:30 |
| 4 | `*/30 * * * *`, around the gap | 01:30, 03:00, 03:30 | **Test needed** | 01:30, 03:00, 03:30 | 01:30, 03:00, 03:30, by the rule | 01:30, 03:00, 03:30 |
| 5 | `0 */2 * * *` | 04:00; the 02:00 run is lost | **Test needed** | 00:00, 04:00 | 00:00, 04:00, by the rule | 00:00, 04:00 |
| 6 | `0 1-3 * * *` | 01:00, then **twice** at 03:00 | **Test needed** | 01:00, 03:00 | 01:00, 03:00, by the rule | 01:00, 03:00 |
| 7 | `30 2 * * 0` | 03:00 | 03:00, by the rule | None, next on 4 April | None | None, next on 4 April |

**Autumn, Berlin, 31 October 2027. 02:00 to 03:00 happens twice.**

| # | Schedule | crontab | GitHub | Kubernetes | EventBridge | systemd |
|---|---|---|---|---|---|---|
| 8 | `30 2 * * *` | Once, first pass | **Test needed** | **Twice** | Once, second pass | Once, first pass |
| 9 | `0 2 * * *` | Once, first pass | **Test needed** | **Twice** | Once, second pass | Once, first pass |
| 10 | `*/30 * * * *` | Both passes | **Test needed** | Both passes | **Test needed** | **First pass only**: 02:30 CEST, then 03:00 CET |
| 11 | `0 */2 * * *` | 02:00 in both passes | **Test needed** | 02:00 in both passes | **Test needed** | 02:00 once, first pass |
| 12 | `0 1-3 * * *` | 02:00 once | **Test needed** | 02:00 in both passes | **Test needed** | 02:00 once |
| 13 | `30 1 * * *` | 01:30 | 01:30 | 01:30 | 01:30 | 01:30 |

**New York: 14 March and 7 November 2027.** Here the repeated hour is 01:00 to 02:00.

| # | Schedule and night | crontab | GitHub | Kubernetes | EventBridge | systemd |
|---|---|---|---|---|---|---|
| 14 | `30 2 * * *`, spring | 03:00 EDT | 03:00 EDT | None, next on 15 March | None | None, next on 15 March |
| 15 | `30 * * * *`, spring | 01:30 EST, 03:30 EDT | **Test needed** | 01:30 EST, 03:30 EDT | the same, by the rule | 01:30 EST, 03:30 EDT |
| 16 | `30 1 * * *`, autumn | Once, EDT | **Test needed** | **Twice**, EDT and EST | Once, EST | Once, EDT |
| 17 | `30 2 * * *`, autumn | Once, EST | 02:30 EST | Once, EST | Once, EST, by the rule | Once, EST |
| 18 | `30 * * * *`, autumn | 01:30 EDT and 01:30 EST | **Test needed** | Both | **Test needed** | 01:30 EDT, then 02:30 EST |

"By the rule" means that the manual gives the rule but not this example. **Still to test on real systems:** GitHub's and Amazon's cells marked above, one Kubernetes cluster and one running systemd timer. The next real nights are 14 and 28 March 2027. Zones that change at midnight or by half an hour need their own cases: crontabsheet reports faults of systemd 255 in Havana and Santiago.

### Cost, hours and risks

- **Download:** under 15 KB [E]. **Pages:** five. **Upkeep:** the Site Reliability Engineer reads five manuals twice a year, before March and before October, about two hours each time. [E]
- **Hours [E], 24:** rules 10, page 4, tests 3, one real cluster and timer 2, English text 2, translation 2, fact check 0.5, search check 0.5.

| Risk | How high [O] | Answer |
|---|---|---|
| We copy what two rivals do as well | **Certain** | Build the small version |
| GitHub and Amazon stay half open | High | Say "not known". A test needs accounts, and is not ours to start |
| A scheduler changes its rule without a word | Medium | Version and date in each column |

**What would stop it:** the founder agrees with the small version. For me that is reached.

### Questions for the founder

1. Small version in the cron tester (7 h) instead of the page (24 h)? I advise it.
2. May somebody test GitHub on 14 March with a harmless workflow in our public repository? It would be the first published answer for autumn too, if repeated in November.
3. Is there an Amazon account for the same test? Without one, those cells stay open.

### Address, title, links

- **Address:** `/cron-clock-change/`. The small version needs none.
- **Title:** `Cron and Clock Changes: Five Schedulers Side by Side`
- **Description:** `Will your job be skipped or run twice when the clocks change? Compare crontab, GitHub Actions, Kubernetes, EventBridge and systemd for your schedule and zone.`
- **Links from:** `/cron-expression-tester/`, `/cron-to-systemd/`, `/github-actions-validator/`, the category page for scheduling, and the posts `github-actions-cron-timezone-utc`, `cron-expressions-explained` and `cron-to-systemd-timers`.

---

## 3. Steps in the jq playground

A large mode inside an existing tool, not a new page.

### Demand

| Phrase people type | Suggestions [M] |
|---|---|
| [jq playground](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=jq%20playground) | 6: "online", "example", "vscode", "offline" and more |
| [jq pipe](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=jq%20pipe) | 10: "operator", "output", "to array" and more |
| [jq debug](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=jq%20debug) | 5, of which 4 on the subject |
| [jq step by step](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=jq%20step%20by%20step) | 0 |

jq's users asked for more insight in [issue 2206](https://github.com/jqlang/jq/issues/2206). People search the playground, hardly the steps.

### Who has the problem

Someone with a filter of four or five parts that returns nothing. Today they delete the last part, run, delete the next, run again.

### What exists, tried on 2027-01-01 [M]

Input: `{"items":[{"n":"a","v":1},{"n":"b","v":2},{"n":"c","v":null}]}`

| Filter | [geekychris](https://geekychris.github.io/tools/jq), real jq 1.8.2 | [learnjq](https://learnjq.dev/) |
|---|---|---|
| `.items[] \| select(.v > 1) \| .n` | Right: 3 values, 1 value, "b" | Right |
| `.items as $x \| $x \| length` | Right: joins the variable to the next part | "compile error" at step 1 of a filter that is valid |
| `def f: .items \| length; f` | "No top-level pipe", which is true | "compile error", because it cuts inside the function |
| `.items[] \| select(.v == null) \| .v \|= 0` | Right | Wrong: cuts the operator `\|=` in two and shows the step `.v` |
| `label $f \| (1, error("late")) \| ., break $f` | Shows the error "late", which the whole filter never has. No remark | "compile error" at `label $f` |
| `.a # first \| second`, next line `\| .items` | Right: ignores the comment | Cuts inside the comment |

Also: [jqtrace](https://jq.dambox.ch/debugger) counts values in and out of each step, but runs another implementation, jaq. [GigaJSON](https://gigajson.com/jq-playground) and [jq-explain](https://jq-explain.one9x.app/) explain the parts. [play.jqlang.org](https://play.jqlang.org/) has no steps. geekychris loads jq from an outside network, cdn.jsdelivr.net; ours comes from our own site.

**What ours would do better than geekychris:** a remark where a step can differ from the whole run, and five languages for the page text. It is a comfort for our visitors, not a reason to come. [O]

### How it works in the browser

- **Nothing new to download.** `jq-wasm` 3.0.0-jq-1.8.2, about 324 KB, is already loaded by the tool.
- **Method:** a small reader of the filter finds the pipes at the top level. Step 3 is the filter up to the third part, run by the real jq on the same input. The last step is the whole filter, so it can never disagree with the result.
- **Our code:** `src/lib/jq-playground/engine.ts` (`runJq`), `runner.ts` and `worker.ts` (time limit), `render.ts` (`outputsHtml`), `types.ts`, `hash.ts`, `src/components/JqPlayground.astro`. **New:** `src/lib/jq-playground/steps.ts`, about 4 KB [E], loaded when the mode is opened.
- **Time for four steps:** 178 ms on 28 KB of JSON, 314 ms on 299 KB, 1.5 s on 1.2 MB. [M, in node]

**The reader must leave these together**

| Construct | Rule |
|---|---|
| `( )`, `[ ]`, `{ }`, `if … end`, `reduce` and `foreach` | Never cut inside |
| Strings, also with `\( … )`, and comments | Never cut inside |
| `\|=` and `?//` | Operators, not pipes |
| `… as $x \|` and `label $f \|` | Joined to the next part |
| `def …;` | Kept in front of every step that follows |
| A name after a dot, such as `.if` or `.end` | A field, not a keyword |

### The first version

- **Input:** the filter and JSON that are already there, and a switch "Show steps".
- **Output:** one row for each step: its text, how many values come out, and the first 20 of them. A click marks the part in the filter.
- **First example:** `.items[] | select(.ready | not) | .name` with `{"items":[{"name":"web","ready":false},{"name":"db","ready":true},{"name":"api","ready":false}]}`. Steps: 3 objects, 2 objects, "web" and "api".
- **Errors:** a broken filter shows the error of the whole filter and no steps. A step with an error shows it and the values before it. At most 12 steps and 3 seconds in all, then "stopped".
- **Left out on purpose:** steps inside `map( … )` or a function, and the values of variables.
- **It must say that it cannot know:** "Each step runs again from the start. With `label`, `limit` or `input`, a step can show more than the whole filter uses." It also must not promise times.

### Reference cases

**Source for all:** the real jq 1.8.2 that our tool ships, run by me on 2027-01-01 [M]; the language is described in the [jq 1.8 manual](https://jqlang.org/manual/v1.8/). IN is the input of the table above.

**Cutting at the pipe gives a wrong picture**

```text
 1  reduce, on IN
    filter   reduce .items[] as $i (0; . + ($i.v | . // 0))
    result   3
    naive    "reduce .items[] as $i (0; . + ($i.v"  ->  syntax error
    right    one step

 2  function with a pipe inside, on IN
    filter   def f: .items | length; f
    result   3
    naive    "def f: .items"  ->  syntax error
    right    one step

 3  function in front, on 5
    filter   def inc: . + 1; inc | inc
    result   7
    naive    "def inc: . + 1;" alone  ->  Top-level program not given (try ".")
    right    two steps: 6, then 7

 4  variable, on IN
    filter   .items as $x | $x | length
    result   3
    naive    ".items as $x"  ->  syntax error, expecting '|'
    right    two steps: the array, then 3

 5  variable in the middle, on IN
    filter   .items[] | .v as $v | $v
    result   1, 2, null
    right    two steps: 3 objects, then 1, 2, null

 6  optional destructuring, on IN
    filter   .items[0] as {n:$a} ?// [$a] | $a
    result   "a"
    naive    first part alone  ->  syntax error
    right    one step

 7  optional operator, on IN
    filter   .items[] | .n | tonumber?
    result   nothing, and no error
    right    three steps: 3 objects; "a", "b", "c"; no value
    compare  .items[] | .n | tonumber  ->  error
             .items[] | try (.n | tonumber) catch "bad"  ->  "bad" three times

 8  label and break, on IN
    filter   label $f | (1, error("late")) | ., break $f
    result   1
    trap     the first step shows 1 AND the error "late", which the whole never has
    right    two steps, the first with a remark

 9  label and an endless part, on IN
    filter   label $f | repeat(1) | ., break $f
    result   1
    trap     the first step never ends
    right    step 1 "stopped", step 2 shows 1

10  several inputs, on the three lines 1, 2, 3
    filter   [., input] | add
    result   3, then "jq: error (at /dev/stdin:2): break", because no input is left
    right    two steps: [1,2], then 3, each with that error

11  default value, on IN
    filter   .items[] | .v // "none"          ->  1, 2, "none"
    filter   (.items[] | .v) // "none"        ->  1, 2
    right    two steps for the first, one for the second
```

**Signs that look like a pipe or a keyword, but are not**

```text
12  on IN       .items[0].n + " | "                                  ->  "a | "       one step
13  on IN       .items[0] | "\(.n | ascii_upcase) | x"                ->  "A | x"      two steps
14  on IN       .items[] | if .v then (.v | tostring) else "none" end ->  "1", "2", "none"   two steps
15  on IN       .items[] | select(.v == null) | .v |= 0               ->  {"n":"c","v":0}    three steps
16  on IN       .items[0] | .n, .v | tostring                         ->  "a", "1"     three steps
17  on {"a":1}  .a # first | second
                | . + 1                                               ->  2            two steps
18  on {"if":{"end":3}}  .if | .end                                   ->  3            two steps
19  on {"a":1}  {a: (.a | . + 1)} | .a                                ->  2            two steps
20  on {"a":1}  .a as $x | def f: . + $x; 5 | f                       ->  6            two steps: 5, then 6
21  on IN       try error("x") catch . | length                       ->  1            two steps: "x", then 1
```

### Cost, hours and risks

- **Download:** none for the program, about 4 KB of our code [E]. **Pages:** no new one; the text on five pages and one answer in five languages. **Upkeep:** the Tech Lead runs the 21 cases again when jq's version changes. It is pinned, so that is a decision of ours.
- **Hours [E], 12:** reader and steps 5, page 3, tests 2, text and translation 1.5, keyboard and phone check 0.5.

| Risk | How high [O] | Answer |
|---|---|---|
| A cut in a wrong place shows a false step | Medium | 21 cases first. If the reader is unsure: one step and a sentence |
| Slow on large input | Medium | Off by default; 3 seconds in all |
| It brings no new visitors | High | Judge it by use, not by visits |

**What would stop it:** a valid filter in the cases that the reader cuts wrongly and that cannot be recognised.

### Questions for the founder

1. Is 12 hours right for people who already come, with almost no new visitors expected?
2. Steps shown only on request, or always? I advise on request.
3. May the title of the page change to name the steps? Our rules keep titles, so my proposal leaves it.

### Address, title, links

- **Address:** stays `/jq-playground/`.
- **Title:** stays `jq Playground — Real jq 1.8.2, In Your Browser`.
- **Description:** stays. If the founder allows a change: `Test jq filters on your own JSON with the real jq 1.8.2, and see the values after each step of the pipe. Exact errors. Nothing is uploaded.`
- **Links from:** the new post on "Cannot index array with string", the jq cheat sheet, `/json-yaml-converter/`.

---

## 4. Prometheus alert rule tests

### Demand

| Phrase people type | Suggestions [M] |
|---|---|
| [promtool test rules](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=promtool%20test%20rules) | 3, of which 2 on the subject |
| [prometheus alert testing](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=prometheus%20alert%20testing) | 2 |
| [prometheus alert rule test](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=prometheus%20alert%20rule%20test) | 3, of which 1 on the subject |
| [prometheus unit test alerts](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=prometheus%20unit%20test%20alerts) | 0 |

Stack Overflow: [13,709 views](https://stackoverflow.com/q/46589949). Prometheus: [issue 1154](https://github.com/prometheus/prometheus/issues/1154). [M] The demand is small. The case for this tool is that nobody else has it.

### Who has the problem

Someone who changes an alert and wants to know whether it fires, and after how long, before it wakes a colleague. `promtool test rules` can tell, but it must be installed, and its test file is hard to write without quick tries.

### What exists, tried on 2027-01-01 [M]

- **[ToolSorcerer](https://toolsorcerer.com/prometheus_alert_rules_builder)** (Freya's test): an error-ratio rule with its test file. promtool says SUCCESS. ToolSorcerer reads the rules but has no place to run the file. It changed `severity: page` to `warning` without a word. For `absent_over_time` it says that the rule "does not end with a comparison".
- **[promtool in WebAssembly](https://www.josherich.me/short/prometheus-promtool-wasm)** of 2023 checks rules and does not run tests.
- **[Granafa](https://granafa.com/tools/alert-rule-checker.html)** checks rules; **[alert-tuner](https://adiac-dev.github.io/alert-tuner)** replays past data to choose a threshold. Neither runs a test file, as far as their pages say. I did not try them.
- **Ours for Loki,** `/loki-alert-rule-tester/`, does this for log alerts. Since December it has a rival, [RuleLens](https://rulelens.app), whose page names LogQL and MetricsQL but no promtool test files.

Three searches, one by Freya and two by me, found no page that runs a Prometheus test file.

**What ours would do better:** it exists, and it gives promtool's own words.

### How it works in the browser

Prometheus's own code, compiled to WebAssembly. Nothing is written again, so nothing can drift.

| Block | Licence | Version | Size [M] |
|---|---|---|---|
| [Prometheus](https://github.com/prometheus/prometheus), the loop in [unittest.go](https://github.com/prometheus/prometheus/blob/v3.17.0/cmd/promtool/unittest.go) with rules and query engine | Apache-2.0 | 3.17.0, Go 1.26.4 | 24,435,663 bytes; **5,470,618 in gzip; 3,807,250 in Brotli** |
| `wasm_exec.js`, Go's helper | BSD-3-Clause | Go 1.26.4 | 16,992 bytes; 4.4 KB in gzip |

**My trial, outside the repository:**

- Unchanged, the code does not compile for the browser. One package asks the operating system for its limits.
- I replaced those two calls, wrote about 100 lines of storage in memory, and cut out the package that sends alerts. That package alone brings the sign-in code of three cloud providers.
- The result gave **the same text as the real promtool, byte for byte, on all 13 files below**. One run took about 1.5 seconds in node, start included.
- Before the cut the file had 40.3 MB and was over Cloudflare's [25 MiB for a file](https://developers.cloudflare.com/workers/platform/limits/). Now it has 23.3 MiB. **Only 1.7 MiB are left.**

**This is larger than the brief says.** `brief.md` names 2.9 MB, which was Freya's Brotli figure for the query engine without the test loop.

- **Loaded on first use:** everything, when somebody presses "Run". The page itself stays small, and its first result is fixed text made at build time.
- **Our code:** `src/lib/alertlint/` (`render.ts`, `types.ts`: a result for each test), `src/components/AlertLintPlayground.astro` (two files side by side), `src/lib/jq-playground/runner.ts` and `worker.ts`, `src/components/playground/`. The old folder `engines/alertlint/` shows where Go code lives; its way through `public/` must not be copied (CLAUDE.md).

### The first version

- **Inputs:** a rules file and a test file. Names in `rule_files` are matched to the one rules file.
- **Output:** promtool's verdict for each test. For a failure the expected and the received alerts side by side, and the original text to copy.
- **First example:** the rule `InstanceDown` and case 1 below.
- **Errors:** promtool's own, with line and column; "stopped after 10 seconds"; "the program could not be loaded".
- **Left out on purpose:** several rules files, writing tests for the visitor, `promtool check`, Alertmanager.
- **It must say that it cannot know:** your real data, your `evaluation_interval` and `external_labels` on the server, and whether the alert reaches anybody. It names the Prometheus version it contains.

### Reference cases

**Source for all 13:** the official promtool 3.17.0, run by me on 2027-01-01. [M] The format is in [Prometheus's manual](https://prometheus.io/docs/prometheus/latest/configuration/unit_testing_rules/).

`rules.yml` for all cases but 9. In case 9 the first expression is `up === 0`.

```yaml
groups:
  - name: example
    rules:
      - alert: InstanceDown
        expr: up == 0
        for: 5m
        labels: {severity: page}
        annotations:
          summary: "Instance {{ $labels.instance }} down"
          value: "{{ $value }}"
      - alert: HighErrorRate
        expr: sum by (job) (rate(http_requests_total{code="500"}[5m])) / sum by (job) (rate(http_requests_total[5m])) > 0.05
        labels: {severity: page}
      - alert: JobMissing
        expr: absent_over_time(up{job="backup"}[10m])
        labels: {severity: ticket}
      - alert: KeepsFiring
        expr: queue_depth > 10
        keep_firing_for: 5m
      - record: job:up:sum
        expr: sum by (job) (up)
      - alert: FromRecord
        expr: job:up:sum < 2
      - alert: SlowP90
        expr: histogram_quantile(0.9, sum by (le) (rate(req_bucket[5m]))) > 0.5
```

Each test file begins like this, and the table gives the rest. Case 1 in full:

```yaml
rule_files: [rules.yml]
evaluation_interval: 1m
tests:
  - interval: 1m
    input_series:
      - {series: 'up{job="web", instance="a:9100"}', values: '1 0x10'}
    alert_rule_test:
      - {eval_time: 6m, alertname: InstanceDown, exp_alerts: [{exp_labels: {severity: page, job: web, instance: "a:9100"}, exp_annotations: {summary: "Instance a:9100 down", value: "0"}}]}
```

| # | Series and values | Question | promtool 3.17.0 says |
|---|---|---|---|
| 1 | as above | InstanceDown at 6m | `SUCCESS` |
| 2 | as above | the same at 5m | `FAILED`, `got:[]`. The alert is still pending: the zero begins at 1m and `for` needs 5m |
| 3 | as above | at 6m, expecting `severity: critical` | `FAILED`, both label sets printed |
| 4 | `http_requests_total{job="web", code="500"}` with `0+10x10`, and `code="200"` with `0+90x10` | HighErrorRate at 5m, and the value of its division, expected `0.1` | Alert right. Value `FAILED`: expected `1E-01`, got `9.999999999999999E-02` |
| 5 | `up{job="backup"}` with `1 1 stale` | JobMissing at 10m: none. At 11m: one, with `severity: ticket, job: backup` | `SUCCESS` |
| 6 | `queue_depth{q="mail"}` with `20 20 0x20` | KeepsFiring at 6m: one, `q: mail`. At 7m: none | `SUCCESS` |
| 7 | `up{job="web", instance="a"}` with `1x5`, `instance="b"` with `1 1 0x3` | FromRecord at 1m: none. At 2m: one, `job: web`. `job:up:sum` at 2m is 1 | `SUCCESS` |
| 8 | `req_bucket` with `le="0.1"` `0+10x10`, `le="0.5"` `0+20x10`, `le="1"` `0+40x10`, `le="+Inf"` `0+40x10` | SlowP90 at 5m: one without labels. The quantile is 0.9 | `SUCCESS` |
| 9 | `up` with `1`, `rule_files: [bad.yml]` | InstanceDown at 1m | `bad.yml: 5:15: group "example", rule 1, "InstanceDown": could not parse expression: 1:6: parse error: unexpected "="` |
| 10 | `up{job="web", instance="a:9100"}` with `0 0 0 _ _ _ _ _ _ _ 0 0` | InstanceDown at 5m: one. At 8m and 11m: none | `SUCCESS`. A gap in the data restarts the wait |
| 11 | `up{job="web"}` with `1x5` | Alert `Nope` at 1m, one expected with `a: b` | `FAILED`, `got:[]`. No word that the alert does not exist. **Ours should add that hint, outside promtool's text** |
| 12 | `up{job="web"}` with `1x5` | a test without `alertname` at 1m | `an item under alert_rule_test misses required attribute alertname at eval_time 1m` |
| 13 | `up{job="web"}` with `1 2 three` | InstanceDown at 1m | `2:19: parse error: unexpected identifier "three" in series values, expected number or "stale"` |

### Cost, hours and risks

| Cost | Value |
|---|---|
| Download | 5.5 MB in gzip, 3.8 MB in Brotli [M]. Five times our largest file (`o200k_base`, 1.03 MB). About 3 seconds at 10 Mbit/s [E] |
| Build | Five pages, and a Go build of several minutes that our CI does not have today [E] |
| Repository | A binary of 23.3 MiB for each version if it is committed, or a second build step if it is not |
| Checks | The 13 files against the real promtool in every build, the size limit, licence texts of Prometheus and its libraries |
| Upkeep | A new minor version [every 6 weeks](https://prometheus.io/docs/introduction/release-cycle/). The Observability Engineer rebuilds and repeats the 13 cases: 2 to 4 hours each [E]. Every second release would do [O] |

**Hours [E], 48:** Go part 18, build and release 5, page 8, tests 6, security check 3, speed check 2, English text 2.5, translation 2.5, search check 1. My trial is not in the repository. It lowers the risk, not the hours.

| Risk | How high [O] | Answer |
|---|---|---|
| The next Prometheus is over 25 MiB | **High** | Split the file in two, or cut more packages. Fail the build at 24.5 MiB |
| Phones with little memory | Medium | Warn before loading; test on a real phone |
| Our changes to Prometheus no longer fit a new version | Medium | Keep them in one small folder and under 200 lines |
| Few people search for it | High | Links from our Loki, PromQL and Alertmanager tools |

**What would stop it:** the file cannot be kept under 25 MiB, one of the 13 cases differs, nobody takes the upkeep, or a rival appears. Smaller later: [promql-rs](https://github.com/prometheus-community/promql-rs), a rewrite in Rust, if it becomes complete.

### Questions for the founder

1. Is a download of 3.8 to 5.5 MB acceptable when it starts only after "Run" is pressed, with the size on the button?
2. Who owns a Go program and its rebuild for years? Without a name, do not start.
3. Binary in the repository, or a Go build in our CI? I advise the build in CI: the repository is public, and a binary cannot be reviewed.
4. 48 hours for about 3 visits a month [E], because nobody else offers it?

### Address, title, links

- **Address:** `/prometheus-alert-rule-tester/`
- **Title:** `Prometheus Alert Rule Tester: promtool In Your Browser`
- **Description:** `Run promtool test rules without installing it. Paste alert rules and a test file, and see which alerts fire and when. Your rules never leave the browser.`
- **Links from:** `/loki-alert-rule-tester/`, `/promql-explainer/`, `/alertmanager-route-tester/`, `/prometheus-relabel-tester/`, the category page for observability, the posts `reading-promql`, `how-alertmanager-routing-works` and `unit-testing-loki-alert-rules`, and course days 59 to 61.

---

## Not checked

- **A real Logstash, Kubernetes cluster, GitHub schedule and EventBridge schedule.** Each brief says which cells depend on them.
- **Phones.** No trial ran in a phone browser. Times are from node on this computer.
- **Most of the smaller rivals.** I typed inputs into five pages (Logit.io, BitSentry, geekychris, learnjq, and one schedule into crontabsheet); the others I read.
- **The hours.** They are mine; no teammate has confirmed them.
- **Firefox and Safari** for the translated grok patterns. The trial ran in node, which has Chrome's engine.
