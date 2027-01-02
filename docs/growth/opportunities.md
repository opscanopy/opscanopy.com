# Opportunities: one ranked list

Zanele Dlamini (Growth Opportunity Scout), 2027-01-01, corrected the same day. Branch `growth/2027-01`.

**The founder's decision of 2027-01-01:** the founder read this list and wants the team to start on it now. 22 entries are to be built, two more if time allows, and four tools get a full brief on paper ([decisions.md](../plans/growth-2027-01/decisions.md), [new-tools.md](new-tools.md)).

## Summary

- **Cheapest first:** corrected posts, missing words and small repairs bring the most for an hour of work. No new tool page is among the first 20 places.
- **We start from almost nothing.** In 29 days Google brought 5 clicks from 12 impressions, Bing 57 visits and ChatGPT 21. [M]
- **Expect even less than I first wrote.** The first 20 places bring about 24 visits a month for 160 hours, between 5 and 120. [E]
- **I was wrong on competition.** A second search service found good rivals for 21 entries, among them five I had marked "nobody offers this". Every score follows one stricter rule now.
- **Rank is a name, place is the order.** Ranks never change, because the brief uses them. The table is sorted by place.
- **The renewal check** is being built. It has rivals too, but none reads a certificate together with a cron line.
- **Of the four tools on paper,** only the Prometheus tests have no browser rival. Advice for each is in [new-tools.md](new-tools.md).
- **First reserve for the tools:** the week calendar for Alertmanager (rank 25). It replaces the OpenTelemetry check.
- **The biggest lever is not in this list:** Bing Webmaster Tools and Search Console need the founder's login.

## How to read this

- **[M]** measured or read at the source. **[E]** estimate. **[O]** opinion. Everything was read or measured on **2027-01-01** unless another date is given.
- **Rank** is a fixed number from the first version. **Place now** is the position by the corrected score.
- **In this goal** follows [decisions.md](../plans/growth-2027-01/decisions.md): to build, to build if time allows, on paper, or not in this goal. Later rounds replace it with built and checked, built in part, or not started.
- **★** means: two search services, and nobody found who does exactly this. The searches are [listed below](#features-nobody-offers).
- **Codes** such as B4, N1 or JY2 are faults in the research files. December ranks are on the local branch: `git show research/2026-12:docs/research/opportunities.md`.
- **No search volumes.** Nobody here has a source for them. I count Google's search suggestions, as [keywords.md](../research/2027-01/keywords.md) does, and lifetime views on Stack Overflow.

## The starting point

| Figure | Value | Source |
|---|---|---|
| Google, 29 days to 2026-12-26 | 5 clicks, 12 impressions, average position 20.3 [M] | [report](../../reports/seo/2026-12-26.md) |
| Pages in Google's index | 1 of 21 sampled, the home page [M] | same report |
| Visits from Bing / ChatGPT / Google | 57 / 21 / 12 [M] | same report |
| Visits without a source | 845, nature unknown [M] | same report, [search.md](../research/2027-01/search.md) |
| Visits with a known source, in all | about 96 [M] | same report, added up |
| Strength of our links (Domain Rating) | 1.9 of 100 [M] | December's `traffic.md` |

## How the score works

**Score = expected visits a month (middle) ÷ hours of work.** Visits stand in for visitors, because the report counts visits by source.

**Middle = 0.33 × demand × openness × kind of page × event.** The factors stand in that order in the table.

| Factor | Values | Why |
|---|---|---|
| Base: 0.33 | 96 visits with a known source ÷ 293 English pages [M] | What an average page of ours brings in 29 days. The 845 visits without a source are left out |
| Demand score, as in keywords.md | 3 counts as 6, 2 as 3, 1 as 1 [O] | 3: 10 suggestions or 50,000 views. 2: 5 to 9, or 10,000. 1: less |
| Openness of the results | open 3: nobody does the job. Weak 2: others do it only in part or wrongly. Fair 1: one to four do it. Crowded 0.3: five or more, or one that was right on every case we tried [O] | With almost no links we cannot beat good pages |
| Kind of page | new page 1, new part or refreshed page 0.5, a few words 0.25 [O] | A new page can answer a new search by its title |
| Event | 2 with a date people must act on, else 1 [O] | Assistants answer old questions from memory. New facts need a source |

- **Low and high:** middle ÷ 5 and × 5. [E] The range is wide because we have no better data.
- **Demand, one step lower:** when people search the subject but hardly the tool itself, I take one step less, except where keywords.md already gave a score. [O]
- **Formula B,** for work that helps pages people already reach: number of pages × 0.33 × 10%. [O]
- **Hours** are a teammate's working hours with four translations, tests and the release checks. [E] A post takes 9: writing 4, fact check 2, translations 2, cover and links 1. Agents finish faster by the clock; the order stays the same.
- **Time:** the estimate is for the third month after release. Most of our pages are not indexed by Google, so many may bring nothing.
- **Do not add up** entries that serve the same search. Rank 17 is already counted at a quarter for this reason.

**How stable is the order?** I ran it again in three ways: without the event factor, with demand counting less, and with openness counting less. Nine to eleven of the first twelve places stay in the first twelve. Among the tools, the renewal check is among the first five every time and the Prometheus tests in two of three. [M]

### What changed on 2027-01-01

| Change | Ranks | Why |
|---|---|---|
| Openness, 21 entries lower | 1 to 4, 6, 7, 10 to 12, 14 to 18, 20 to 22, 25, 26, 30, 35 | My first search tool missed many pages. **Parallel's search service** found them, and "crowded" now has a number |
| Demand from 2 to 1 | 25, 37, 38 | My own rule: people search the subject, hardly the tool. The testers found this for rank 38, I found the other two. With this change alone rank 38 falls to place 47, as decisions.md says |
| Evidence | 1 | The question now shown contains the error message itself |
| Wording | 10 | Only the description changes, not the title |
| Cost, measured | 15, 36 | Grok 36 KB, Prometheus 5.5 MB gzip instead of 2.9 MB |
| Raw backticks | – | 50 pages, not 41 |

**How sure is this?** Every entry rated better than crowded was searched twice, except parts of rank 8. Most rivals were judged from search excerpts or by reading the page. I typed real inputs into five: Logit.io, BitSentry, the jq page of geekychris, learnjq, and one schedule into crontabsheet.

## The list

| Rank | Place now | In this goal | Kind | Opportunity | Demand [M], 2027-01-01 | Results today | Hours [E] | Visits a month: low / middle / high [E] | Factors | **Score** [E] | Cost against our limits | Risk |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 5 | 1 | to build | Refreshed article | Refresh: `unifying-cve-ignore-files`, with its diagram | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=trivyignore) for "trivyignore", [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=grype%20ignore) for "grype ignore" (7 on the subject) | Weak: our own post and converter come first, then reference pages for one scanner each | 6 | 0.4 / 2.0 / 9.9 | 3 · 2 · 0.5 · 1 | **0.330** | 5 pages, 1 drawing | Low. It says Trivy has no expiry date; it has one |
| 8 | 2 | to build | Addition or repair | Words that 13 tool pages never say (keywords.md, section C) | [20 phrases](../research/2027-01/keywords.md), most with 10 suggestions | Mixed: fair for six error messages, crowded for the others. Only some of the 20 were searched twice | 14 | 0.8 / 4.0 / 20 | 3 · 1 · 0.25 · 1 ×6 + 3 · 0.3 · 0.25 · 1 ×7 | **0.286** | 65 pages change | Low. Changes FAQ data, so it needs a reason in a brief |
| 9 | 3 | to build | Refreshed article | Refresh: `docker-run-vs-compose` and `convert-docker-run-to-compose` | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=docker%20run%20vs%20docker%20compose) for "docker run vs docker compose", [75,336 views](https://stackoverflow.com/q/49984686) | Fair: four good articles, such as [selfhostinghq](https://selfhostinghq.com/docker/docker-compose-vs-docker-run). Crowded for the second post | 5 | 0.3 / 1.3 / 6.4 | 3 · 1 · 0.5 · 1 + 3 · 0.3 · 0.5 · 1 | **0.257** | 10 pages | Low. Two Compose samples fail today |
| 1 | 4 | to build | New article | Post: jq "Cannot index array with string" | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=jq%20cannot%20index%20array%20with%20string) for "jq cannot index array with string", [200,780 views](https://stackoverflow.com/q/34543829) | Fair: four recent pages explain it, among them [neko-note](https://neko-note.org/en/jq-cannot-index-array-with-string-en) and [errcodex](https://errcodex.com/errors/jq/cannot-index-array-with-string), which covers three shapes | 9 | 0.4 / 2.0 / 9.9 | 3 · 1 · 1 · 1 | **0.220** | None to download. 5 pages | Low. Assistants answer old errors without a visit |
| 2 | 5 | to build | New article | Post: certificate name mismatch, one cause and five messages | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=x509%20certificate%20is%20valid%20for) for "x509 certificate is valid for", [373,525 views](https://stackoverflow.com/q/20842970) | Fair: [sysadmin-toolbox](https://sysadmin-toolbox.pages.dev/guides/ssl-certificate-name-mismatch), [stackexplained](https://stackexplained.com/errors/tls/hostname-mismatch) and one more already put messages side by side | 9 | 0.4 / 2.0 / 9.9 | 3 · 1 · 1 · 1 | **0.220** | None to download. 5 pages | Low. Every message must come from a real run |
| 13 | 6 | to build | New article | Post: 64-day certificates from 10 February, does your renewal still work? | [9 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=certbot%20renew%20cron) for "certbot renew cron"; [forum question](https://community.letsencrypt.org/t/when-certificates-expire-in-64-days-how-and-when-to-change-the-cron-job/252017) of 2026-10-09 | Fair: four pages have the sums; [pc.place](https://pc.place/guides/lets-encrypt-64-day-certificates) walks through Certbot and acme.sh schedules with a script, [28creation](http://28creation.com/articles/tls-certificates-47-days) has a table | 9 | 0.4 / 2.0 / 9.9 | 2 · 1 · 1 · 2 | **0.220** | None to download. 5 pages | Medium: worth little if it comes after February |
| 19 | 7 | to build if time allows | Addition or repair | VRAM calculator: six current models, each with its page | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=gemma%204%2031b%20vram) for "gemma 4 31b vram", [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=qwen3.6%2035b%20a3b%20vram) for "qwen3.6 35b a3b vram", [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=gpt-oss%2020b%20vram) for "gpt-oss 20b vram" | Crowded: llmrun.dev, llmconfigurator, Spheron and others. They differ up to five times on long contexts | 24 | 0.7 / 3.6 / 18 | 3 · 0.3 · 1 · 1 ×6 | **0.148** | Under 2 KB. 6 pages (English only). New models every few months | High: pages are up to 67% alike, and the numbers are hard to get right |
| 23 | 8 | to build | Addition or repair | PromQL explainer: refuse `sum(x)[5m]` (N6), and name the error | [7 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=ranges%20only%20allowed%20for%20vector%20selectors), [49,628 views](https://stackoverflow.com/q/61169517) | Fair: [one complete guide](https://oneuptime.com/blog/post/2025-12-17-prometheus-ranges-vector-selectors-error/view), [one lesson](https://oncallready.dev/learn/observability-i-prometheus-and-promql/promql-i-selectors-rate-increase-aggregation) and two answers | 4 | 0.1 / 0.5 / 2.5 | 2 · 1 · 0.5 · 1 | **0.124** | None. 5 pages | Low. Wrong answer today |
| 24 | 9 | not in this goal | Addition or repair | The 30 missing links (search.md, section 4) | [16 of 36 posts](../research/2027-01/search.md) have no text link | Does not apply | 8 | 0.2 / 0.9 / 4.3 | B, 26 pages | **0.107** | 58 edits | Low. Do not raise the dates for a link |
| 27 | 10 | to build | Refreshed article | Refresh: `unit-testing-loki-alert-rules`, with its diagram | [6 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=loki%20alert%20rules) for "loki alert rules", [0 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=loki%20alert%20rule%20test) for "loki alert rule test" | Open for the article: only our own pages came up. For the tool there is now a rival, [RuleLens](https://rulelens.app), announced on [2026-12-10](https://community.grafana.com/t/local-offline-debugger-linter-for-loki-logql-alerts-and-otlp-structured-metadata/165349) | 5 | 0.1 / 0.5 / 2.5 | 1 · 3 · 0.5 · 1 | **0.099** | 5 pages, 1 drawing | Low. The sample fails in our own tool |
| 28 | 11 | to build | Refreshed article | Refresh: `github-actions-security-misconfigurations` | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=github%20actions%20security) for "github actions security"; [744 issues](../research/2027-01/keywords.md) about the block of 2 December | Crowded: GitHub's own guide and at least three recent posts | 6 | 0.1 / 0.6 / 3.0 | 3 · 0.3 · 0.5 · 2 | **0.099** | 5 pages | Low. Two samples are not valid YAML |
| 6 | 12 | to build | Refreshed article | Refresh: `x509-certificate-signed-by-unknown-authority` | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=x509%20certificate%20signed%20by%20unknown%20authority) for "x509 certificate signed by unknown authority" | Crowded: six pages with fixes for several clients, such as [TechBypass](https://techbypass.com/blog/fix-x509-certificate-signed-by-unknown-authority) | 3 | 0.06 / 0.3 / 1.5 | 3 · 0.3 · 0.5 · 1 | **0.099** | 1 page (English only) | Low. Google has never read this page |
| 7 | 13 | to build | Addition or repair | Subnet calculator: a mask alone (`255.255.255.0`) gives /24 | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=subnet%20mask%20to%20cidr) for "subnet mask to cidr", [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=cidr%20to%20subnet%20mask) for "cidr to subnet mask" | Crowded: nine converters, such as [ipparse](https://ipparse.com/netmask-cidr-converter) | 3 | 0.06 / 0.3 / 1.5 | 3 · 0.3 · 0.5 · 1 | **0.099** | None. 5 FAQ texts | Low. Today the answer is "/32, 1 host" |
| 29 | 14 | to build | Refreshed article | Refresh: `kubernetes-oomkilled-exit-code-137` | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=kubernetes%20exit%20code%20137) for "kubernetes exit code 137" | Crowded: Spacelift, Komodor, Google, Dash0, Cast AI, Groundcover | 3 | 0.06 / 0.3 / 1.5 | 3 · 0.3 · 0.5 · 1 | **0.099** | 1 page (English only) | Low |
| 18 | 15 | to build if time allows | Addition or repair | Actions validator: `env` where GitHub forbids it (N3), then the post "Unrecognized named-value" | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=unrecognized%20named-value) for "unrecognized named-value", [5,036 views](https://stackoverflow.com/q/76533385) | Fair: four pages explain it, such as [runners.io](https://www.runners.io/blog/github-actions-unrecognized-named-value) | 23 | 0.4 / 2.0 / 9.9 | 3 · 1 · 1 · 1 | **0.086** | None. 5 pages, 5 message files | Medium: a wrong rule blocks a right workflow |
| 31 | 16 | not in this goal | Addition or repair | Titles and descriptions T3 and T4 (search.md) | [One exam page](../research/2027-01/search.md) was shown twice without its exam code | Does not apply | 3 | 0.05 / 0.2 / 1.2 | B, 7 pages | **0.077** | 11 pages | Low. Cannot be measured with 12 impressions |
| 10 | 17 | to build | Refreshed article | Refresh: `github-actions-cron-timezone-utc`, with description T1 and three cron pages | [5 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=github%20actions%20cron%20timezone) for "github actions cron timezone", [13,234 views](https://stackoverflow.com/q/65132563) | Crowded: twelve pages know the `timezone` key, such as [cronbase](https://cronbase.dev/guides/github-actions-scheduled-cron). At least one newer page still denies it, and so does ours | 4 | 0.06 / 0.3 / 1.5 | 2 · 0.3 · 0.5 · 2 | **0.074** | 4 pages (English only), 1 cover | Low. Only the description changes, as T1 says; the title stays |
| 32 | 18 | not in this goal | Addition or repair | Subnet tools: IP range to CIDR | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=ip%20range%20to%20cidr) for "ip range to cidr", [37,824 views](https://stackoverflow.com/q/24214441) | Crowded: ipgeolocation.io, ipregistry, Omni Calculator, ZeroBounce | 4 | 0.06 / 0.3 / 1.5 | 3 · 0.3 · 0.5 · 1 | **0.074** | None. 5 pages | Low |
| 33 | 19 | not in this goal | Addition or repair | UUID generator: version 7 | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=uuid%20v7%20generator) for "uuid v7 generator", [8,548 views](https://stackoverflow.com/q/75869246) | Crowded: Authgear, DevToolLab, OpenReplay, generate-random.org | 4 | 0.06 / 0.3 / 1.5 | 3 · 0.3 · 0.5 · 1 | **0.074** | None. 5 pages | Low |
| 14 | 20 | to build | Addition or repair ★ | Certificate decoder: renewal check (**large mode**) | [9 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=certbot%20renew%20cron) for "certbot renew cron", [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=47%20day%20certificate) for "47 day certificate" | Fair: nobody reads a certificate **and** a cron line, but [pc.place](https://pc.place/guides/lets-encrypt-64-day-certificates) answers the question for common schedules and [one decoder](https://ajayautade.com/tools/ssl-certificate-decoder) has a planner | 14 | 0.2 / 1.0 / 5.0 | 2 · 1 · 0.5 · 2 | **0.071** | Under 10 KB [E]. 5 pages. Dates change about once a year | Medium: must say what it cannot know, such as the Certbot version |
| 34 | 21 | not in this goal | Addition or repair | Embed our tools in other pages (planned in October) | No figure found. None of [seven sites](../research/2027-01/competitors.md) had an embed button | Does not apply | 20 | 0.3 / 1.4 / 6.9 | B, 42 pages | **0.069** | 42 small pages more. A new frame rule in `public/_headers` | Medium: needs the founder's decision and a safety check |
| 36 | 22 | on paper | New tool ★ | New page: Prometheus alert rule tests | [3 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=promtool%20test%20rules) for "promtool test rules" (2 on the subject), [13,709 views](https://stackoverflow.com/q/46589949) | Open: no browser page runs a test file. Freya's search and both of mine agree | 48 | 0.6 / 3.0 / 15 | 2 · 3 · 1 · 1 | **0.062** | **5.5 MB gzip or 3.8 MB Brotli, measured**, five times our largest file, loaded on first use. 5 pages. Update with each Prometheus release | High: size, and a Go program to maintain |
| 17 | 23 | to build | Addition or repair | Certificate decoder: show the message that curl, Go, Node, Java and Chrome print for a wrong host name | [9 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=ssl%20no%20alternative%20certificate%20subject%20name%20matches%20target%20host%20name) for "ssl no alternative certificate subject name matches target host name", [261,656 views](https://stackoverflow.com/q/14262986) for Node | Fair: [sslglance](https://sslglance.me/err-cert-common-name-invalid) lists what other clients say, [kirkdiamond](https://kirkdiamond.com/tools/chain) prints the errors of 13 clients for a chain | 8 | 0.1 / 0.5 / 2.5 | 3 · 1 · 0.25 · 1 | **0.062** | Under 3 KB [E]. 5 pages. Messages change with new versions | Low. Do it after the post, which collects the real messages. Same visitors as the post, so only a quarter is counted |
| 3 | 24 | to build | Refreshed article | Refresh: `github-actions-if-condition-always-true`, with the FAQ of the expression tester | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=github%20actions%20if%20condition) for "github actions if condition" | Crowded: five sites have it right, such as [RunsOn](https://runs-on.com/github-actions/conditions) and [Latchkey](https://latchkey.dev/learn/github-actions/github-actions-if-condition-string-always-runs). Ours appears beside them with the mistake | 5 | 0.06 / 0.3 / 1.5 | 3 · 0.3 · 0.5 · 1 | **0.059** | 5 pages, 5 FAQ texts | Low. It teaches the opposite of GitHub's rule today |
| 16 | 25 | to build | Addition or repair | Chmod calculator: umask | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=umask) for "umask", [116,886 views](https://stackoverflow.com/q/13268796) | Crowded: ten calculators, such as [ittoolforge](https://ittoolforge.com/en/tools/umask-calculator) | 5 | 0.06 / 0.3 / 1.5 | 3 · 0.3 · 0.5 · 1 | **0.059** | None. 5 pages | Low |
| 4 | 26 | to build | New article | Post: YAML "mapping values are not allowed" | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=mapping%20values%20are%20not%20allowed%20in%20this%20context) for "mapping values are not allowed in this context", [407,844 views](https://stackoverflow.com/q/56612042) | Crowded: six recent pages explain it, such as [abacktools](https://abacktools.com/blog/yaml-mapping-values-are-not-allowed-here) and [honestkit](https://honestkit.github.io/guides/yaml-mapping-values-are-not-allowed-here) | 12 | 0.1 / 0.6 / 3.0 | 3 · 0.3 · 1 · 1 | **0.049** | None to download. 5 pages | **Needs the repair JY2 first** (3 h, counted): the tool reads `{{ }}` wrongly |
| 20 | 27 | to build | Addition or repair | Base64: read a whole Kubernetes Secret, and say when Kubernetes refuses a value (N1) | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=kubernetes%20secret%20decode) for "kubernetes secret decode", [232,745 views](https://stackoverflow.com/q/53394973) on the encoding error | Crowded: ten decoders. [FlowStack](https://flowstacktools.com/tools/kubernetes-secret-decoder) also takes lists and several documents | 7 | 0.06 / 0.3 / 1.5 | 3 · 0.3 · 0.5 · 1 | **0.042** | None. 5 pages | Medium: real secrets. Nothing may be stored or put in a link |
| 39 | 28 | not in this goal | New tool | New page: minimum `GITHUB_TOKEN` permissions from a pasted workflow | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=github%20token%20permissions) for "github token permissions"; [0 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=github%20actions%20permissions%20calculator) for "github actions permissions calculator" | Fair: [StepSecurity](https://app.stepsecurity.io/secureworkflow) does it with [a server program](https://github.com/step-security/secure-repo) (AGPL-3.0). [Latchkey](http://latchkey.dev/learn/ci-security/github-actions-permissions-builder) and two more build it from ticked tasks | 24 | 0.2 / 1.0 / 5.0 | 2 · 1 · 1 · 1 | **0.041** | Small. 5 pages. A hand-kept table of actions | High: a missing permission breaks a release |
| 35 | 29 | not in this goal | Addition or repair | AWS policy generator: far more services, then the post about Amazon's closing | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=aws%20policy%20generator) for "aws policy generator"; [0 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=aws%20policy%20generator%20retired) for "aws policy generator retired". [Amazon's date](https://awspolicygen.s3.amazonaws.com/assets/policygen-new.js): 2027-03-31 | Crowded for the tool: ten generators, one with [457 services](https://iampolicygenerator.com/). Nothing came up on Amazon's closing | 49 | 0.4 / 1.9 / 9.6 | 3 · 0.3 · 0.5 · 2 + 1 · 2 · 1 · 2 | **0.039** | 263 KB, one small file per service. 5 pages. Renew the list every quarter | High: unclear licence of Amazon's list, and a fixed date |
| 40 | 30 | not in this goal | New tool | New page: ignore-file tester | [4 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=gitignore%20tester) for "gitignore tester" (3 on the subject), [1,105,367 views](https://stackoverflow.com/q/25436312) | Crowded: four testers on the first page; Stack127 is right on 11 of 11 (Freya) | 16 | 0.1 / 0.6 / 3.0 | 3 · 0.3 · 1 · 1 | **0.037** | 4 KB. 5 pages | Medium: people want the answer, not a tool [O] |
| 41 | 31 | not in this goal | Addition or repair | Certificate decoder: certificate requests (CSR) | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=csr%20decoder) for "csr decoder" | Crowded: PowerDMARC, SSLTrust, Teleport and more, several in the browser | 8 | 0.06 / 0.3 / 1.5 | 3 · 0.3 · 0.5 · 1 | **0.037** | Small. 5 pages | Low |
| 11 | 32 | to build | Addition or repair | Subnet splitter: print the `cidrsubnet()` line for each block | [3 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=terraform%20cidrsubnet) for "terraform cidrsubnet", [15,113 views](https://stackoverflow.com/q/63171356) | Crowded: six tools, such as [subnetexpert](https://subnetexpert.com/terraform-cidrsubnet-calculator) and [cidrsubnet.com](https://cidrsubnet.com/cidrsubnet.html) | 4 | 0.03 / 0.1 / 0.7 | 2 · 0.3 · 0.5 · 1 | **0.037** | None. 5 pages | Low. `src/lib/ip-core.ts` has the sums |
| 15 | 33 | on paper | New tool | New page: grok debugger, on the regex tester's code | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=grok%20debugger) for "grok debugger", [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=grok%20pattern) for "grok pattern", [71,101 views](https://stackoverflow.com/q/20849583) | Crowded: at least eight. [Logit.io](https://logit.io/tools/grok-debugger) was right on all eight of my cases and sends nothing; [BitSentry](https://bitsentry.ai/tools/grok-pattern-tester) failed four of seven | 20 | 0.1 / 0.6 / 3.0 | 3 · 0.3 · 1 · 1 | **0.030** | 36 KB, measured (16 KB patterns, 20 KB library). 5 pages. Check the files once a year | Medium: Logit.io leaves little to do better. xAI's Grok muddies the word |
| 42 | 34 | not in this goal | New tool | New page: nginx location tester | [7 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=nginx%20location%20tester) for "nginx location tester", [92,011 views](https://stackoverflow.com/q/5239131) | Crowded: DevToolLab and GetPageSpeed appear; ToolNinja is right on nine of nine (Freya) | 20 | 0.1 / 0.6 / 3.0 | 3 · 0.3 · 1 · 1 | **0.030** | Small. 5 pages | Medium: nothing left to do better |
| 26 | 35 | to build | Refreshed article | Refresh: `github-actions-workflow-not-triggering-filters`, with its diagram | [9 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=github%20actions%20workflow%20not%20triggering) for "github actions workflow not triggering" (3 on the subject) | Crowded: our post comes first after GitHub, but at least six newer guides cover more causes, such as [devtoolhub](https://devtoolhub.com/github-actions-workflow-not-triggering) | 5 | 0.03 / 0.1 / 0.7 | 2 · 0.3 · 0.5 · 1 | **0.030** | 5 pages, 1 drawing | Low |
| 30 | 36 | not in this goal | Addition or repair | Public comparison: our tools against the official programs | No figure found. December rank 49 | Fair: [crontabsheet](https://crontabsheet.com/tools/verified.html) publishes such a page, and [Aarrange](https://aarrange.com/scoreboard) tests other people's tools | 12 | 0.07 / 0.3 / 1.7 | 1 · 1 · 1 · 1 | **0.028** | 1 page. Run again at each release | Medium: it also shows our faults |
| 12 | 37 | to build | Addition or repair | Actions validator: warn about retired and retiring runner names, with the date | [Runner issue #14254](https://github.com/actions/runner-images/issues/14254), open; [4 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=ubuntu%2022.04%20github%20actions) for "ubuntu 22.04 github actions" (2 on the subject) | Crowded: [versyka](https://www.versyka.com/github-actions-deprecations/ubuntu-22-04), [DevOpsHacks](https://devopshacks.dev/tools/github-actions-workflow-validator), another scanner page and several command-line checkers | 4 | 0.02 / 0.1 / 0.5 | 1 · 0.3 · 0.5 · 2 | **0.025** | None. 5 message files | Low. Worth doing because our answer is incomplete, not for visitors. `ubuntu-22.04` stops on 2027-04-17 |
| 43 | 38 | not in this goal | New tool | New page: Docker Compose validator | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=docker%20compose%20validator) for "docker compose validator", [165,390 views](https://stackoverflow.com/q/29225972) | Crowded: at least six browser tools; DevOpsHacks found four of four faults (Freya) | 24 | 0.1 / 0.6 / 3.0 | 3 · 0.3 · 1 · 1 | **0.025** | 13 KB + 33 KB. 5 pages. Schema changes a few times a year | Medium |
| 25 | 39 | not in this goal | Addition or repair ★ | Alertmanager route tester: week calendar, who is paged when | [5 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=alertmanager%20time%20intervals) for "alertmanager time intervals", [5 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=grafana%20mute%20timing) for "grafana mute timing" (4 on the subject) | Weak: no week view came up in two searches. [alertclock](https://github.com/swapnesia/alertclock) checks one moment | 14 | 0.07 / 0.3 / 1.7 | 1 · 2 · 0.5 · 1 | **0.024** | Under 10 KB [E]. 5 pages | Medium: repair the tester's known faults first |
| 44 | 40 | not in this goal | Addition or repair | Cron tester: Quartz and EventBridge | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=quartz%20cron%20generator) for "quartz cron generator", [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=aws%20cron%20generator) for "aws cron generator" | Crowded: more than ten generators | 14 | 0.06 / 0.3 / 1.5 | 3 · 0.3 · 0.5 · 1 | **0.021** | Small. 5 pages | Low |
| 45 | 41 | not in this goal | Addition or repair | Docker run converter: repair the GPU, memory and limit options (December B4) | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=docker%20run%20to%20compose) for "docker run to compose", [75,336 views](https://stackoverflow.com/q/49984686) | Crowded: ZAP-Hosting, Flavio Copes, Korben, W3Schools, Composerize | 14 | 0.06 / 0.3 / 1.5 | 3 · 0.3 · 0.5 · 1 | **0.021** | None. 5 pages | Low. Brings few visitors, but the tool is wrong today: repair it anyway |
| 46 | 42 | not in this goal | New tool | New page: full Terraform expression tester | [1 suggestion](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=terraform%20console%20online) for "terraform console online", [15,113 views](https://stackoverflow.com/q/63171356) | Fair: DevOpsHacks lacks three of twelve functions tried (Freya); [Coddy](https://coddy.tech/playground/terraform) evaluates whole files in a simulated cloud | 48 | 0.2 / 1.0 / 5.0 | 2 · 1 · 1 · 1 | **0.021** | **2.1 MB**, loaded on first use. 5 pages | High: size for little demand |
| 37 | 43 | not in this goal | New tool | New page: Alertmanager message preview | [6 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=alertmanager%20email%20template) for "alertmanager email template", [38,090 views](https://stackoverflow.com/q/62672730) on several Slack channels; [0 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=alertmanager%20template%20preview) for "alertmanager template preview" | Weak: manuals and one mailing list. amlint shows Slack only and did not appear | 32 | 0.1 / 0.7 / 3.3 | 1 · 2 · 1 · 1 | **0.021** | **2.1 MB**, loaded on first use. 5 pages. Update with each release | High: size; amlint may add email |
| 47 | 44 | not in this goal | New tool | New page: Kubernetes manifest validator | [8 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=kubernetes%20yaml%20validator) for "kubernetes yaml validator", [100,726 views](https://stackoverflow.com/q/52097238) | Crowded: FOSSA, Aback and others appear; ToolEnhancer found every fault (Freya) | 32 | 0.1 / 0.6 / 3.0 | 3 · 0.3 · 1 · 1 | **0.019** | 218 KB for each Kubernetes version. 5 pages. Three versions a year | Medium |
| 38 | 45 | not in this goal | New tool | New page: OpenTelemetry Collector config check | [2 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=otel%20config%20validator) for "otel config validator", [21,863 views](https://stackoverflow.com/q/63485673) | Weak: OTelBin, [OTelStarter](https://otelstarter.com/doctor) and four more check structure, hardly any fields; the [exact one](https://www.ollystack.com/validate) runs the real program on its server | 36 | 0.1 / 0.7 / 3.3 | 1 · 2 · 1 · 1 | **0.018** | About 65 KB. 5 pages. Fields change every two weeks [O] | High: upkeep |
| 48 | 46 | not in this goal | New tool | New page: Helm template tester | [9 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=helm%20template%20tester) for "helm template tester" (7 on the subject), [87,264 views](https://stackoverflow.com/q/57475521) | Crowded for quality: two working tools. Hardly any of them appears in the results | 48 | 0.1 / 0.6 / 3.0 | 3 · 0.3 · 1 · 1 | **0.012** | **7.7 MB** with Helm's own code. 5 pages | High: size |
| 21 | 47 | on paper | New tool | New page: one schedule on five schedulers when the clocks change | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=cron%20timezone) for "cron timezone", [9 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=cron%20daylight%20saving) for "cron daylight saving", [58,634 views](https://stackoverflow.com/q/13195999) | Crowded: [crontabsheet](https://crontabsheet.com/tools/cron-dst-checker.html) does exactly this for six schedulers, and [Devsly](https://devsly.io/dev/cron-studio) for five dialects. Both tested against the real programs | 24 | 0.06 / 0.3 / 1.5 | 2 · 0.3 · 1 · 1 | **0.012** | Under 15 KB [E]. 5 pages. Check five manuals twice a year | High: our results equal theirs, so we would add nothing but languages. Kubernetes is now tested through its library |
| 22 | 48 | on paper | Addition or repair | jq playground: show the result after each pipe step (**large mode**) | [6 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=jq%20playground) for "jq playground", [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=jq%20pipe) for "jq pipe" | Crowded: [geekychris](https://geekychris.github.io/tools/jq) does exactly this with the real jq 1.8.2; [learnjq](https://learnjq.dev/), [jqtrace](https://jq.dambox.ch/debugger) and two more come close | 12 | 0.03 / 0.1 / 0.7 | 2 · 0.3 · 0.5 · 1 | **0.012** | None: jq is already there. 5 pages | Medium: `def`, `reduce` and `as` must not be cut in the wrong place |

**Not in the list:** repairs that bring no new visitors, such as raw backticks on 50 pages (18 on chmod, 13 on cron, 6 lessons, 13 others), the search inside the site, opening and saving files, and most faults in the tools files. Do them for the people who already come. Their lists are [site.md](../research/2027-01/site.md), [phone-keyboard-speed.md](../research/2027-01/phone-keyboard-speed.md) and the four tools files beside them. **A tool that gives a wrong answer should be repaired whatever its score.**

## Briefs for ranks 1 to 10

**1. jq "Cannot index array with string".** For people who filter JSON from kubectl, AWS or GitHub in a script. They search the error text, "jq select" and "jq playground". Elsewhere: four recent pages, one with all three shapes. Ours shows all three shapes (a missing `.[]`, a list inside a list, two kinds of output) with examples that open and run in the [jq playground](https://opscanopy.com/jq-playground/), which runs the real jq. Size: 9 h. Risk: assistants answer it without sending a visitor.

**2. Certificate name mismatch.** For people whose curl, Go program or browser refuses a server. They search the exact message of their client. Elsewhere: three guides with messages side by side, mostly without versions. Ours gives the version of each program and ends in the [certificate decoder](https://opscanopy.com/certificate-decoder/), which names the matching entry or says why none matches. Size: 9 h. Risk: each message needs a real run and its version.

**3. Refresh the `if:` post.** For people whose step runs when it should not, or is skipped after a failure. The post says that an own `if:` removes the built-in `success()`. GitHub's [documentation](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions) says the opposite. Our page appears in searches next to five that have it right. The ready text is in [blog-facts.md](../research/2027-01/blog-facts.md). Size: 5 h. Risk: the copy on dev.to stays wrong until the founder corrects it.

**4. YAML "mapping values are not allowed".** For people who edit Compose, GitLab, Ansible or Kubernetes files. Elsewhere: six recent guides, so this post has the hardest field of the four. Ours names the two causes, a second colon and wrong indentation, and the [converter](https://opscanopy.com/json-yaml-converter/) shows line and column. Size: 9 h and 3 h for the repair. Risk: today `image: {{ .Values.image }}` becomes `"[object Object]": null` without a warning (JY2, run again by me [M]).

**5. Refresh the ignore-file post.** For security teams with Trivy, Grype, Snyk and OSV-Scanner. It says that Trivy has no expiry date. It has two: `exp:` in the plain file and [`expired_at`](https://trivy.dev/docs/dev/configuration/filtering/) in the YAML file. No other comparison of the four came up in two searches. Size: 6 h with the diagram. Risk: low.

**6. Refresh the "unknown authority" post.** For people who pull from a private registry. Seven corrections are ready. English only, so it is cheap. Size: 3 h. Risk: Google has never read the page; it needs links from our pages.

**7. Accept a mask alone.** For people who have `255.255.255.0` and need `/24`. Today the [subnet calculator](https://opscanopy.com/subnet-calculator/) answers "/32, 1 host" [M]. Elsewhere: at least nine converters. It is a repair of a misleading answer, not a way to win the search. Size: 3 h. Risk: `255.255.255.0` is also a valid address, so the page must say how it read it.

**8. Words our pages never say.** Visitors type the error message; our pages solve it but do not name it. The 20 phrases and places are in keywords.md. Start with the six error messages. Size: 14 h in five languages. Risk: FAQ text is also structured data, so the brief must name the change.

**9. Refresh the two Compose posts.** For people who move from `docker run` to a file. Two samples fail today. Size: 5 h. Risk: the second post leads to a tool with known faults (B4), so avoid GPU and memory examples until it is repaired.

**10. Refresh the time-zone post.** For people whose workflow runs at the wrong hour. GitHub accepts a `timezone` key since March 2026; our post and three cron pages still say UTC only. Twelve other pages know it. Size: 4 h. Only the description changes (T1); title and address stay. Clocks change on 14 March (USA) and 28 March (EU).

## How weak are today's results?

Two services, both on 2027-01-01: **Claude's web search** (US, standard mode) and **Parallel Search**. **Neither shows Google's or Bing's real order.** The second found far more small tool sites. The links are in the table above; here is what remains open for us.

| Rank | Phrase | First search | Second search | What is still missing |
|---|---|---|---|---|
| 1 | jq cannot index array with string | Weak | Four good pages | Examples that run on the same page |
| 2 | x509 certificate is valid for, not | Weak | Three comparisons | The version of each program next to its message |
| 3 | github actions if condition always true | Weak | Five good sites | Nothing |
| 4 | mapping values are not allowed | Weak | Six good pages | A page that handles Helm's braces. Ours will after JY2 |
| 5 | trivyignore grype expiration | Weak | Our own pages first | A comparison with correct expiry rules |
| 6 | x509 signed by unknown authority | Fair | Six good pages | Go programs, BuildKit and Podman on one page |
| 7 | subnet mask to cidr | Fair | Nine tools | Nothing for one mask |
| 9 | docker run vs docker compose | Fair | Four good articles | Little |
| 10 | github actions cron timezone | Fair | Twelve pages | A tested answer for the repeated hour in autumn |
| 11 | terraform cidrsubnet calculator | Weak | Six tools | A plan, the way back and IPv6 in one tool |
| 12 | ubuntu-22.04 runner deprecated | Open | At least five checkers | Nothing |
| 13 | let's encrypt 64 day cron renew | Fair | Four pages with sums | A check of your own line against your own certificate |
| 14 | the same, as a tool | Open | Planners and tables | The same |
| 15 | grok debugger | Weak | At least eight tools | Logstash's own odd cases, such as dropped empty fields |
| 16 | umask calculator | Fair | Ten tools | Nothing |
| 17 | certificate name error by client | Open | Two near tools | A certificate that is not yet live, with no connection |
| 18 | unrecognized named-value env | Weak | Four pages | A full table of what is allowed where |
| 19 | gemma 4 31b, qwen3.6 35b vram | Crowded | Not repeated | Agreement: figures differ up to five times |
| 20 | kubernetes secret decode online | Fair | Ten tools | Strict base64 rules; Helm's release Secrets |
| 21 | cron daylight saving time | Open | Two complete tools, six near ones | A real run on GitHub and EventBridge |
| 22 | jq, output of each step | Open | One exact match, four near | A filter with `def`, `label` or `reduce` explained right |
| 23 | ranges only allowed for vector selectors | Fair | Four answers | A tool that says it. Ours will after N6 |
| 26 | github actions workflow not triggering | Not searched | Six newer guides | Nothing |
| 27 | loki alert rule test | Open | Only our pages, and RuleLens | – |
| 30 | tools compared with the official program | Open | Two sites | – |
| 35 | aws policy generator | Fair | Ten generators | An article on Amazon's closing |
| 36 | promtool test rules online | Open | Still nobody | **The whole tool** |
| 37 | alertmanager template preview | Weak | No hosted one | The tool; few search it |
| 38 | otel config validator | Weak | Six that check structure only | Field names, without sending the file away |
| 39 | github token permissions | Fair | Three builders | The same from a pasted workflow, in the browser |
| 46 | terraform console online | Fair | Two evaluators | All functions |

**Worth noticing:** for two phrases the copy of our post on dev.to came first and our own page did not appear. I opened both copies: they carry the same mistakes. Correcting them is the founder's job, since we do not post.

## Busy or open? Nikhil and Freya, decided

Nikhil ranks by what people type, Freya by what is missing. Both are right about their half. The score joins them, and for a site with almost no links the openness decides. [O] The second search makes Freya's point stronger: almost every field with many searches is taken.

| Idea | Decision | Evidence | What would change my mind |
|---|---|---|---|
| Docker Compose validator | **Not now** (rank 43) | Demand 3, but at least six browser tools; DevOpsHacks found four of four faults | Bing Webmaster Tools shows searches for it that reach our converter, or DevOpsHacks asks for an account. Of the five, build this one first |
| Kubernetes manifest validator | **No** (rank 47) | ToolEnhancer found more than kubeconform. 218 KB for each version, three versions a year | The same two signs, and someone who owns the yearly updates |
| nginx location tester | **No** (rank 42) | ToolNinja right on nine of nine; GetPageSpeed offers one too | A case that ToolNinja gets wrong |
| Helm template tester | **No** (rank 48) | 7.7 MB, and two tools work. They hardly appear in the results, which is the one argument for it | A much smaller engine with Helm's functions |
| Ignore-file tester | **No** (rank 40) | Most views of all, but 3 fitting suggestions: people want an answer. Four testers on the first page | 5 or more suggestions for "tester" phrases |
| Prometheus alert rule tests | **Yes, fifth** (rank 36) | The only one with no browser rival. Demand 2, 5.5 MB gzip, 48 h | promql-rs becomes complete and small: then it moves up. A rival appears: then drop it |
| OpenTelemetry Collector check | **Not now** (rank 38) | Rivals miss wrong fields, but 2 suggestions for the tool give demand 1, and the fields change often | 5 suggestions, or the project publishes strict schemas. No longer the reserve |
| Terraform expressions | **Small part yes, as a service to visitors** (rank 11), **full tester no** (rank 46) | One line costs 4 h. The full tester needs 2.1 MB and DevOpsHacks covers most | Searches arriving at the splitter with "cidrsubnet" |

### Demand that competitors.md left open

Same method as keywords.md, 2027-01-01. [M]

| Idea | Suggestions | Demand score |
|---|---|---|
| Alertmanager message preview | [6 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=alertmanager%20email%20template) for "alertmanager email template"; [1 suggestion](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=alertmanager%20slack%20template) for "alertmanager slack template"; [0 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=alertmanager%20template%20preview) for "alertmanager template preview"; [38,090 views](https://stackoverflow.com/q/62672730) | 1: nobody types the tool |
| Grok | [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=grok%20debugger) for "grok debugger"; [10 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=logstash%20grok%20pattern) for "logstash grok pattern"; [5 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=grok%20pattern%20online) for "grok pattern online"; [71,101 views](https://stackoverflow.com/q/20849583) | 3, higher than in December |
| `prometheus.yml` check | [2 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=prometheus.yml%20validator) for "prometheus.yml validator" | 1 |
| GitLab `rules:` tester | [2 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=gitlab%20ci%20rules%20tester) for "gitlab ci rules tester"; [35,044 views](https://stackoverflow.com/q/62101731) | 1, for the same reason |

### Where the files disagree

- **Grok:** Freya wants it inside the regex tester. I propose its own page on the same code: people search "grok debugger", and a tab has no title of its own. Logit.io weakens the case for both.
- **AWS services:** December had them at rank 3. Here they are rank 35, place 29. They cost about 49 h, and ten free generators exist, some with more than 400 services. If the founder wants to catch the closing on 31 March, the work must start now, after the licence question is answered.
- **Links or posts first:** Rafael puts links and corrections before new posts, Nikhil the posts. The score gives a mix: corrections of the busiest posts, then new posts. Every new post needs at least two links from older pages (Rafael's row 3).
- **Order of repairs:** Elena sorts posts by how wrong they are, I by visitors. She starts with the `if:` post; by visitors it is now eighth. Follow her: a post that teaches the opposite of the truth comes first.
- **Gemma 4 memory:** [tools-containers-ai.md](../research/2027-01/tools-containers-ai.md) estimates 5.78 GiB for a 32K context. [openclawdc](https://openclawdc.com/calculator/?machine=gpu&vram=24) says 3.67 GiB, because some layers store less. Settle this before rank 19.

## Features nobody offers

My first version listed seven. Two searches later, **three** stand. "None found" is still not proof. All work on static pages and send nothing.

| Rank | Feature | Stands? | What exists |
|---|---|---|---|
| 14 | Paste a certificate and a cron line: renewed in time at 90, 64 and 45 days? | **Yes, narrowly** | Planners without a schedule, tables of common schedules ([pc.place](https://pc.place/guides/lets-encrypt-64-day-certificates)) |
| 36 | Run a Prometheus rule test file in the browser | **Yes** | Checkers of the rules only; [promtool in WebAssembly](https://www.josherich.me/short/prometheus-promtool-wasm) without tests |
| 25 | A week with the hours in which each Alertmanager route is silent | **Yes** | [alertclock](https://github.com/swapnesia/alertclock) for one moment. A Grafana developer named it as [an idea](https://github.com/grafana/grafana/pull/68813) in 2023 |
| 21 | One schedule on five schedulers when the clocks change | No | [crontabsheet](https://crontabsheet.com/tools/cron-dst-checker.html), [Devsly](https://devsly.io/dev/cron-studio) |
| 22 | The value after each step of a jq filter | No | [geekychris](https://geekychris.github.io/tools/jq), [learnjq](https://learnjq.dev/), [jqtrace](https://jq.dambox.ch/debugger) |
| 12 | The day when a runner in your workflow stops | No | [versyka](https://www.versyka.com/github-actions-deprecations/ubuntu-22-04) and others |
| 17 | The message each client prints for a wrong host name | Partly | [sslglance](https://sslglance.me/err-cert-common-name-invalid) needs a live host; ours works from a pasted certificate |
| 30 | Our answers next to the official program's | No | [crontabsheet](https://crontabsheet.com/tools/verified.html), [Aarrange](https://aarrange.com/scoreboard) |

**Two finds worth acting on:**

- **[Aarrange](https://aarrange.com/scoreboard/jq) tests other people's tools** in public, eight jq playgrounds among them. Ours is not listed. If it ever is, it will be judged on right answers and on whether text leaves the page, which suits us.
- **[RuleLens](https://rulelens.app)** tests Loki rules in the browser since December, with a paid version. It is the first rival of our `/loki-alert-rule-tester/`. Somebody should compare the two.

## The choices

### Five tools, in this order

The order is the one the founder read. Number 1 is being built; 2 to 5 have a full brief in [new-tools.md](new-tools.md). **By the corrected score only numbers 1 and 5 would still be chosen.**

1. **Renewal check in the certificate decoder** (rank 14, large mode, 14 h). Asks for a certificate and a rule: a cron line, "N days before the end" or "N days after issue". Shows each run with the days left. Example from our own code [M]: `0 3 1 */2 *` leaves 59 to 62 days between runs, so a 64-day certificate has 2 to 5 days to spare. Ready before 2027-02-10 if possible, at the latest before the [100-day limit](https://knowledge.digicert.com/alerts/public-tls-certificates-199-day-validity) of 2027-03-15.
2. **Grok debugger** (rank 15, new page, 20 h). The busiest phrase of the four, but Logit.io is free, private and right. Place 33 now.
3. **One schedule on five schedulers** (rank 21, new page, 24 h). Two rivals do exactly this and agree with my own runs. Better as one line in our cron tester. Place 47 now.
4. **Steps in the jq playground** (rank 22, large mode, 12 h). No new download. One rival does exactly this. Good for the visitors we have, not for new ones. Place 48 now.
5. **Prometheus alert rule tests** (rank 36, new page, 48 h). Still an open field, and the best of the four on paper by score. 5.5 MB gzip and a Go program to look after. Place 22 now.

**First reserve: the week calendar** (rank 25, 14 h). Score 0.024, place 39. Reasons: nobody offers it, it downloads nothing new, and our route tester already reads the same file. Three ideas that score a little higher, ranks 39, 40 and 42, have a rival that already does the whole job. The repairs of the route tester must come first. Smaller than a tool, but better by score: IP range to CIDR and UUID version 7 (ranks 32 and 33, 4 h each).

### Three posts

Nikhil's three were confirmed, one with a condition, and the founder added a fourth. The second search found more good pages for all four, so they need what the others lack (see the table of results).

1. **jq "Cannot index array with string"**: confirmed. 10 suggestions, [200,780 views](https://stackoverflow.com/q/34543829), and the playground runs the real jq 1.8.2.
2. **Certificate name mismatch**: confirmed. I ran five host names through our code, among them a wildcard, a name two levels deep and an IP address. All five answers are right. [M]
3. **YAML "mapping values are not allowed"**: confirmed, **after JY2 is repaired**. I ran the two main causes: both give the right line. [M] A Helm template gives a wrong result without a warning, and Helm users search this error too.

4. **64-day certificates** (rank 13): added by the founder, and now level with the first two. It leads to the certificate decoder and the cron tester, and both are right today [M]. Publish it in January or not at all.

### Posts to refresh first, by expected visitors

No report records visits for a single post, so this order rests on demand and openness. [E] **All of these are built in this goal**; a false sentence is corrected whatever its place.

| Order | Post | Visits a month, middle [E] | Hours [E] | Why |
|---|---|---|---|---|
| 1 | `unifying-cve-ignore-files`, with its diagram | 2.0 | 6 | It says Trivy has no expiry date; it has one |
| 2 | `docker-run-vs-compose` and `convert-docker-run-to-compose` | 1.3 | 5 | Two Compose samples fail today |
| 3 | `github-actions-security-misconfigurations` | 0.6 | 6 | Two samples are not valid YAML |
| 4 | `unit-testing-loki-alert-rules`, with its diagram | 0.5 | 5 | The sample fails in our own tool |
| 5 | `x509-certificate-signed-by-unknown-authority` | 0.3 | 3 | Google has never read this page |
| 6 | `kubernetes-oomkilled-exit-code-137` | 0.3 | 3 | Small corrections, and one serious one |
| 7 | `github-actions-cron-timezone-utc`, with description T1 and three cron pages | 0.3 | 4 | Only the description changes, as T1 says; the title stays |
| 8 | `github-actions-if-condition-always-true`, with the FAQ of the expression tester | 0.3 | 5 | It teaches the opposite of GitHub's rule today |
| 9 | `github-actions-workflow-not-triggering-filters`, with its diagram | 0.1 | 5 | Small corrections, and one serious one |

Not scored, because I have no demand figure or a weak one: `docker-build-failed-to-solve-exit-code-1` ([4 suggestions](https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=us&q=failed%20to%20solve%20exit%20code%201) for "failed to solve exit code 1") and `ipv6-subnet-calculator-ipcalc-sipcalc`, whose main command is wrong. Both are short repairs in English only. The other small corrections are in [blog-facts.md](../research/2027-01/blog-facts.md).

### Out of reach

Each needs something our rules exclude. None is recommended.

| Idea | Why not |
|---|---|
| Public API for our tools | Needs a server; the input would leave the browser |
| Check a live host's certificate by its name | A browser cannot read another site's certificate. Needs a server |
| DNS, WHOIS or certificate log lookups | Need an outside service; our pages may only talk to our own site |
| Mail or chat reminder before a certificate ends | Needs a server, a database and an address |
| Run the real Terraform, Collector or GitHub workflow | Needs a server; the whole file would be sent |
| Official GitLab check or `promtool` against the visitor's own system | Needs a token and a connection to that system |
| Test an AWS policy against a real account | Needs the visitor's AWS access |
| Load a repository or manifest by address | The page would contact another site on the visitor's behalf; `connect-src 'self'` forbids it |
| Send a test alert to Slack or PagerDuty | Sends the message and a secret address out |
| Saved work or test results across devices | Needs accounts and a database. Saving on the device is possible |
| Comments, ratings, public snippets | Need a database and somebody to watch them |
| Answers written by an AI model | Needs a paid service, and the input would leave the browser |
| Live prices for cloud or graphics cards | Needs a paid or outside source each day |

## What the founder can unlock

These are not ranked, since they need a login or a public post. They come before everything else in value. [O]

1. **Bing Webmaster Tools** (December rank 1). Bing is our largest known source, and it would show real searches. That replaces half of the guesses here.
2. **Search Console:** ask for indexing of the pages that changed, and of the GitHub Actions validator, which Google does not know.
3. **dev.to:** correct the two copies named above.

## After the release

- **Write down the expectation now:** the middle figure of each entry we build, with the release date.
- **Compare after 30, 60 and 90 days** with the weekly report: impressions, clicks, and visits by source. One line for each entry: promised, seen, difference.
- **Correct the factors, not the single entry.** If posts bring less than a fifth of the middle after 90 days, halve the base. If a dated entry does no better than others, drop the event factor.
- **Stop rule:** if none of the four posts is indexed by Google and none has a visit from Bing or an assistant after 90 days, write no further posts until the site has more links. [O]

## Not checked

- **Search volumes and the real order in Google or Bing.** No source was open to me.
- **Visits to single pages.** The reports do not hold them, so the refresh order is an estimate.
- **Hours.** All are my estimates; no teammate has confirmed them.
- **Ranks rated crowded in the first version** (19, 28, 29, 32, 33, 40 to 45, 47, 48) were not searched a second time. Their score cannot fall further.
- **Rivals' answers.** I tried real inputs in five tools. For the others I rely on Freya's tests, on the page's own text or on search excerpts.
- **Lighthouse** on the ranking pages: not run. Most rivals are small static pages, where speed is not what they lack.
- **GitHub, EventBridge and a real Kubernetes cluster** on the nights when the clocks change: see [new-tools.md](new-tools.md).
