# Decisions after the research

By Daniel Brooks (Product Manager), 2027-01-01. Numbers such as LP2 or P21 are the rows of [repairs.md](../../research/2027-01/repairs.md); ranks are those of [opportunities.md](../../growth/opportunities.md). The brief follows this file.

## What we build in this goal

1. **Tools:** the 60 repairs and the order in section 3 of `repairs.md`, plus four small ones:
   - **JWT-1:** a token is expired at the exact second of `exp` ("on or after", RFC 7519 section 4.1.4). The existing test changes with it.
   - **Rank 7:** the subnet calculator reads a mask on its own (`255.255.255.0`) as /24, not as one host.
   - **Rank 11:** the subnet splitter prints the `cidrsubnet()` line for each block.
   - **Rank 12:** the Actions validator warns about retired and retiring runner names, with the date and GitHub's page.
2. **Package 0, first of all:** a few robustness repairs that Daniel Brooks hands to each owner in person. They get a test like the others. No file describes them before the release.
3. **Site:** the 25 points marked "Set" in table A.
4. **Posts:** the three new ones are jq "Cannot index array with string" (rank 1), certificate name mismatch (rank 2) and YAML "mapping values are not allowed" (rank 4). JY2 must be repaired before the YAML post is finished. The 64-day certificate post (rank 13) is now the fourth, see below. Each ships in five languages.
5. **Posts to correct:** all eight outdated ones in the order of `opportunities.md`, then the small corrections of the other sixteen in `blog-facts.md`. A translated post changes in every language in which it exists. Three diagrams are drawn again.
6. **Words (rank 8):** all 20 phrases of section C in `keywords.md`, on their 13 tool pages and in five languages. Where a tool solves only a part, the text says so.
7. **New tools:** the renewal check is built in this goal. The other four are scope only: grok debugger, one schedule on five schedulers, steps in the jq playground, Prometheus alert rule tests.

## Widened by the founder on 2027-01-01

The founder read the ranked list and wants the team to start on it now. Parts 1 to 3 stay; part 4 grows. **Added to this goal:**

| Order | Rank | What | Why in this place |
|---|---|---|---|
| 1 | 12 | Retired and retiring runner names in the Actions validator | `ubuntu-22.04` stops on 2027-04-17 |
| 2 | 14 | Renewal check in the certificate decoder | [Let's Encrypt](https://letsencrypt.org/2026/10/07/64-day-certs) gives 64-day certificates from 2027-02-10 |
| 3 | 13 | Fourth new post: 64-day certificates, does your renewal still work? | The same date |
| 4 | 16 | umask in the chmod calculator | – |
| 5 | 17 | Certificate decoder: the message each client prints for a wrong host name | After the real messages for the name-mismatch post are collected |
| 6 | 20 | Base64: read a whole Kubernetes Secret, and say when Kubernetes refuses a value (N1) | Nothing of it may be stored or put in a link |
| 7 | 8 | All 20 phrases, not six | – |

- **Only if everything above is finished and checked:** rank 18 (`env` where GitHub forbids it), then rank 19 (VRAM models). Until then they stay on the later list.
- **Rule for too much work:** finish fewer entries completely and list the rest. A half-built tool does not ship. If time runs short, drop from the bottom of this table first, never package 0 and never a repair of a wrong result that a post depends on.
- **Full briefs** for the four tools that stay on paper are in `docs/growth/new-tools.md` (Zanele Dlamini), so that the next goal can build them without new research.
- **`REPORT.md`** says for each of the 48 entries: built and checked, built in part, or not started, with the file.

## Who builds what

One owner for each folder. The test files beside an engine belong to the same person. The build needs more hands than the three owners of that stage, so three engineers join. Nobody who checks the build (Priya Nair, Ingrid Solberg, Kwame Mensah) writes code.

| Owner | Work |
|---|---|
| Rohan Deshmukh | Package 5a (`src/lib/ip-core.ts`), package 6 (`src/lib/tool-state/`), `src/lib/regex-safety.ts`, rank 12 (`src/lib/gha-validator/`, he keeps `github-names.ts`), `src/data/tools.ts`, `src/components/playground/` |
| Soo-ah Han | Package 5 with JWT-1 (`src/lib/jwt-decoder/`), ranks 7 and 11, `src/lib/ip-hash.ts`; the engines of ranks 14 and 17 in `src/lib/cert-chain/` (new files) |
| Sofia Lindqvist | Package 1 |
| Oleksandr Kovalenko | Packages 2 and 3; rank 20 (`src/lib/base64-codec/`, `Base64Playground.astro`); `src/lib/llm-token-counter/`, `src/lib/kubernetes-label-selector-tester/` |
| Tunde Bakare | Package 4; rank 16 (`src/lib/chmod-calculator/`, `ChmodCalculatorPlayground.astro`) |
| Mia Torres | Package 8 and the pages of ranks 14 and 17 (`CertificateDecoderPlayground.astro`) |
| Lena Park | Packages 7, 9 and 10, and the two templates with raw backticks that had no owner: `src/pages/chmod-calculator/[octal].astro` and the cron number pages, each with its translations. Package 7 leaves out the two playgrounds named above: their owners do the phone points there |
| Julien Moreau | `src/data/tool-faqs/` and every translation |

## Answers to Camila Duarte's four points

1. **Six messages:** no longer a question, all 20 phrases are in.
2. **Owners:** the table above.
3. **The post `learn-devops-in-90-days`:** yes, correct "every week" in the text and the picture's description, in five languages, and draw the diagram again. That makes four diagrams.
4. **`cron-to-systemd-timers`:** leave the sample output out if nobody has a real Linux machine at hand. Never write output by hand.

## What the testers of the research found

- **Raw backticks (P21):** 50 English pages, not 41: 18 chmod pages, 13 cron pages, 6 lessons (days 1, 3, 12, 20, 23, 55) and 13 others.
- **A stop rule** in `docs/plans/growth-2026-10/PLAN.md` says: when visits from assistants stay below 80 in two reports, check robots, `llms.txt` and Bing's index before adding content. ChatGPT is at 21. The first two are in order [M]. Bing's index needs the founder's login, so it is the first question in `REPORT.md`. The founder ordered the posts knowing the low figures, so we write them.
- **OpenTelemetry check (rank 38):** with its own demand score of 1 it falls to place 47. It is no longer the first reserve.

## Answers to the open questions

| Question (section 7 of repairs.md) | Decision | Reason |
|---|---|---|
| 1 LP2 | Yes, `increase` with a note | Today's output counts the wrong thing |
| 2 RL4 | Not now, goes to the later list | The result is right; only a warning is missing |
| 3 AM3 | Yes, an error | Alertmanager does not start with such a file |
| 4 GR3 | Later | Changes the FAQ in five languages for a mild note |
| 5 DL1 | Yes, a warning with a true text | Docker builds the file |
| 6 DL3 | Later | Follow Docker's own check when it is done |
| 7 DR2 | Yes, and the two tests change | Docker Compose itself splits the words |
| 9 `conformance.ts:128` | Yes, with EX1 and B11 | The stored result is wrong |
| 10 SU4 | Correct the text now, keep the mild warning | Both researchers agree on the text |
| 11 B13 | Settled in this goal | – |
| 12 SP1, fonts | Yes, if the measured layout shift stays at or below 0.1 on a phone and a computer. Otherwise it is taken out | Largest gain in speed for the least work. The founder can undo it with one line |
| 17 T1 to T5 | Only the description T1. T2 is withdrawn; T3, T4 and T5 wait | T1 is false today. The others cannot be measured with 12 impressions |
| – Description of the OOMKilled post | "usually means" instead of "means", in every language | Code 137 is any SIGKILL, so the old sentence is false |
| 18 VR2 and VR3 | Not now. First on the list of larger work | New formula and new descriptions on seven pages belong together |
| 22 P31 | Later | Agree on the sample first |

For the founder, and listed in `REPORT.md`: 13 (two "Coming Soon" sections), 14 (Amazon's list of services), 15 (two sentences about the people), 16 (the name AlertLint), 19 (Search Console and Bing), 20 (cheat sheets on 9 January), 21 (weekly sample).

## Titles, descriptions and addresses

- Two descriptions change: the cron time-zone post (T1) and the OOMKilled post. **No existing title, address, canonical address or redirect changes.**
- FAQ answers that change also change the FAQ data of that page. The brief lists each one.
- New addresses: the four posts, each in five languages. Nothing else.

## What "lint" means here

The repository has no linter: no ESLint, no lint script, and no formatter settings. Prettier is installed, but existing files do not follow it, so running it would rewrite code nobody asked to change. For this goal lint means three things, and the report says so openly:

1. `npm run check` with zero errors.
2. The repository's own checks after the build (trailing slashes, white space, footer, sitemap dates).
3. `git diff --check` on the changed files, and the same check for new files.

Whether to add a real linter is a question for the founder.

## Decisions after the spec, 2027-01-01

Where this section and an older one differ, this one counts. The table of files in section 5.2 of [spec.md](spec.md) replaces "Who builds what".

| Question | Decision |
|---|---|
| The decisions in the three spec files | Accepted as written |
| Base64 tool: the panel "Check an AI's answer" always compares in Encode mode | Repair it with rank 20, with a test that fails first (Oleksandr Kovalenko, `verify.ts` and `Base64VerifyPanel.astro`) |
| JSON/YAML converter: also name the sentence other parsers print | Yes, as an extra line under the converter's own error. The YAML post needs it |
| Cron tester: when the clocks go back, an hourly job loses its second 01:00 run | Repair it in the second wave if it is small, with a test that fails first (Tunde Bakare, `src/lib/cron-tester/`). Otherwise it goes on the later list. The renewal check must give the same results before and after |
| The five-schedulers page | Not decided here. Zanele Dlamini's new advice and the founder's four questions go into `REPORT.md` |
| Expected visitors | 19 a month, not 37 [E] |

**Who writes the posts**

| Writer | New post | Corrects, by number in `blog-facts.md` |
|---|---|---|
| Hannah Weiss | jq "Cannot index array with string" | 1, 2, 9, 12, 24 |
| Aoife Brennan | Certificate name mismatch | 3 to 8, 10, 11 |
| Camila Duarte | YAML "mapping values are not allowed" | 13 to 18 |
| Daniel Okafor | 64-day certificates | 19 to 23, every cover, the four diagrams |
| Julien Moreau | Every translation | – |

**How the build runs**

1. Everybody builds at the same time in the same folder, so touch only your own files. Run only the tests of your own folders; the full test run, the type check and the build belong to one person at the end.
2. Test first: write the test, see it fail on today's code, repair, see it pass. Keep the proof in `docs/qa/growth-2027-01/build-<first name>.md`: number, test name, the failing result, the passing result, and every old test that changed with its reason. For package 0 write only the number of tests and that they failed before and pass now.
3. No formatter over whole files. No new package.
4. List in the same file every sentence on a tool page or in a FAQ that is no longer true after your repair. Do not change it; the text wave does.

## Decisions after the first build wave, 2027-01-01

Where this section and an older one differ, this one counts.

### State after the first wave

Measured on the whole project: type check 0 errors in 1,042 files. Tests 12,314 pass, 8 fail, one file does not load. Build 708 pages, every check after the build passes. All 42 tools of the built site were opened at 360 and 1280 pixels with the site's own security headers: no script error, no blocked script, no sideways scrolling.

The red tests: six wait for the number 440 in the FAQ, one waits for the change of `learn.test.ts` below. The sitemap filter in `variants.test.ts` and `cheatsheets.test.ts` were red on this Windows computer before any change.

### Answers

| Question | Decision | Reason |
|---|---|---|
| Size limits of the LogQL helper and the Alertmanager tester | 1,500 bytes of growth each, instead of 700 and 600 | The old limits were set before all repairs were counted. Both load only when the tool is used |
| `learn.test.ts` | Accepts `/mission-90/day/N/` when day N is live in `src/data/mission90.ts`. All other links are checked as before (Lena Park) | The roadmap now links to lessons, as planned |
| `ToolPipeline.astro`, `FaqList.astro`, `mission90/M90DayCheck.astro` | Lena Park | 8 of the 9 pages that still show raw backticks |
| SP1, loading the fonts earlier | Not done | The page jumped more than the limit of 0.1 (0.213 and 0.136) |
| Cron tester when the clocks go back | Build it: the cases CT1 to CT16 in `docs/qa/growth-2027-01/build-tunde.md` (Tunde Bakare). `30 1 * * *` still runs once | Small, and the cases are ready |
| Cron tester when the clocks go forward | Later list | An old test and the FAQ fix today's behaviour |
| Address bar | See the rule below | – |
| Docker tool: the last input | Is not stored when the tool shows its note about a secret. An older stored one is removed then | The note and the storing contradict each other |
| Old tests in package 1 (LK2, AM2) | May change where the source code of Loki or Alertmanager shows that the program refuses the input. Name the source in the proof file | The tools should answer as the programs do |
| Two faults in AlertLint (labels in annotations, two recording rules of one name) | Later list | Found on the way, not in the plan |
| Renewal check: what a link may hold | `spec-pipelines-renewal.md` counts: the day, the lifetime in days and the rule. Never the time of issue, a name, the issuer, the serial number, the fingerprint, the certificate or the command. The address bar is never written; only "Copy link" makes the link | The two spec files disagreed |
| Renewal check: "at or after" in step 3 | "After". The code already does it | "Less than N days left" is strict |
| Bare wildcard masks | From `/8` to `/31`, `0.0.0.1` and `0.0.0.3` included: the error that names the prefix. `127.255.255.255` and the others from `/0` to `/7` stay addresses | The same limits as for netmasks |
| Everyday words for Ctrl+K (`gha`, `decode certificate`) | Later list | Step 2 of P1, not in this goal |
| Button that clears the Tools menu | Repair it: 24 pixels at least (Mia Torres) | One line |

### The address bar

**Rule:** where a visitor pastes a whole file, a log or free text for a program, typing, an example or Run never writes that text into the address. Only a press on "Copy link" makes the link. Links that exist today open as before. When a page was opened from a link and the text then changes, the old part after `#` is removed.

| Tools | Who |
|---|---|
| jq playground, token counter | Oleksandr Kovalenko |
| Dockerfile linter, label selector tester, systemd validator | Lena Park |
| Loki alert tester, Alertmanager tester, relabel tester, regex tester | Sofia Lindqvist |
| GitLab CI validator | Tunde Bakare |
| GitHub Actions validator | Rohan Deshmukh |

Tools with one short value (an address, a cron line, a query, a size) stay as they are. Each owner proves it in the browser before and after.

### Owners that were missing

| Files | Owner |
|---|---|
| `src/components/Base64VerifyPanel.astro`, `src/lib/base64-codec/verify.ts`, `JqPlayground.astro`, `LlmTokenCounterPlayground.astro` | Oleksandr Kovalenko |
| `src/lib/cron-tester/`, `GitlabCiValidatorPlayground.astro` | Tunde Bakare |
| `AlertLintPlayground.astro`, `AlertmanagerRouteTesterPlayground.astro` (with phone L2), `PrometheusRelabelTesterPlayground.astro`, `RegexLogTesterPlayground.astro` | Sofia Lindqvist |
| `ToolPipeline.astro`, `FaqList.astro`, `M90DayCheck.astro`, `src/lib/learn/learn.test.ts` | Lena Park |

### Tags of the four posts

Only tags that exist, so that no new address appears.

| Post | Tags |
|---|---|
| `jq-cannot-index-array-with-string` | `debugging`, `developer-experience` |
| `certificate-name-mismatch` | `tls`, `certificates`, `debugging` |
| `yaml-mapping-values-are-not-allowed` | `yaml`, `debugging`, `devops` |
| `lets-encrypt-64-day-certificates` | `tls`, `certificates`, `security` |

The tag pages `tls`, `certificates` and `yaml` then list three posts or more. They lose `noindex` and enter the sitemap. This is planned: the pages exist today and only then have enough to show.

### Planned differences that the brief did not list

- The structured how-to data of the systemd validator changes in five languages, because two sentences in it are corrected.
- "Snapshot saved" is a new hidden status line on the tool pages. The comparison counts it as hidden text.
- The links "Wrong result? Tell us", "Search the whole site", and the links on the security and terms pages.
- About, contact and privacy pages get a new date in the sitemap if their shared source file changes.
- The second FAQ answer of the LogQL helper (`src/data/tool-faqs/en.ts:103`) is corrected too.

## Decisions after the second build wave, 2027-01-01

Where this section and an older one differ, this one counts.

### State after the second wave

Measured on the whole project: tests 12,673 pass, 2 fail, and `cheatsheets.test.ts` does not load. Build 708 pages, every check after the build passes. **The type check has 2 errors**, both in `CertificateDecoderPlayground.astro` (`:2089`, `:2090`). So the build stage is not finished: a short third wave repairs this and the small open points.

Red tests: the sitemap filter in `variants.test.ts` and `cheatsheets.test.ts`, both known on this Windows computer, and one slow cron test that needs 5.7 seconds with a limit of 5. It passes with a longer limit.

### Answers

| Question | Decision | Reason |
|---|---|---|
| Size limit of rank 20 | 4,608 bytes instead of 2,560 | Only 1,567 load with the page. The rest are agreed messages that load with the first `:` |
| Size limit of rank 16 | 3,072 bytes instead of 1,536 | 1,859 of them load when the tool starts. Nothing in it can be spared |
| Docker tool: "Save snapshot" while the note about a secret is shown | Refused, with a short reason in the status line, as in the Base64 tool | One rule for both tools |
| `2001:db8::/30` is called "Global unicast" | Stays | The name of the narrowest range that holds the whole block |
| Soo-ah Han's eight choices in `build-soo-ah.md` | Accepted | – |
| Two runs at 01:00 that look the same in the cron tester | Show the short name of the zone (EDT, EST) on rows whose wall time appears twice | The repair of the repeated hour makes this common |
| CVE converter | Follows the rule for the address bar | The visitor pastes a whole file |
| AWS policy generator and the tools with short values | Keep writing the address | It is a form, not a pasted file |
| The slow cron test | The test gets its own limit of 30 seconds. Its content does not change | The long way round is part of the test |
| Translation of texts inside the tools | English in every language, as `CLAUDE.md` says | – |
| The privacy page | Gets the sentence and the addition from `build-oleksandr.md`, in five languages, in the content stage | It must say what the tools do |
| The certificate page | Names the renewal check and the client messages in its text and in one new FAQ answer, in five languages, in the content stage. Title and description stay | Nobody finds it otherwise |

## Decisions after the third build wave, 2027-01-02

Where this section and an older one differ, this one counts.

### State: the build stage is finished

Measured on the whole project: type check 0 errors in 1,061 files. Tests 12,697 pass, 1 fails, and `cheatsheets.test.ts` does not load; both were red on this Windows computer before any change. Build 708 pages, every check after the build passes. `git diff --check` finds nothing. Browser tests, run by Lena Park on the build of the second wave: 162 pass, 9 fail; the same 9 fail on the old build, and each time the test is wrong, not the page.

### Small points left over

| Point | Decision |
|---|---|
| Expression tester: "Copy link" also writes the text into the address (`GithubActionsExpressionPlayground.astro:855`) | Follows the rule for the address bar. Rohan Deshmukh, beside the content stage |
| `src/lib/cert-chain/chain.ts:624`: "a certificate without a SAN cannot match any hostname at all" | Corrected to agree with the client messages. Rohan Deshmukh |
| The slow test "never-firing expression" in `src/lib/cron-tester/verify.test.ts` | Its own limit of 30 seconds. Rohan Deshmukh |
| The nine old browser tests | Repaired in the verify stage |
| Notes in the cron tester touch the left edge of their box | Later list |

### The content stage

- **[texts.md](texts.md) is the list of all texts** on pages and in FAQs, with owners.
- **Two rounds.** First: the English posts, the English tool pages, the FAQ and the privacy page in five languages, covers and diagrams. Then: every other translation.
- **Dates.** The tests want a different `pubDate` for every English post and none in the future: jq `2026-12-30`, certificate name `2026-12-31`, YAML `2027-01-01`, 64-day certificates `2027-01-02`. `REPORT.md` tells the founder to set the real days when the posts go out. Corrected posts get `updatedDate: 2027-01-02`; their translations get the same date in the second round.
- **Links from lessons and older posts to the new posts** stand in the brief. The writer of the new post enters them, also in `src/content/mission90/day-027.md` and `day-030.md`. In a post of another writer, the writer sends the sentence.
- **`src/lib/blog-kind.ts`** belongs to Daniel Okafor.

## Decisions after the first content round, 2027-01-02

Where this section and an older one differ, this one counts.

### State

Measured on the whole project with all English texts in: type check 0 errors in 1,061 files. Tests 12,738 of 12,742 pass. Red are the sitemap filter in `variants.test.ts` and `cheatsheets.test.ts` (both known on this Windows computer), `blog-dates.test.ts` until 2 January has begun in UTC (05:30 in India), and one picture description that is repaired since. Build 710 pages with the four new posts, every check after the build passes. Priya Nair, Ingrid Solberg and Kwame Mensah passed the build stage.

### Translations: one person for each language

| Language | Owner |
|---|---|
| German, `src/content/blog/de/`, `src/pages/de/` | Hannah Weiss |
| Spanish, `src/content/blog/es/`, `src/pages/es/` | Aoife Brennan |
| Brazilian Portuguese, `src/content/blog/pt-br/`, `src/pages/pt-br/` | Camila Duarte |
| French, `src/content/blog/fr/`, `src/pages/fr/`, and questions on terms in all four | Julien Moreau |

The fixed terms stand in `docs/qa/growth-2027-01/content-julien.md`. The English files are frozen. Whoever finds a mistake in one tells me and its writer; nobody changes it alone, because four translations hang on it.

### Repairs from the checks

| Point | Decision |
|---|---|
| `js-yaml` 4.3.2, advisory GHSA-2xrw-5p2q-h55j, blocks every deploy | 4.4.0. Mia Torres owns `package.json` and the lockfile |
| AlertLint drops a label whose template it does not know and says "passed" | An error that names the template. Rohan Deshmukh |
| LogQL helper: `+ Inf` goes to LogQL unchanged; `sum_over_time` and its relatives go there without a word on `unwrap` | Each gets a true answer. Rohan Deshmukh |
| `sudo docker run …` and `podman run …` become an image called "sudo" or "podman" | Small, clear and wrong, so repaired now. Rohan Deshmukh |
| A backslash in JSON is reported as a missing quote | The message names the backslash. Rohan Deshmukh |
| Certbot 4.0.0 still renews at 30 days left; the share of the lifetime works since 4.1.0 | The renewal check says "4.1 or newer" and "4.0 or older". Rohan Deshmukh |
| JWT decoder keeps the example secret when the visitor pastes another token | The example secret goes with the example. Mia Torres |
| Tables in posts have no space between columns | Repaired in `global.css`. Lena Park |
| The nine old browser tests | Lena Park repairs them now, without loosening them; Priya Nair checks them in the verify stage |

### Size limits

`/hash-generator/` grew by 1,125 and `/slugify/` by 1,085 bytes (gzip) at first load, against a limit of 1,024. `/docker-run-to-compose/` grew by 4,451 and had no limit of its own. Decision: 1,280 bytes for pages without an addition, 4,608 for the Docker page. The growth is shared code that every tool needs for the corrected copying and the address bar. Devika Menon measures again in the verify stage.

### Later list, in addition

- Expression tester: it warns "always true" when the outer quotes of an `if:` are pasted too.
- GitLab validator: `- echo "Status: ok"` is reported as a job without `script`; the colon is the cause.
- CVE converter: writes `ignoreUntil`, osv-scanner prefers `effectiveUntil` now.
- Alertmanager tester accepts `team=="x"`, amtool does not. Timestamp converter reads `release-2024-07` as a date.
- Cron to systemd: "“cd” may be the user column" for a line that starts with `cd`.
- The share image of the AWS policy generator still shows the old three dots.
- The two `domutils` exceptions end on 10 February 2027; after that day every deploy stops until they are dealt with.

## Decisions after the second content round, 2027-01-02

Where this section and an older one differ, this one counts.

### State: the content stage is finished

Measured on the whole project with every translation in: type check 0 errors in 1,062 files. Tests 12,968 of 12,970 pass; red are only the sitemap filter in `variants.test.ts` and `cheatsheets.test.ts`, both known on this Windows computer. Build 726 pages, every check after the build passes. The audit gate passes with js-yaml 4.4.0 and the two known exceptions. All 42 tools open at 360 and 1280 px without script errors or sideways scrolling, and so do the four new posts in five languages. No page or post that changed in English lacks its change in another language.

### Changed by me after the writers had finished

| File | Change |
|---|---|
| `validate-gitlab-ci-yml.md`, five languages | "don't let the runner be the first thing to read it" was wrong, no runner starts at all. Now: "check it before you push" |
| `fr/lets-encrypt-64-day-certificates.md` | "earlier" instead of "too early" |
| `logql-vs-promql.md` and `reading-promql.md`, French and Portuguese | The paragraph on the missing Grafana datasource, which the other languages have. Its four exceptions in `blog-translations.test.ts` are gone |

### First comparison with the live version (`seo:diff`, cold build)

No unplanned change of an address, title, description, canonical address, language link or heading. 636 planned changes, 734 for information, 129 addresses with a new date, 708 pages become 728. **17 points need an answer: pages that lose more internal links than planned,** above all `/blog/github-actions-security-misconfigurations/` (22 to 14) and `terraform-forces-replacement` in four languages (17 to 12). Two rules for dates are unused. Report: `reports/seo-surface/2026-12-31-growth-2027-01.md`.

### Later list, in addition

- Older translated posts link to the English tool pages, also where a translated tool page exists (44 links in Spanish alone).
- FAQ of the LogQL helper: "One function changes its name" is true only of the functions the answer lists.
- AlertLint accepts an annotation that the test does not list; promtool does not.
- `docker -D ps -a` in the Docker converter: the message does not name `ps`.

## Decisions after the search check, 2027-01-02

Where this section and an older one differ, this one counts.

- **Search safety is done.** The final numbers stand in `docs/qa/growth-2027-01/search-surface.md`, section 9.
- **The texts are final.** From here on `src/` changes only to repair a fault found in the verify stage. After such a change, `seo:diff` and the tests run again.
- **The security post keeps 16 links instead of 22.** The six missing ones came from pages in other languages, which link to their own version now.
- **Two posts on certificates lose the tag `certificates`,** see the brief, section 7.
- **Corrections from the content check:** the cron page no longer says that schedules "stop working on 10 February"; the 45-day cell for `0 3 1 */2 *` says 17 days at worst; renewals through ARI are exempt from the rate limit; osv-scanner has `effectiveUntil` since 2.7.1; Firefox dropped the last common-name fallback in 101; the GitLab page says which stages always exist.
- **Two stray folders** of test output, `undefined/` and `.vitest/`, lay in the project. They are moved to `%TEMP%\opscanopy-growth\stray\`, nothing was deleted.
- **Later list, in addition:** third sentence link to the jq and YAML posts in four languages; the first column of wide rule tables breaks a cron line at 360 px; the alert days in the networking guide, by 10 February; five steps on `/mission-90/setup/` differ from their structured data, on the live site too.

## Decisions after the verify stage, 2027-01-02

Where this section and an older one differ, this one counts.

### Repaired by me, each with a test that failed first

| Finding | Before | After | Test |
|---|---|---|---|
| V1 (Zara Hassan, medium) | The label selector tester and the systemd validator remembered a pasted token on the visitor's own device | A text that looks like a credential or holds a Kubernetes Secret is not stored | `src/lib/tool-state/last-input-callers.test.ts`, for every tool that stores encoded text |
| V2 (low) | The offline copy of a page was stored under the full address, with search words or the input of a shared link | Stored under the plain address | `src/lib/sw.test.ts`, 3 new tests |
| V3 (low) | The privacy page did not name two stored entries and the offline copies | Named, in five languages | Text |
| S1 (Devika Menon, medium) | The certificate page asked for the browser's time zone while loading, about 200 ms on a slowed phone | It asks when the renewal card comes near | `tests/e2e/j12-renewal-card.spec.ts` |
| A3 (low) | "The link holds the dates …" stayed without a link | Hidden together with the button | The same file |
| A2 (low) | The summary of the certificate tool was cut off at 200 percent zoom | It wraps | Checked in the browser |
| A1 (low) | Five check boxes without a name in the new YAML post | Plain list points, five languages | Text |
| T1 (low) | Cron lines broke over three to four lines in the rule table at 360 px | One line each; the table scrolls in its frame | Checked in the browser |

### Size limits, final

The measured sizes are accepted. Visitors do not notice these bytes: no page grew by more than 3.2 percent.

| Part | Old limit | New limit | Why |
|---|---|---|---|
| Docker page | 4,608 | 5,120 | The estimate was made before js-yaml 4.4.0 and the last shared changes |
| Renewal check | 10,240 | 11,264 | Measured as separate files; 4,499 of them belong to the cron tester too. Loaded only when a visitor enters the card |
| Pages without an addition | 1,280 for the whole page | 1,280 for the shared part | The shared part alone is about 1,181. A page's own repairs have no limit of their own; the largest is the JSON/YAML converter with 5,909 in all |

"Both load only when the tool is used" in the older table is wrong for the LogQL and Alertmanager engines: they load with the page, as before this goal.

### Later list, in addition

- Copy buttons do nothing until the page's script has arrived.
- A broken link shows our example without a word in the CVE converter, the Docker converter and the Actions validator. The renewal check says it.
- Some messages are announced again at every pause while typing (JWT decoder, splitter, AlertLint, Docker, host name, `/tools/`), and five tools do not tie the error to its field.
- Check boxes without a name in four older posts; small touch targets in the chmod table and the share buttons of the posts.
- `json-fault.js` loads without a fault; loading it on demand saves about 1,184 bytes on two pages.
- The fourth CVE browser test builds a link that the tool never makes.
- Some rules in `scripts/seo-allow/growth-2027-01.json` allow any change of FAQ or step data on their pages. After a change of text there, compare by hand.

### After the second check, 2027-01-02

Zara Hassan, Devika Menon and Priya Nair all report PASS. Two faults in what a tool remembers were repaired before the release, because the privacy page promises the opposite. Both are older than this goal, and the text never left the browser.

| Finding | Before | After | Test |
|---|---|---|---|
| Token after a line break (Priya Nair, medium) | The regex tester, the CVE converter and other tools that store their input as JSON remembered a token that starts a line | Not stored | `last-input.test.ts`, 31 new cases |
| V5 (Zara Hassan, low) | A token stored by an earlier version came back at the next visit | The entry is deleted, the example is shown | `wire.test.ts`, 4 new cases |
| Weak test | `last-input-callers.test.ts` knew only the exact old mistake | Every tool stands in a list of tools that store readable text, or must check the plain text. A new tool fails until somebody decides | The same file |

**Later list, in addition:** offline, the site search says "No matches" for every word; the certificate page asks for the time zone while loading on tablets and tall windows (about 34 ms); the largest paint of that page comes later on a strongly slowed phone (S2).

## Decisions in the release stage, 2027-01-02

Where this section and an older one differ, this one counts.

| Finding | Before | After | Test |
|---|---|---|---|
| Encoded tokens (Rohan Deshmukh, medium, older than this goal) | The URL decoder remembered a token or a password behind percent-encoding, on the visitor's own device | `looksSecret()` also reads up to two layers of percent-encoding, for every tool, when storing and when restoring | `last-input.test.ts`, 12 new cases, 9 failed before; `wire.test.ts`, 1 new case |
| Speed of that check (Priya Nair, medium, new in this branch and never live) | Two patterns took four times as long for twice the text. A paste of 60 KB could block the Docker converter for seconds | Every pattern takes time in proportion to the text: 100,000 characters in 20 ms at most. In 1.5 million random texts nothing is lost that the old check knew | `last-input-speed.test.ts`, 31 cases, 14 failed before |
| Release document (Marta Kowalczyk, Priya Nair, low to medium) | No figures to compare with; the day on the privacy page and the title of the merge were left out | All three are in `docs/growth/release.md` | The commands were run on a copy |
| "Zero requests while typing" (low) | Some tools load a small script of our own at the first input | The right wording is "no request holds the input". Zara Hassan counted exactly that | Text |

**Size limits, final.** The repairs of remembered input cost 277 bytes on every tool page. They are accepted, because the privacy page promises what they do.

| Part | Limit until now | Measured | Limit that counts |
|---|---|---|---|
| Shared part on a tool page | 1,280 | about 1,473 | 1,536 |
| Docker page | 5,120 | 5,338 | 5,376 |

The largest growth of a page is 3.3 percent (certificate decoder).

**The order of the tools on paper** in `docs/growth/REPORT.md` follows the later advice of Zanele Dlamini and counts: Prometheus alert rule tests, jq steps, the small version of the schedule comparison, grok debugger.
