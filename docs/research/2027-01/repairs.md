# All repairs in one list

Leila Haddad, 2027-01-01. For the next stage to choose from. Live build `bf74ec6`. Nothing outside this file was changed.

## Summary

- Round 1 found 264 new faults in the tools. With the open points of December and the duplicates merged, that is **300 rows in table B**: 67 high, 128 medium, 105 low. 259 are small.
- The site has **74 rows in table A**, phone, keyboard and speed included.
- **I propose 60 tool repairs and 25 site points for this goal**, all small. 49 of the tool repairs have a test case ready.
- Seven of these wait for a yes: 6 tool repairs marked with a decision in section 7, and the font change (SP1).
- The set holds every small fault rated High, except one: VR3 would change the search descriptions of existing pages.
- The pattern is the same nearly everywhere: a wrong result that looks right, on text copied from a file, a log or a chat.
- The work falls into ten packages, so that no file goes to two people (section 4).
- New: `/search/` jumps when results arrive, by 0.27 on a phone and 0.35 on a computer.
- Every number from the source files is accounted for in section 8.

## How to read this

- **Numbers** are those of the source files, where the cause, the proof and the repair are. I do not repeat them here.

| Numbers | File |
|---|---|
| LK, LP, PQ, RL, AM, GR, RX, JQ, JY, TS, ALL | [tools-observability.md](tools-observability.md) |
| CR, CS, SU, CH, GV, EX, GL, EN, UU, SL | [tools-ci-linux.md](tools-ci-linux.md) |
| DR, DL, KR, LS, TF, CV, VR, TK, DS, CC, X | [tools-containers-ai.md](tools-containers-ai.md) |
| SHARED, SUBNET, CONV, CIDR, MAC, PTR, SPLIT, JWT, B64, HASH, CERT, URL, IAM | [tools-network-security.md](tools-network-security.md) |
| phone S, K, T, L, A, and SP1 | [phone-keyboard-speed.md](phone-keyboard-speed.md) |
| keywords N | [keywords.md](keywords.md), section D |
| search | [search.md](search.md), section 6 |
| blog N | [blog-facts.md](blog-facts.md), section 5. Not on my list, but these four faults stand nowhere else |
| P | [site.md](site.md) |
| Dec | December: `git show research/2026-12:docs/research/site-audit.md` (B, S and row numbers) and `opportunities.md` (ranks) |

- "phone S1" and "Dec S1" are different points, and so are "keywords N1" and "blog N1".
- **Size:** S under half a day, M one to two days, L more. All sizes are estimates [E]. Severity of new faults comes from their authors; where two people differ, the higher one counts. For December points without a severity or size, it is my judgement [O].
- **Value** (3 helps many or removes a false statement, 2 helps some, 1 polish) and the choice of the set are my opinion [O].
- **Test:** "yes" means a ready test case in the source file. "–" means the row there gives input and expected result, but the test has to be written.
- Everything here fits the founder's limits: no server, no account, and nothing a visitor pastes leaves the browser.

## 1. Table A: the site

Ordered by value, then effort. "Set" means: in the proposed set of section 3. "Next" means: small, and first in line when a place is free.

| # | No. | Point | Where | Value and reason | Effort | Area | Set |
|---|---|---|---|---|---|---|---|
| 1 | phone S1 | The first entry of the snapshot menu overwrites what the visitor typed | 41 tools | 3: typed work is lost | S | broken or unfinished | **Set** |
| 2 | P3 + P13 + Dec S2 | No tool matches: offer "Search the whole site for …" in the tool list, Ctrl+K and the Tools menu. Ctrl+K and the search icon then reach the same place | `/tools/`, every page | 3: turns a dead end into the right page | S | finding a tool | **Set** |
| 3 | P1, step 1 | Ctrl+K answers "password" with a Kubernetes tool. Allow the loose match on names only | every page | 3: a wrong answer in the quick search | S | finding a tool | **Set** |
| 4 | Dec S10 + search 1, rank 5 | "GitHub schedules run only in UTC" on three cron pages. The post and its title T1 belong to part 2 | three `/cron-expression-tester/…/` pages | 3: false since March 2026 | S | page text | **Set** |
| 5 | P21 | Raw backticks around commands | 50 pages (corrected by the testers) | 3: looks broken, on trust and course pages too | S | page text | **Set** |
| 6 | P22 | "Days that aren't written yet", although all 90 are live | `/mission-90/` | 3: contradicts the main promise | S | page text | **Set** |
| 7 | P6 + Dec S4, rank 57 | "A mission every week" is not true: 10 in 13 weeks | 7 pages, the home page too | 3: false on the home page | S | page text | **Set** |
| 8 | P4, step 1 | Link 11 lessons to the matching tool | 11 course days | 3: joins the two strongest parts | S | links | **Set** |
| 9 | P5 + Dec S3 | Link our own lessons in the DevOps roadmap. New tracks for CI/CD or Terraform are larger work | `/learn/roadmaps/devops/` | 3: fills three empty steps | S | links | **Set** |
| 10 | P9 | "Wrong result? Tell us" on tool pages, never with the input in the link | 42 tools | 3: this is how we learn about faults | S | trust | **Set** |
| 11 | SP1 + Dec S9, rank 53 | Remove three font preloads: first content came 0.32 to 0.53 s sooner on a slowed line | every page | 3: every visitor on a slow line | S | speed | **Set**, if decision 12 is yes |
| 12 | P10 | Name the two people properly | `/about/` | 3: answers "who makes this" | S | trust | Waits for their text |
| 13 | search 7 + rank 1 | Open Bing Webmaster Tools, and check the AI setting in Search Console | whole site | 3: Bing and ChatGPT bring 78 visits, Google 12 | S | search appearance | Owner |
| 14 | search 6 | Look up seven pages in Search Console before the release | seven pages | 3: without it no harm can be seen | S | search appearance | Owner |
| 15 | P1, step 2 + Dec S1, rank 52 | Match each typed word, and add everyday words in a field of their own. Guides and posts in Ctrl+K come after that | `/tools/`, every page | 3: 35 of 97 searches find nothing | M | finding a tool | – |
| 16 | phone A1 | An error interrupts the screen reader at almost every key while a right value is typed | 7 tools | 3: the tool is hard to use for these visitors | M | accessibility | – |
| 17 | Dec B12 + P32, rank 12 | Keep exam answers after a reload, and show question numbers | 8 practice tests | 3: one tap can lose 65 questions | M | broken or unfinished | – |
| 18 | P7 + Dec S7, rank 59 | A changelog that says what changed | `/changelog/` | 3: proof of care, and a reason to return | M | trust | – |
| 19 | phone K1 | Shift+Tab hides the focused control under the header | every page | 2: keyboard users on every page | S | accessibility | **Set** |
| 20 | phone S2 | After saving a snapshot the focus is lost and nothing is announced | 41 tools | 2: keyboard and screen reader users | S | accessibility | **Set** |
| 21 | phone T1 | Buttons only 28 to 32 px high | 6 tools | 2: easy to miss with a finger | S | phone | **Set** |
| 22 | phone T2 | Check boxes only 18 px high | 6 tools | 2: the same | S | phone | **Set** |
| 23 | phone T3 | JWT copy buttons only 20 px high | `/jwt-decoder/` | 2: the same | S | phone | **Set** |
| 24 | phone L1 | Labels run into their values | `/mac-address-formatter/`, `/timestamp-converter/` | 2: hard to read in every example | S | phone | **Set** |
| 25 | phone L2 | The summary is cut off at the edge | `/alertmanager-route-tester/` | 2: the answer itself is cut | S | phone | **Set** |
| 26 | phone A4 | The progress bar of an exam has no name | 8 practice tests | 2: serious in the axe check, one line to repair | S | accessibility | **Set** |
| 27 | R1 | The footer jumps when results appear. New, measured for this file, see below | `/search/?q=…`, five languages | 2: 0.27 on a phone and 0.35 on a computer; above 0.25 counts as poor | S | speed | **Set** |
| 28 | P12 | The 404 page says "press ⌘K", also on a phone. Link to the search instead | 404 | 2: helps when somebody is lost | S | finding a tool | **Set** |
| 29 | P11 | No links on two pages that name other pages | `/security/`, `/terms/` | 2: the page asks people to check | S | trust | **Set** |
| 30 | P25 | "Each tool page lists what it does not check" is not true | `/security/` | 2: false on the trust page | S | trust | **Set** |
| 31 | P28 | Link the post "didn't trigger" from the validator | `/github-actions-validator/` | 2: answers the errand I tried | S | links | **Set** |
| 32 | P19, step 1 | Add /17 to /21 to the size table | `/subnet-calculator/` | 2: common sizes in offices and clouds | S | page text | **Set** |
| 33 | P18 | Phone menu: search first, useful tools, cheat sheets | every page | 2: shortest way to anything | S | finding a tool | Next |
| 34 | P8 | Call AlertLint "Loki Alert Rule Tester" in lists | every page | 2: nobody knows the name | S | finding a tool | Needs approval |
| 35 | P16 | "Newest" sorts by the last change | `/tools/` | 2: wrong label | S | page text | Next |
| 36 | P15 + Dec S6 | "We have none yet" and "V1 tools" | `/verify-ai/` | 2: reads as unfinished | S | page text | Next |
| 37 | phone S3 | Two snapshots of one minute look the same | 41 tools | 2: the wrong one is opened | S | broken or unfinished | Next |
| 38 | phone A3 | The UUID reader announces nothing | `/uuid-ulid-generator/` | 2: screen reader users get no answer | S | accessibility | Next |
| 39 | phone L5 | The value field is 83 px wide for long values | `/aws-iam-policy-generator/` | 2: cannot see what was typed | S | phone | Next |
| 40 | search 4 | T3: say in the description what the validator checks | `/github-actions-validator/`, five languages | 2: the text is older than the tool | S | search appearance | Needs approval |
| 41 | search 5 | T4: put the exam code into six titles | six answer pages | 2: people search for the code | S | search appearance | Needs approval |
| 42 | search 3 | Link each new January post from two older pages and to its tool | three new posts | 2: new pages have no links | S | links | Part 2 |
| 43 | search 8 + Dec S5, ranks 40 and 46 | Decide on more cheat sheets on 9 January | `/cheatsheets/` | 2: saves work if they are not indexed | S | search appearance | Owner |
| 44 | search 12 | Add a guide, a number page and a translated post to the weekly sample | `scripts/seo-report.mjs` | 2: shows whether groups differ | S | search appearance | Needs approval |
| 45 | phone K2 | 186 Tab presses to the next field. A skip link alone is S | `/aws-iam-policy-generator/` | 2: one tool, but nearly unusable by keyboard | M | accessibility | – |
| 46 | phone L4 + rank 54 | The result starts below the first phone screen | 34 tools | 2: many do not see the answer | M | phone | – |
| 47 | P2 + Dec S8, search 10 | German, Spanish, French and Portuguese words find no tool; tool cards are in English | four tool lists | 2: the filter is useless there | M | finding a tool | – |
| 48 | P14 | Show the kind of page on each result, tools and tests first | `/search/` | 2: up to 200 mixed results | M | finding a tool | – |
| 49 | P19, step 2 | Answer "500 hosts" with the right size | `/subnet-calculator/` | 2: this is how people ask | M | finding a tool | – |
| 50 | P17 | Two "Coming Soon" sections without a date | 2 tools, five languages | 2: an old promise hurts trust | M | trust | Founder |
| 51 | P27 | Links between guides, posts and cheat sheets | 51 pages | 2: readers stop at the end | M | links | – |
| 52 | search 2 | 30 links in running text. The first step for P27 | [search.md](search.md), section 4 | 2: 16 posts have no such link | M | links | – |
| 53 | P4, step 2 | Link lessons from tool pages | 42 tools | 2: shows that the course exists | M | links | – |
| 54 | P23 | "Unlocked once you reach its day" | `/mission-90/missions/` | 1: one false clause | S | page text | Next |
| 55 | P24 | "Under timed conditions": there is no timer | 8 answer pages | 1: one false clause | S | page text | Next |
| 56 | P26 | The search text promises the wrong things | `/search/`, five languages | 1: small false promise | S | page text | Next |
| 57 | phone K3 | Ctrl+Enter does nothing in the zone field and two more | cron tester, JWT decoder | 1: few use it | S | accessibility | Next |
| 58 | phone T4 | A link 18 px high | `/ip-address-converter/` | 1: one link | S | phone | Next |
| 59 | phone T5 | Four more small controls | 4 tools | 1: slightly too small | S | phone | Next |
| 60 | phone L3 | The chosen quantization is out of sight | `/llm-vram-calculator/` | 1: looks as if nothing is chosen | S | phone | Next |
| 61 | phone L6 | 8 px of sideways scrolling at 320 px | `/aws-iam-policy-generator/` | 1: very narrow screens only | S | phone | Next |
| 62 | phone L7 | Phones are told to press Ctrl + Enter | editor tools | 1: confusing words | S | phone | Next |
| 63 | phone L8 | Raw backticks in results | `/github-actions-validator/`, `/promql-explainer/` | 1: untidy | S | page text | Next |
| 64 | phone A2 | Only "Parse error" is announced | `/github-actions-validator/` | 1: the place can be found by reading | S | accessibility | Next |
| 65 | phone A5 | Amber number slightly too pale | `/learn/`, `/tests/` | 1: 4.11 instead of 4.5 | S | accessibility | Next |
| 66 | P20 | The Tools menu stops at 560 px | every page | 1: saves a scroll | S | finding a tool | Next |
| 67 | P29 | Link the timer post and day 10 | `/systemd-unit-validator/` | 1: small audience | S | links | Next |
| 68 | P30 | A repeated interview question | `/mission-90/job-ready/` | 1: polish | S | page text | Next |
| 69 | P31 | The sample uses a command the mission refuses | home, `/mission-90/` | 1: a small let-down | S | page text | Agree first |
| 70 | search 11 | T2 and T5: a shorter title and a clearer description | one post, `/changelog/` | 1: small gain | S | search appearance | Needs approval |
| 71 | Dec rank 60 | A request counter on tool pages | 42 tools | 1: one rival has one | S | trust | – |
| 72 | phone A6 | The wrong field is not marked for screen readers. Take it with A1 | 26 tools | 1: the error itself is announced | M | accessibility | – |
| 73 | search 9 | Social cards for guides and cheat sheets | 19 pages | 1: helps only when shared | M | search appearance | – |
| 74 | search 13 | More own text on the model pages | 7 pages | 1: never shown in Google yet | M | search appearance | – |

### R1: the jump on `/search/`

Measured on the live site on 2027-01-01 with headless Chrome: fresh profile, analytics hosts blocked, no slowed line. [M]

| Window | `/search/?q=dockerfile` | `/search/?q=kubernetes` | `/search/` without a search |
|---|---|---|---|
| Phone, 360 × 740 | 0.269, 0.269 | 0.269 | 0.000 |
| Computer, 1280 × 900 | 0.348, 0.348 | 0.353 | 0.000 |
| Computer, 1280 × 720 | 0.190 | not run | not run |

- **What moves:** the footer. It stands at about 560 to 585 px while the search loads, and is pushed out of the window when the results arrive.
- **Why Daniel Brooks saw 0.18:** the height of the window decides the figure. At 720 px I get nearly the same.
- **How bad:** Google calls more than [0.25 poor](https://web.dev/articles/cls). Google does not index the page, so this concerns visitors only.
- **Cause:** `src/components/SearchPage.astro:74-75`. The result box has no height until the results are there.
- **Repair (S):** when the address holds a search, give the box a minimum height of one screen until the results are drawn. One component serves all five languages.

## 2. Table B: the tools

One row for each fault. Rows with several numbers are the same fault, found by several people. **Set** means: in section 3.

### Faults shared by several tools

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| SHARED-1 | **subnet-calculator, cidr-checker:** `10.0.0.0/7` is called private, because only its first address is checked | High | S | yes | **Set** |
| SHARED-2 | **ip-address-converter, subnet-calculator, cidr-checker:** five special ranges get a wrong name | Medium | S | yes | **Set** |
| SHARED-3 | **The same three tools:** an address with a port gives a riddle | Medium | S | yes | **Set** |
| ALL1 = X1 | **41 tools with snapshots:** above 24 KB the button says "Saved", but nothing is stored | High | S | yes | **Set** |
| X2 | **All tools that remember the last input:** above 16 KB an older, shorter input comes back | Low | S | – | – |
| Dec B10 = rank 33 | **env-example-checker, systemd-unit-validator:** "all clear" for nonsense or for things not checked | Medium | S | – | – |

### loki-alert-rule-tester

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| LK1 | Two rules with one name: only the last one is tested, so a firing warning counts as "passed" | High | S | yes | **Set** |
| LK2 | A selector that matches everything, such as `{}`, passes. Loki refuses it | High | S | yes | **Set** |
| LK3 | `{{ $labels.app }}` in a rule label stays as text, so a right test fails | High | S | yes | **Set** |
| Dec B5 = rank 11 | `json`, `logfmt`, ratios and `absent_over_time` are refused | High | L | – | – |
| LK10 | `avg`, `min`, `max`, `count`, `bytes_rate`, `or` filters and `and` are refused. Build it with B5 | Medium | M | – | – |
| LK4 | `printf` and `humanize` in annotations vanish without a word | Medium | M | – | – |
| LK5 | Text in backticks is refused | Medium | S | yes | – |
| LK6 | `(?i)` in a filter is refused | Medium | S | yes | – |
| LK7 | A trailing `by (app)`, `!=`, `1e1` and comments are refused | Medium | S | yes | – |
| LK8 | `{2}` inside a matcher is refused | Medium | S | yes | – |
| LK9 | A label written as a number never matches | Medium | S | yes | – |
| LK11 | Misspelt keys are ignored | Low | S | – | – |
| LK12 | Other file formats get an unhelpful message | Low | S | – | – |

### cve-ignore-converter

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| CV1 | The newer osv-scanner key `effectiveUntil` is dropped: an exception for two months becomes one for ever | High | S | yes | **Set** |
| CV2 | A `[[PackageOverrides]]` table stops the whole conversion | High | S | yes | **Set** |
| CV3 | Grype fields such as `fix-state` vanish without a note, so the new rule hides more | High | S | yes | **Set** |
| CV4 | `.trivyignore.yaml` is not read | Medium | M | – | – |
| CV5 | The date `2027-13-45` is written to the output | Medium | S | yes | – |
| CV6 | Text after `exp:` makes the line fail | Low | S | yes | – |
| CV7 | Lower-case IDs and `#why` are carried over, although Trivy ignores such lines | Low | S | – | – |
| CV8 | Trivy misconfiguration IDs go to Grype and osv-scanner without a note | Low | S | – | – |
| Dec row 2 | The impossible ID `CVE-20-1` is accepted | Low | S | – | – |

### github-actions-validator

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| keywords N3 | `env` in `runs-on`, in a job `if` or in a matrix passes. GitHub refuses it | High | M | – | – |
| keywords N4 | `wait:` with an unknown step id, and `if:` on a `parallel` step, pass | Medium | S | – | – |
| keywords N5 | `pull_request_target` that runs foreign code gets only a mild hint; the retired `ubuntu-20.04` gets none | Medium | S | – | – |
| GV1 + Dec row 3, rank 36 | `action.yml`, Dependabot and GitLab files get 4 to 5 misleading errors. Naming the file is the first step; checking an `action.yml` is rank 36 | Medium | M | – | – |
| GV2 | A wrong cron such as `0 25 * * *` passes | Medium | M | – | – |
| GV3 | `if: !cancelled()` gives a YAML riddle and the wrong line | Medium | S | yes | – |
| GV4 | Two steps with one `id` pass | Medium | S | – | – |
| GV5 | `branches` with `branches-ignore`, `env` as a list, `timeout-minutes: ten` pass | Low | M | – | – |

### cron-expression-tester

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| Dec B9, row 4, rank 21 (first half) | A pasted crontab line gives a confusing error; 50 runs give 20; no note when the clocks change | Medium | S | – | – |
| CR1 | `- cron: '…'` and quotes, as copied from a workflow, fail | Medium | S | yes | – |
| CR2 | `fri-sun` is called backwards (also in cron-to-systemd) | Medium | S | yes | – |
| CR3 | A long dash from a chat gives an unclear error | Medium | S | yes | – |
| CR4 | `5/15` passes without a note that Linux cron refuses it | Medium | S | – | – |
| CR5 | Link and snapshot lose the time zone and the number of runs | Medium | M | – | – |
| CR6 | `@every`, `CRON_TZ=`, `H` and AWS forms: the message does not name the system | Low | S | – | – |
| CR7 | "now" for a run in 20 seconds | Low | S | yes | – |
| CR8 | `-5` is quoted as an empty value | Low | S | yes | – |
| CR9 | The run list hides the seconds | Low | S | – | – |
| Dec rank 37 | No AWS or Quartz dialect | Medium | M | – | – |

### cron-to-systemd

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| CS1 | `*/60` and four similar steps give a timer that systemd refuses. Same rule as SU1 | High | S | yes | **Set** |
| CS2 | The user column of `/etc/crontab` stays in the command when it starts with `cd` | High | S | yes | **Set** |
| CS3 | `FOO=bar /opt/x` becomes the name of the program | High | S | yes | **Set** |
| Dec B7 = rank 18 | Two lines become one service; `cd …` is not wrapped; `MAILTO=` fails; "13th or Friday" is not split | High | M | – | – |
| CS4 | `# nightly` is passed to the program without a note | Medium | S | yes | – |
| CS5 | Link and snapshot lose the unit name | Medium | S | – | – |
| CS6 | Several spaces inside quotes are lost | Low | S | yes | – |
| CS7 | The name `backup.timer` gives `backup.timer.service` | Low | S | yes | – |
| CS8 | An exact result is called an approximation | Low | S | – | – |
| CS9 | `CRON_TZ=` is not read. Take it with B7 | Low | M | – | – |

### regex-log-tester

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| RX1 | `\A`, `\Z`, `[[:digit:]]`, `\h` give "0 matches" without a hint | Medium | S | yes | – |
| RX2 + Dec row 6 | `(?P<ip>…)`, `\d++`, `(?x)`, `*.log`: only the browser's own error words | Low | S | – | – |
| RX3 | The usual pattern for quoted text is blocked as unsafe | Medium | M | – | – |
| RX4 | `/error/i`, grok, curly quotes: "0 matches" without a hint | Low | S | – | – |
| RX5 | An unused group looks like an empty one | Low | S | – | – |
| RX6 | A share link can reach 53,532 characters | Low | S | – | – |
| Dec rank 45 | No grok patterns | Medium | M | – | – |

### env-example-checker

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| EN1 + Dec row 7 | Django, Laravel, NestJS, C# and Rust forms are not found, and the keys are called "Safe to remove" | High | M | – | – |
| EN2 | With a byte order mark the first key is reported as missing | Medium | S | yes | – |
| EN3 | Vite's built-in names such as `import.meta.env.DEV` are reported as missing | Medium | S | yes | – |
| EN4 | `$${NOT_ME}` counts as used | Medium | S | yes | – |
| EN5 | A comma inside quotes creates a false variable | Low | S | yes | – |

### logql-promql-helper

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| LP1 | An operator after the function loses both the rate and the threshold | High | S | yes | **Set** |
| LP9 | PromQL ratio: the left half is converted, the right half is not | High | S | yes | **Set** |
| Dec B6 = rank 19 | LogQL error ratio becomes a query that is always 1 | High | S | – | **Set** |
| LP2 | `count_over_time` is kept in PromQL, where it counts scrapes, not events | High | S | – | **Set** |
| LP3 | A bracket inside quoted text stops the conversion | Medium | S | yes | – |
| LP4 | Backticks in LogQL and single quotes in PromQL are refused | Medium | S | yes | – |
| LP5 | A query over several lines is refused | Medium | S | yes | – |
| LP6 | A PromQL subquery becomes invalid LogQL | Medium | S | yes | – |
| LP8 | LogQL with a threshold is refused. Same change as LP1 | Medium | S | yes | – |
| LP7 | `first_over_time` becomes `min_over_time` | Low | S | yes | – |
| LP10 | No hint when the query is in the other language | Low | S | – | – |
| LP11 | An escaped line break becomes a real one | Low | S | yes | – |
| LP12 | `{}` and `last_over_time` are converted without a warning | Low | S | – | – |
| Dec row 8 | `topk` and real ratios are not converted | Medium | L | – | – |

### promql-explainer

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| PQ1 | Curly quotes, `a=b` or `==` are explained as an empty value | High | S | yes | **Set** |
| PQ5 | `{"http.requests"}` loses the metric name | High | S | yes | **Set** |
| PQ6 | `-x ^ 2` is explained in the wrong order | High | S | yes | **Set** |
| PQ8 | `expr: up == 0` is explained as a metric called `expr:up` | High | S | yes | **Set** |
| PQ2 + keywords N6 | `rate(sum(x)[5m])` and `sum(x)[5m]` are explained as valid. Prometheus refuses them | High | S | yes | **Set** |
| PQ3 | Seven more invalid queries are explained as valid, for example `5 > 3` | Medium | S | yes | – |
| PQ7 | A Grafana variable gives an unclear error | Medium | S | – | – |
| PQ4 | `Inf` and `NaN` are called metrics | Low | S | yes | – |
| PQ9 | `[90]` is read out without "seconds" | Low | S | yes | – |
| PQ10 | `[5m:]` is explained as a plain range | Low | S | yes | – |
| PQ11 | New modifiers and nine new functions are unknown | Low | M | – | – |
| Dec row 9 | Pasted LogQL gives no hint that it is LogQL | Low | S | – | – |

### subnet-calculator

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| SUBNET-1 | `10.0.0.0 /24` is refused | Medium | S | yes | – |
| SUBNET-2 | A value in quotes or with a comma is refused | Medium | S | yes | – |
| SUBNET-3 | `fe80::1%eth0` gives a riddle | Low | S | yes | – |
| SUBNET-4 | `/0.0.0.0` and `/024` are read without a note | Low | S | – | – |
| SUBNET-5 | A line of `ifconfig` is refused | Low | M | – | – |

### ip-address-converter

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| CONV-1 | The impossible prefix `/99` passes | Low | S | – | – |
| CONV-2 | A number too large for IPv4 silently becomes IPv6 | Low | S | – | – |
| CONV-3 | The dotted hexadecimal form is refused | Low | S | – | – |

### cidr-checker

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| CIDR-1 | A comment after a block makes the line fail, although the page says comments are ignored | Medium | S | yes | **Set** |
| CIDR-2 | A list on one line is refused | Medium | S | yes | – |
| CIDR-3 | An address with a netmask is refused | Medium | M | – | – |
| CIDR-4 | No note that `::ffff:10.0.0.5` is an IPv4 address | Low | S | – | – |
| Dec row 12 = rank 30 | A range such as `10.0.0.5-10.0.0.20` is refused | Medium | S | – | – |

### mac-address-formatter

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| MAC-1 | `ether 02:42:…` or a line of `ipconfig` is refused | Medium | S | yes | – |
| MAC-2 | A maker number is shown for a local address | Low | S | – | – |
| Dec row 13 | `0:1a:2b:…` from macOS is refused. Names of makers are not looked up (a separate, larger wish) | Medium | S | – | – |

### reverse-dns-ptr

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| PTR-1 | Nothing says that a /64 was assumed | Low | S | – | – |
| PTR-2 + Dec row 14 | One general sentence for every wrong input; `in-addr.arpa` names and records for blocks below /24 are missing | Low | S | – | – |

### subnet-splitter

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| SPLIT-1 | A comment after a block makes a used block look free. Same reader as CIDR-1 | High | S | yes | **Set** |
| SPLIT-3 | A long list is left out of the share link, and nothing says so | Medium | S | – | – |
| SPLIT-4 | A snapshot brings back only the parent block | Medium | S | – | – |
| SPLIT-2 | "used 100% · 1 free" | Low | S | yes | – |
| Dec row 15 | Overlapping blocks give no warning | Medium | S | – | – |
| Dec rank 22 | No `cidrsubnet()` call to copy | Medium | S | – | – |

### jwt-decoder

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| JWT-2 | A time in milliseconds "expires in 56979 years" | Medium | S | yes | – |
| JWT-3 | A token in quotes is refused | Medium | S | yes | – |
| JWT-4 | A token wrapped over several lines is refused | Medium | S | yes | – |
| JWT-1 | A token that expires exactly now is shown as valid | Low | S | yes | – |
| JWT-5 | A registered `typ` gets a false warning | Low | S | yes | – |
| JWT-6 | A key with `\n` as two characters is refused | Low | S | – | – |
| Dec row 16 | An encrypted token is only called "not a JWT" | Low | S | – | – |

### timestamp-converter

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| TS1 | `Jul  1 09:00:00` and even `hello 5` become a date in 2001 | High | S | yes | **Set** |
| TS2 | `Feb 30 2024` becomes 1 March | Medium | S | yes | – |
| TS3 | `20240701` becomes 1970 without a note | Medium | S | yes | – |
| TS4 | Times from nginx and Python logs are refused | Medium | S | yes | – |
| Dec row 17 | No time-zone names, no `now` or `now-1h` | Medium | M | – | – |
| TS5 | A time in quotes is refused | Low | S | yes | – |
| TS6 | A link without a zone shows each reader another moment | Low | S | – | – |
| TS7 | A wrong weekday gets no note | Low | S | – | – |

### base64-encoder-decoder

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| keywords N1 | Input that Kubernetes and Go refuse is called valid | Medium | S | – | – |
| B64-1 | PowerShell Base64 (UTF-16) gives unreadable text without a note | Medium | S | yes | – |
| B64-2 | A snapshot made in Decode mode comes back in Encode mode | Medium | S | – | – |
| B64-3 | "Hash this text" drops the line break, and hashes the wrong side in Decode mode | Medium | S | – | – |
| Dec rank 23 | A whole Kubernetes Secret cannot be decoded | Medium | S | – | – |
| B64-4 + Dec row 18 | Invisible or illegal characters are blamed on the length | Low | S | – | – |
| B64-5 | A removed byte order mark is not mentioned | Low | S | – | – |
| B64-6 | No note that the text box changes Windows line ends | Low | S | – | – |

### hash-generator

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| HASH-1 | An HMAC key in hexadecimal or Base64 is used as plain text | Medium | M | – | – |
| HASH-2 + Dec row 19, rank 31 | No SHA-384, no "compare with expected", no file input | Low | S | – | – |
| HASH-3 | No word on why `echo` gives another hash | Low | S | – | – |

### kubernetes-resource-calculator

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| KR1 | CPU `0x10` is read as 16 cores. Kubernetes refuses it | High | S | yes | **Set** |
| KR2 | `100u`, `1k` and `.5Gi` are refused. Kubernetes accepts them | Medium | S | yes | – |
| KR3 | With only a limit, nothing says that the request becomes the same | Medium | S | yes | – |
| Dec row 20 | `256MB` gets no hint to write `256M` or `256Mi` | Medium | S | – | – |
| Dec rank 56 | No manifest can be pasted, and no pods per node | Medium | M | – | – |
| KR4 | "1 cores" | Low | S | yes | – |
| KR5 | Values beyond the limits of Kubernetes are accepted | Low | S | – | – |

### github-actions-expression-tester

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| EX1 | A broken `if:` without `${{ }}` is called "ALWAYS true". GitHub refuses the file | High | S | – | **Set** |
| Dec B11 = rank 9 | A syntax error is shown as "would SKIP the step"; a cache key is called a footgun. Severity raised from Medium, because it is the same wrong verdict as EX1 | High | S | – | **Set** |
| blog N1 | The filter `*.ya?ml` does not match `foo.yml` | High | S | – | **Set** |
| blog N2 | After a failed step the tool says "would RUN"; GitHub skips it | High | S | – | **Set** |
| blog N4 | The FAQ states the false rule about `success()`. Goes with blog N2 | High | S | – | **Set** |
| EX2 | Negative numbers fail | Medium | S | yes | – |
| EX3 | The documented function `case()` is called unknown | Medium | S | yes | **Set** |
| blog N3 | `"${{ false }}"` in YAML quotes is called "ALWAYS true" | Medium | S | – | – |
| EX4 | `!cancelled()` gets no note about YAML | Medium | S | – | – |
| Dec row 21 | The simulator lacks `schedule` and `workflow_dispatch` | Medium | M | – | – |

### docker-run-to-compose

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| DR11 + Dec B4, rank 7 | `sudo`, `podman`, two commands, pipes and comments give a wrong file marked "Converted"; GPU, device and log options are skipped | High | M | – | – |
| DR1 | `$` in a password is lost in Compose | High | M | – | – |
| DR2 | `command:` on one line gets a shell in front, so MySQL does not start | High | S | – | **Set** |
| DR3 | Six options without a value swallow the image name | High | S | yes | **Set** |
| DR4 | `-c 512` and `-a stdin` become the image | High | S | yes | **Set** |
| DR6 | Compose keys such as `shm_size` are dropped without a note | High | S | yes | **Set** |
| DR7 | Networks written as a map give `--network back=` | High | S | yes | **Set** |
| DR8 | Single quotes stop `${TAG}` and `~` from working | High | S | – | **Set** |
| DR9 | A byte order mark or a `$ ` prompt becomes the image | High | S | yes | **Set** |
| DR5 | `--tty=false` switches the terminal on | Medium | S | yes | – |
| DR10 | A value with a line break gives an unreadable file | Medium | S | yes | – |
| DR12 | `--network name=a,alias=db` becomes one strange name | Medium | S | – | – |
| Dec row 22 | Only the first service of a Compose file is converted, and nothing says so | Medium | S | – | – |
| DR13 | A date value is lost | Low | S | – | – |
| DR14 | Impossible ports and names pass | Low | S | – | – |

### gitlab-ci-validator

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| Dec B3 = rank 8 | `retry: 5`, `parallel: 500` and misspelt keywords pass | High | M | – | – |
| GL1 | Shared command lists under `.name`, from GitLab's own page, are called an error | High | S | yes | **Set** |
| GL2 | `needs` with `optional: true` is called an error | High | S | yes | **Set** |
| GL3 | A file with a `spec:` header is refused | Medium | M | – | – |
| GL4 | Jobs that need each other pass | Medium | S | – | – |
| GL5 | `if: !$A` gives a YAML riddle | Low | S | – | – |

### prometheus-relabel-tester

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| RL1 | The misspelt key `source_label` is ignored, and the targets are "kept" | High | S | yes | **Set** |
| RL2 | `\A…\z` and `\Q…\E` never match | High | S | yes | **Set** |
| RL3 | `labeldrop` with `source_labels` passes | Medium | S | yes | – |
| RL4 | `source_labels: app` without brackets passes | Medium | S | – | – |
| RL6 | A pasted metric line keeps only its last label | Medium | S | yes | – |
| RL7 | Labels as JSON are refused; curly quotes become part of the value | Medium | S | – | – |
| RL5 | Very large hashmod values are rounded | Low | S | yes | – |
| RL8 | `[[:alpha:]]` and `relabelings:` are refused | Low | S | – | – |
| RL9 | "Copy" adds lines that are not valid in `prometheus.yml` | Low | S | – | – |
| RL10 | No note when a target loses its address | Low | S | – | – |
| Dec row 24 | A whole `scrape_configs` is refused | Low | S | – | – |

### alertmanager-route-tester

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| Dec B8 = rank 10 | A route to a receiver or mute time that does not exist is shown as a match | High | S | – | **Set** |
| AM1 | Quoted and non-Latin label names are called invalid | High | S | yes | **Set** |
| AM2 | Eight files that Alertmanager refuses are shown as working | High | S | yes | **Set** |
| AM4 | `[[:alpha:]]+` and `\Ax\z` silently do not match | High | S | yes | **Set** |
| AM3 | A root route without a receiver gives only a warning | Medium | S | – | **Set** |
| AM5 | Labels as `{team="x", sev="crit"}` are ignored | Medium | S | yes | – |
| AM6 | Operator objects and Helm values are refused | Low | M | – | – |

### uuid-ulid-generator

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| UU1 | The Max UUID is called "Version 15" | Medium | S | – | – |
| Dec rank 28 | Reads version 7 but cannot make one | Medium | S | – | – |
| UU2 | Quotes and a comma stop the reader; too large ULIDs get no reason | Low | S | – | – |

### case-converter

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| Dec row 27 | Digits are split off, `UserIDs` becomes `user_i_ds`, a list becomes one name | Medium | M | – | – |
| CC1 | Two rows always show the same value | Low | S | – | – |
| CC2 | Symbols are dropped without a word | Low | S | – | – |

### slugify

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| SL1 | A slug that fits exactly still loses its last word | Medium | S | yes | – |
| SL2 | An invisible character cuts a word in two | Low | S | yes | – |
| Dec row 28 | Two lines become one slug | Low | S | – | – |

### chmod-calculator

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| CH1 | `-rw-r--r--.` from Fedora and RHEL is refused | Medium | S | yes | – |
| CH2 | A whole `ls -l` line is refused | Medium | S | – | – |
| CH3 | `zrwxr-xr-x` passes | Low | S | yes | – |
| CH4 | `75` is refused | Low | S | – | – |
| CH5 | `02775` is refused | Low | S | – | – |
| Dec row 29 = rank 29 | No `u+x`, no umask | Low | S | – | – |

### json-yaml-converter

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| JY1 | A wrong word deep in the file is reported at line 1, column 1 | High | S | yes | **Set** |
| JY2 | A Helm template gives `[object Object]` and "nothing was lost" | High | S | yes | **Set** |
| JY3 | The text `1_000` turns into a number for PyYAML | Medium | S | yes | – |
| JY4 | Double JSON keys give no warning | Medium | S | yes | – |
| JY6 | JSON Lines are refused with the wrong advice | Medium | S | – | – |
| JY5 | A key called `__proto__` is lost | Low | S | yes | – |

### url-encoder-decoder

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| URL-2 | Smart quotes around an address give a wrong host, marked "Valid" | High | S | yes | **Set** |
| URL-1 | `&amp;` from HTML gives a parameter called `amp;b` | Medium | S | yes | – |
| URL-4 | Encoding twice gives no note | Medium | S | yes | – |
| URL-5 | The share link loses the form-encoding choice | Medium | S | – | – |
| URL-3 | Port 65536: the message names the wrong cause | Low | S | yes | – |
| URL-6 | The brackets of an IPv6 address are encoded | Low | S | – | – |
| URL-7 | `#` in a password: "Not a URL" without a reason | Low | S | – | – |
| Dec B13, row 31, rank 21 (second half) | See the December file, and decision 11 in section 7 | Low | S | – | – |

### data-size-converter

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| DS1 | Speed `100` is read as bytes per second without saying so | Medium | S | yes | – |
| DS2 | Ronna and quetta are unknown | Low | S | – | – |
| DS3 | "Copy all" holds lines with 0 | Low | S | – | – |

### dockerfile-linter

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| DL1 | `COPY --from=nginx` is called an error. Docker accepts it | High | S | yes | **Set** |
| DL2 | About 15 lines that Docker refuses get no finding | High | M | – | – |
| DL3 | `TOKEN_FILE` and `MAX_TOKENS` are called secrets | Medium | S | – | – |
| DL4 | The distroless tag `nonroot` is said to run as root | Medium | S | yes | – |
| DL9 | "Nice Dockerfile" although only 17 rules were checked | Medium | S | – | – |
| DL5 | Two `HEALTHCHECK` lines pass | Low | S | yes | – |
| DL6 | Two stages with one name pass | Low | S | yes | – |
| DL7 | The cache hint is missing for uv and poetry | Low | S | yes | – |
| DL8 | `CMD npm start` gets no hint about signals | Low | S | – | – |
| DL10 | Code fences and Compose files give no hint | Low | S | – | – |
| Dec row 33 = rank 55 | No Hadolint codes, no check for `-y`, ignore comments have no effect | Medium | M | – | – |

### jq-playground

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| JQ1 | A whole shell command as the program gives an unclear error | Medium | S | yes | – |
| Dec row 34 = rank 50 | No `--arg` | Medium | S | – | – |
| JQ2 | Curly quotes, `.foo-bar` and YAML give only jq's words | Low | S | – | – |

### certificate-decoder

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| CERT-1 | A file with a byte order mark is refused | Medium | S | yes | – |
| CERT-2 | `tls.crt` copied from a Kubernetes Secret is refused, and the certificate is blamed | Medium | S | yes | – |
| CERT-3 | `\n` as two characters is refused | Medium | S | yes | – |
| CERT-6 | A weak key and SHA-1 get no warning | Medium | S | – | – |
| Dec row 35 = rank 27 | Signing requests are not decoded (December said S; Soo-ah Han says M) | Medium | M | – | – |
| CERT-4 | "about 0 days ago" | Low | S | yes | – |
| CERT-5 | Names such as `münchen.example` never match | Low | S | yes | – |

### grafana-dashboard-validator

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| GR1 | `$A` in a math expression is called an undefined variable | High | S | yes | **Set** |
| GR2 | The new resource format is not recognised and gives false errors | High | S | yes | **Set** |
| GR3 | Format 42 is called "newer than 41" | Medium | S | – | – |
| GR4 | `$HOME` in a text panel is called an error | Low | S | – | – |
| GR5 | `${__all_variables}` is not counted as use | Low | S | yes | – |
| GR6 | A single panel is checked as a dashboard | Low | S | – | – |
| Dec row 36 | Dashboards in format V2, PromQL inside panels and overlapping panels are not checked | Medium | L | – | – |

### kubernetes-label-selector-tester

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| LS1 | Labels that the cluster would refuse are mentioned only in small print | Medium | S | – | – |
| LS5 | The output of `kubectl get pods --show-labels` is refused | Medium | M | – | – |
| LS2 | `not in` gets the wrong hint | Low | S | yes | – |
| LS3 | A misspelt key gives a riddle | Low | S | – | – |
| LS4 | `-l app=web` is refused | Low | S | – | – |
| Dec row 37 = rank 20 | `>` and `<` are refused. Kubernetes accepts them | Low | S | – | – |

### systemd-unit-validator

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| SU1 | Timers with a step that systemd refuses pass as clean. Same rule as CS1 | High | S | yes | **Set** |
| SU2 | The valid `PrivateBPF=` is called a mistake | High | S | yes | **Set** |
| SU4 + keywords N2 | False reason for the warning on `ExecStart=node a` | High | S | yes | **Set** |
| SU3 | A drop-in file gets a false error | Medium | M | – | – |
| SU5 | `%Y` in a command gets no warning | Medium | S | – | – |
| SU6 | `PrivateTmp=ture` passes | Medium | S | – | – |
| SU7 | `Environment=A=b c` passes | Low | S | – | – |
| SU8 | Three texts name the wrong reason | Low | S | – | – |
| Dec row 38 = rank 47 | Time and memory values are not checked; Podman files get a warning | Medium | M | – | – |

### terraform-plan-summarizer

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| TF1 | A resource that is imported and changed gives "Count mismatch" and 0 imports | High | S | yes | **Set** |
| TF2 | `plan -json` is called cut-off JSON | Medium | S | yes | – |
| TF3 | A raw GitHub Actions log gives nothing | Medium | S | yes | – |
| TF4 | 19 of 33 types that hold data are not marked when destroyed | Medium | S | – | – |
| TF5 | A refresh-only plan gets a false warning | Low | S | yes | – |
| TF6 | Text inside a value is counted as a resource | Low | S | – | – |
| Dec row 39 | Grammar: "2 destructive actions … hits" | Low | S | – | – |

### llm-vram-calculator

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| VR1 + Dec row 40, rank 39 | None of the 50 most downloaded models is in the list | High | M | – | – |
| VR2 | Newer models get a far too large cache: 30.0 GiB instead of about 5.8 [E] | High | M | – | – |
| VR3 | Sizes are taken from the name, so weights come out up to 8% too low | High | S | yes | – |
| VR4 | Long contexts and large models are refused | Medium | S | – | – |

### llm-token-counter

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| TK1 | The price is lost in link and snapshot | Low | S | – | – |
| TK2 | gpt-oss is not named | Low | S | – | – |
| Dec row 41 | Only OpenAI's way of counting | Low | L | – | – |

### aws-iam-policy-generator

| No. | Fault | Severity | Size | Test | Set |
|---|---|---|---|---|---|
| IAM-1 | A GitHub trust policy without `sub` is called valid. AWS refuses it | High | S | yes | **Set** |
| IAM-6 | `kms:Decrypt` in a bucket policy is called valid. AWS refuses it | High | S | yes | **Set** |
| Dec rank 3 | Only 12 of 477 services; no queue, topic or endpoint policies | High | L | – | – |
| IAM-2 | `S3:*` in capitals gets no warning | Medium | S | yes | – |
| IAM-3 | Impossible addresses pass | Medium | S | yes | – |
| IAM-5 | The wrong service name `lambda` passes | Medium | S | yes | – |
| IAM-7 | A private range in `aws:SourceIp` passes, and can never match | Medium | S | yes | – |
| IAM-8 | An action with a resource of another service passes | Medium | M | – | – |
| IAM-4 | `Bool` with `yes` passes | Low | S | yes | – |
| IAM-9 | Two typing errors pass | Low | S | – | – |

## 3. The proposed set

**60 tool repairs (limit 60) and 25 site points (limit 25), all size S.**

**How I chose the tool repairs:** first every small fault rated High, then the two-person findings, then faults that touch several tools. Faults that only make the tool clumsy are left out.

### The tool repairs

The full input, the expected output and the proof are in the source file under the same number.

**Package 1. Rules and alerts**

| # | No. | Input | Expected | Test |
|---|---|---|---|---|
| 1 | LK1 | two rules `A`: `… > 0` (warning), then `… > 100` (critical), one matching line, `exp_alerts: []` | fail: one alert fired | yes |
| 2 | LK2 | `sum(count_over_time({}[5m])) > 0` | an error: Loki needs a matcher that cannot be empty | yes |
| 3 | LK3 | rule label `svc: "{{ $labels.app }}"`, expected `svc: api` | pass | yes |
| 4 | LP1 | PromQL → LogQL: `rate(http_requests_total{job="api"}[5m]) > 0.5` | `rate({__name__="http_requests_total", job="api"} [5m]) > 0.5` | yes |
| 5 | LP9 | PromQL → LogQL: `sum(a{x="1"}) / sum(b{x="1"})` | an error: convert each side on its own | yes |
| 6 | Dec B6 | LogQL → PromQL: `sum(rate({app="a"} \|= "error" [5m])) / sum(rate({app="a"}[5m]))` | an error: without the filter both sides are the same | to write |
| 7 | LP2 (decision 1) | LogQL → PromQL: `count_over_time({app="x"}[5m])` | `increase(…)` with a note | to write |
| 8 | PQ1 | `sum(rate(x{job=“api”}[5m]))` | an error that names the curly quote | yes |
| 9 | PQ2 | `rate(sum(x)[5m])`; also `sum(x)[5m]` | an error: ranges only allowed for vector selectors | yes |
| 10 | PQ5 | `{"http.requests"}` | "The current value of the `http.requests` metric." | yes |
| 11 | PQ6 | `-x ^ 2` | the negation of (x to the power of 2) | yes |
| 12 | PQ8 | `expr: up == 0` | an error: remove `expr:` | yes |
| 13 | RL1 | `- {source_label: [app], target_label: z}` | an error: unknown field `source_label` | yes |
| 14 | RL2 | `regex: '\Aapi\z'`, `action: keep`, label `app="api"` | kept | yes |
| 15 | Dec B8 | a route to `ghost`, and only `default` under `receivers:` | an error: undefined receiver "ghost" used in route | to write |
| 16 | AM1 | matcher `"my.label"="x"`, label `my.label=x` | the route of that matcher | yes |
| 17 | AM2 | `group_interval: 0s`, and the other cases in its row | an error for each | yes |
| 18 | AM3 (decision 3) | a root route without `receiver:` | an error: root route must specify a default receiver | to write |
| 19 | AM4 | matcher `t=~"[[:alpha:]]+"`, label `t=x` | the route of that matcher | yes |

**Package 2. Files and data**

| # | No. | Input | Expected | Test |
|---|---|---|---|---|
| 20 | GR1 | target B of type `__expr__` with `"$A * 2"`, and a target A | no finding | yes |
| 21 | GR2 | `apiVersion: dashboard.grafana.app/v1` with a clean dashboard in `spec` | no finding, and a note that `spec` was opened | yes |
| 22 | JY1 | `"debug": True` in line 4 | an error at 4:12 that names `True` | yes |
| 23 | JY2 | YAML → JSON: `image: {{ .Values.image }}` | an error: render the template first, or quote it | yes |
| 24 | TS1 | `Jul  1 09:00:00`; `hello 5` | an error: no year; not a date | yes |
| 25 | TF1 | a plan with `(imported from "i-1")` and a change | counts match, 1 import, 1 change | yes |

**Package 3. Containers**

| # | No. | Input | Expected | Test |
|---|---|---|---|---|
| 26 | DR2 (decision 7) | Compose → run: `command: --default-authentication-plugin=mysql_native_password` | the words behind the image, without `sh -c` | to write |
| 27 | DR3 | `docker run --no-healthcheck nginx:1.27` | `image: nginx:1.27` and a note | yes |
| 28 | DR4 | `docker run -c 512 nginx:1.27` | `image: nginx:1.27`, no `command` | yes |
| 29 | DR6 | Compose → run with `shm_size: 1gb` | a note that names `shm_size` | yes |
| 30 | DR7 | Compose → run: `networks: {back: {aliases: [db]}}` | `--network back --network-alias db` | yes |
| 31 | DR8 | Compose → run: `image: nginx:${TAG:-latest}`, volume `~/x:/y` | double quotes around `${…}`, and `~/` outside the quotes | to write |
| 32 | DR9 | `$ docker run nginx:1.27`, or with a byte order mark | `image: nginx:1.27` | yes |
| 33 | DL1 (decision 5) | `COPY --from=nginx /a /b` | a warning: read as the image `nginx:latest` | yes |
| 34 | KR1 | CPU `0x10`, `0b1`, `1e3m`, `100 m` | "not a valid CPU quantity" for all four | yes |
| 35 | CV1 | `effectiveUntil = 2027-03-01`, to Trivy | `CVE-2024-1111 exp:2027-03-01` | yes |
| 36 | CV2 | a `[[PackageOverrides]]` table before `[[IgnoredVulns]]` | `CVE-2024-1111` and one note | yes |
| 37 | CV3 | a Grype rule with `fix-state: not-fixed` | the entry, and a note for each dropped field | yes |

**Package 4. Pipelines and Linux**

| # | No. | Input | Expected | Test |
|---|---|---|---|---|
| 38 | CS1 | `*/60 * * * * /x`, and four more in T6 | `*-*-* *:00:00` | yes |
| 39 | CS2 | `17 * * * * root cd / && run-parts --report /etc/cron.hourly` | `User=root` and `ExecStart=cd /…`, with the shell note | yes |
| 40 | CS3 | `0 3 * * * FOO=bar /opt/x` | `Environment=FOO=bar`, `ExecStart=/opt/x` | yes |
| 41 | SU1 | `OnCalendar=*:00/60:00` | `oncalendar-invalid`, line 2 | yes |
| 42 | SU2 | `PrivateBPF=yes` | no finding | yes |
| 43 | SU4 (see decision 10) | `ExecStart=node a` | same warning, but the text says that systemd searches its own folders | yes |
| 44 | GL1 | `.s: &s` with a list, `script: *s` | no finding | yes |
| 45 | GL2 | `needs: [{job: lint, optional: true}]` without `lint` | no finding | yes |
| 46 | EX1 (decision 9) | `github.ref = 'x'`, without `${{ }}` | an error: GitHub refuses the workflow | to write |
| 47 | Dec B11 (decision 9) | `${{ github.ref == "refs/heads/main" }}` | an error that points to the double quotes | to write |
| 48 | EX3 | `case(github.ref == 'refs/heads/main', 'prod', 'dev')` | `prod` | yes |
| 49 | blog N1 | filter `*.ya?ml`, file `foo.yml` | a match | to write |
| 50 | blog N2 | `github.ref == 'refs/heads/main'`, job status failure | skipped | to write |
| 51 | blog N4 | the FAQ answer on `success()` | the rule that [blog-facts.md](blog-facts.md) gives under post 1, in five languages | to write |

**Package 5. Network and security**

| # | No. | Input | Expected | Test |
|---|---|---|---|---|
| 52 | SHARED-1 | `10.0.0.0/7`, `172.16.0.0/11`, `::/0` | not one single type | yes |
| 53 | SHARED-2 | `3fff::1`, `2001::1`, `64:ff9b:1::1`, `192.0.0.1`, `100::1` | documentation, Teredo, local-use, protocol assignments, discard | yes |
| 54 | SHARED-3 | `10.0.0.5:8080` | an error that names the port | yes |
| 55 | CIDR-1 | `10.0.0.0/24 # office` and `10.0.1.0/24` | `10.0.0.0/23` | yes |
| 56 | SPLIT-1 | `10.0.0.0/24` with the used block `10.0.0.0/26 # web` | 64 addresses used, and that block is not offered | yes |
| 57 | URL-2 | `“https://a.example/?a=1”` | host `a.example`, or an error that names the quotes | yes |
| 58 | IAM-1 | a GitHub trust policy without `sub` | not valid | yes |
| 59 | IAM-6 | `kms:Decrypt` in a bucket policy | not valid | yes |

**Package 6. Snapshots**

| # | No. | Input | Expected | Test |
|---|---|---|---|---|
| 60 | ALL1 | a value of 24,577 characters, then Save | the button says it is too large | yes |

- **I ran ten of these inputs again** in today's code: all chosen ones without a ready test, except the FAQ text (blog N4). They are LP2, AM3, DR2, DR8, EX1, B6, B8, B11, blog N1 and blog N2. All ten still give the wrong result. [M]
- **Done together:** CS1 with SU1 (one rule), CIDR-1 with SPLIT-1 (one line reader), EX1 with B11, and blog N2 with N4 and the first post in [blog-facts.md](blog-facts.md).
- **Repairs that free places:** if a decision is no, take the next from this list [O]: JWT-4, CERT-2, CERT-3, LP8 (nearly done with LP1), LP5, EN3, EN2, SL1, KR2 (same change as KR1), CIDR-2, TF2, TF3, CR2.

### The site points

The 25 rows marked "Set" in table A: phone S1, P3, P1, step 1, Dec S10, P21, P22, P6, P4, step 1, P5, P9, SP1, phone K1, phone S2, phone T1, phone T2, phone T3, phone L1, phone L2, phone A4, R1, P12, P11, P25, P28, P19, step 1. Next in line: P18, P16, P15, phone S3, phone A3.

**Before the release:** the site points change visible text or links, so each needs its line in the search guard (`npm run seo:diff`). No title, description or address changes.

## 4. Files, so that two people never get the same one

One person for each package. Every path below exists today, and none stands in two packages (118 files, checked by script) [M]. The test file beside each engine belongs to the same person. Names are only given where [rules.md](../../plans/growth-2027-01/rules.md) already fixes the owner; the rest is for Daniel Brooks to hand out.

| Package | Repairs | Files | Shared, languages |
|---|---|---|---|
| 1. Rules and alerts | LK, LP, PQ, RL, AM, B6, B8 | `src/lib/alertlint/`: engine.ts<br>`src/lib/logql-promql/`: engine.ts, examples.ts<br>`src/lib/promql-explainer/`: engine.ts<br>`src/lib/prometheus-relabel-tester/`: engine.ts<br>`src/lib/alertmanager-route-tester/`: engine.ts | – |
| 2. Files and data | GR1, GR2, JY1, JY2, TS1, TF1 | `src/lib/grafana-dashboard-validator/`: parse.ts, rules.ts<br>`src/lib/json-yaml-converter/`: diagnose.ts, normalize.ts<br>`src/lib/timestamp-converter/`: engine.ts<br>`src/lib/terraform-plan-summarizer/`: engine.ts, text-parser.ts, json-parser.ts | – |
| 3. Containers | DR, DL1, KR1, CV | `src/lib/docker-run-to-compose/`: engine.ts<br>`src/lib/dockerfile-linter/`: rules.ts<br>`src/lib/k8s-resources/`: engine.ts<br>`src/lib/cve-ignore/`: engine.ts | – |
| 4. Pipelines and Linux | CS, SU, GL, EX, B11, blog N1, blog N2 | `src/lib/cron-systemd/`: engine.ts<br>`src/lib/systemd-lint/`: calendar.ts, directives.ts, rules.ts<br>`src/lib/gitlab-ci-validator/`: engine.ts<br>`src/lib/github-actions-expression-tester/`: engine.ts, if-footgun.ts, functions.ts, glob.ts, render.ts, conformance.ts | – |
| 4a. FAQ text | blog N4 | `src/data/tool-faqs/`: en.ts, de.ts, es.ts, fr.ts, pt-br.ts | **Shared: Julien Moreau. Five languages** |
| 5. Network and security | SHARED-1 to 3, CIDR-1, SPLIT-1, URL-2, IAM-1, IAM-6 | `src/lib/subnet-calculator/`: engine.ts<br>`src/lib/ip-converter/`: engine.ts<br>`src/lib/cidr-checker/`: engine.ts<br>`src/lib/subnet-splitter/`: engine.ts<br>`src/lib/url-codec/`: engine.ts<br>`src/lib/aws-iam-policy-generator/`: engine.ts<br>`src/components/`: AwsIamPolicyGeneratorPlayground.astro | – |
| 5a. Address types | SHARED-1, SHARED-2. Before package 5 | `src/lib/`: ip-core.ts | **Shared: Rohan Deshmukh** |
| 6. Snapshots | ALL1, phone S1, phone S2 | `src/lib/tool-state/`: wire.ts, snapshots.ts | **Shared:** one person for all three |
| 7. Phone | phone T1, T2, T3, L1, L2 | `src/components/`: DockerfileLinterPlayground.astro, GrafanaDashboardValidatorPlayground.astro, JsonYamlConverterPlayground.astro, K8sLabelSelectorTesterPlayground.astro, SystemdUnitValidatorPlayground.astro, CronToSystemdPlayground.astro, EnvCheckerPlayground.astro, Base64Playground.astro, UuidUlidGeneratorPlayground.astro, SlugifyPlayground.astro, JwtDecoderPlayground.astro, ChmodCalculatorPlayground.astro, MacFormatterPlayground.astro, TimestampConverterPlayground.astro, AlertmanagerRouteTesterPlayground.astro | – |
| 8. Search, menus, shared texts | P3, P1 (step 1), P12, R1, K1, the class for T2, P9, P11, P25 | `src/styles/`: global.css<br>`src/i18n/ui/`: en.ts, de.ts, es.ts, fr.ts, pt-br.ts<br>`src/i18n/pages/`: en.ts, de.ts, es.ts, fr.ts, pt-br.ts<br>`src/components/`: MegaMenu.astro, CommandPalette.astro, ToolsCatalog.astro, SearchPage.astro, ToolCrossLinks.astro<br>`src/lib/palette/`: match.ts<br>`src/pages/`: 404.astro | **Shared: Mia Torres** (`global.css`, `src/i18n/`). **Five languages:** P3, P9, P11, P25 |
| 9. Course and page text | P4, P5, P6, P22, P21, P19, P28, Dec S10, phone A4 | `src/pages/mission-90/`: index.astro, job-ready.astro<br>`src/components/mission90/`: MissionDay.astro<br>`src/pages/learn/`: index.astro<br>`src/pages/learn/roadmaps/`: [slug].astro<br>`src/data/`: roadmaps.ts<br>`src/data/variants/`: cron.ts<br>`src/components/page/`: InfoPage.astro<br>`src/components/tests/`: TestRunner.astro<br>`src/content/mission90/`: day-005.md, day-010.md, day-024.md, day-027.md, day-032.md, day-033.md, day-047.md, day-050.md, day-069.md, day-071.md, day-076.md<br>`src/pages/`: index.astro, subnet-calculator.astro, github-actions-validator.astro<br>`src/pages/de/`: index.astro, subnet-calculator.astro, github-actions-validator.astro<br>`src/pages/es/`: index.astro, subnet-calculator.astro, github-actions-validator.astro<br>`src/pages/fr/`: index.astro, subnet-calculator.astro, github-actions-validator.astro<br>`src/pages/pt-br/`: index.astro, subnet-calculator.astro, github-actions-validator.astro<br>`src/pages/chmod-calculator/`: [octal].astro<br>`src/pages/de/chmod-calculator/`: [octal].astro<br>`src/pages/es/chmod-calculator/`: [octal].astro<br>`src/pages/fr/chmod-calculator/`: [octal].astro<br>`src/pages/pt-br/chmod-calculator/`: [octal].astro | **Five languages:** P6 (home pages), P19, P28, P21 (chmod pages) |
| 10. Fonts | SP1, if decision 12 is yes | `src/layouts/`: Layout.astro | Every page |

- **Not touched by the set:** `src/data/tools.ts` and `src/components/playground/`. The first of them is needed for the second step of P1.
- **Order:** package 5a before 5. In package 8 the class for T2 before package 7 uses it. Blog N4 after blog N2.
- **One tool, two packages:** the phone package changes only the look of 15 tool components. Their engines belong to others, so both can work at the same time.
- **After each tool repair,** read that tool's page and FAQ for a sentence about the old behaviour. I checked only the repairs that wait for a decision, and found none there.

## 5. Larger points, not chosen

Sizes [E] come from the source files. "M + M" means two pieces of work.

| Work | Size | No. | Note |
|---|---|---|---|
| Engine for real expressions in the Loki tester | L | Dec B5, LK10, LK4 | Error ratios, `json`, `logfmt`, functions in annotations |
| Real ratios and `topk` in the LogQL helper | L | Dec row 8 | After LP1 and LP9, which only refuse them |
| All AWS services and three more kinds of policy | L | Dec rank 3, IAM-8 | Useful only before 2027-03-31. Licence first: decision 14 |
| Grafana dashboards in format V2 | L | Dec row 36 | The V1 form is in the set (GR2) |
| Other ways of counting tokens | L | Dec row 41 | Each one is a large download. Where a vendor counts only through its own API, it is out of reach: pasted text would leave the browser |
| docker run: read commands as people paste them | M + M | DR11, DR1 | The most important of these [O]: 75,325 views on one public question (2026-12-25), and wrong files today |
| Dockerfile: lines that Docker refuses, and Hadolint codes | M + M | DL2, Dec row 33 | DL2 first |
| GitLab limits and keywords; files with `spec:` | M + M | Dec B3, GL3 | Somebody must keep the keyword list up to date |
| Whole crontab to timers | M | Dec B7, CS9 | One timer for each line |
| Env checker: Django, Laravel, NestJS, C#, Rust | M | EN1 | **First step S:** change "Safe to remove" to "Not found in this code" |
| GitHub validator: contexts, other files, cron, three rules | M each | keywords N3, GV1, GV2, GV5 | Text in five languages. N3 first: it is rated High |
| VRAM: shape of new models, then the models | M + M | VR2, VR1 | VR3 and VR4 in the same change. New models appear all the time, so somebody must look every few months |
| Error announcements | M + M | phone A1, phone A6 | Copy the 600 ms pause of the subnet calculator into seven tools |
| Save exam answers, question numbers | M | Dec B12, P32 | December said S for saving alone |
| Everyday words for tools, then in five languages | M + M | P1 (step 2), P2 | A new field in `src/data/tools.ts`, not `keywords` |
| Links between guides, posts, sheets, lessons and tools | M + M + M | P27, search 2, P4 (step 2) | Start with the 30 links |
| See the result on a phone | M | phone L4 | A small "See result" link |
| Keyboard in the AWS action list | M | phone K2 | Before the list grows |
| Changelog with real changes; kinds in search results | M + M | P7, P14 | Needs an owner for each release |
| "Coming Soon" on two pages | M | P17 | Decision 13 |
| Cards for guides; more text on model pages | M + M | search 9, search 13 | Low value today |
| Certificates: signing requests | M | Dec row 35 | A reader for the format exists |
| Time: zone names and `now-1h` | M | Dec row 17 | – |
| CIDR checker with netmasks | M | CIDR-3 | Together with CIDR-2 and ranges (Dec row 12) |
| Link and snapshot of the cron tester | M | CR5 | With CS5 |
| systemd: drop-in files, values, Podman files | M + M | SU3, Dec row 38 | SU3 needs a choice first: an extra button, or softer words |
| Case converter: digits and lists | M | Dec row 27 | – |
| Kubernetes: paste a manifest; read `--show-labels` | M + M | Dec rank 56, LS5 | – |
| Smaller extensions | M each | CV4, Dec rank 37, RX3, Dec rank 45, PQ11, SUBNET-5, HASH-1, Dec row 21, AM6 | Comfort, not faults |
| Size: answer "500 hosts" | M | P19 (step 2) | A new feature |
| The Linux guide | not estimated | – | 24,103 page elements. Splitting it changes addresses, so Marta Kowalczyk decides |

The 199 small tool repairs that are not chosen are the rows of table B with size S and no "Set".

## 6. Repairs that touch several tools

| Repair | Tools | In the set |
|---|---|---|
| ALL1, phone S1, phone S2: snapshots | 41 | Yes |
| Phone T1 and T2: touch size | 12 | Yes |
| SHARED-2, SHARED-3: address types, ports | 3 | Yes |
| SHARED-1: whole blocks | 2 | Yes |
| CS1 with SU1: impossible timers | 2 | Yes |
| CIDR-1 with SPLIT-1: comments in lists | 2 | Yes |
| CR2: `fri-sun` | 2 | No, next in line |
| Quotes, byte order marks and `\n` around pasted text: SUBNET-2, JWT-3, JWT-6, CERT-1, CERT-3, TS5, UU2, EN2, B64-4, CR1 | 8 | No. One shared small function would serve all of them. Size M as one piece of work [E] |
| Phone A1: error pause | 7 | No, M |

## 7. Decisions

| # | Question | Who | My advice [O] |
|---|---|---|---|
| 1 | LP2: should `count_over_time` become `increase`? | Rohan Deshmukh, through Daniel Brooks | Yes: today's output counts the wrong thing, and the test and the example that pin it must change too. In the set |
| 2 | RL4: `source_labels: app` without brackets is accepted on purpose | Daniel Brooks | Keep the result, but add a warning that Prometheus refuses it. Not in the set |
| 3 | AM3: a root route without a receiver is only a warning | Daniel Brooks | Make it an error, because Alertmanager does not start with such a file. In the set |
| 4 | GR3: raise the known Grafana format from 41 to 42 | Daniel Brooks | Yes, but in the next round: it changes the FAQ in five languages and only removes a mild note |
| 5 | DL1: `COPY --from=nginx` is an error today | Rohan Deshmukh, through Daniel Brooks | Make it a warning with a true text, because Docker builds the file. In the set |
| 6 | DL3: report `TOKEN_FILE` and `MAX_TOKENS` as secrets? | Daniel Brooks | Follow Docker's own check and stay silent, because false alarms teach people to ignore the real ones. Not in the set |
| 7 | DR2: two tests ask for the shell in front of `command:` | Rohan Deshmukh, through Daniel Brooks | Change the tests: Docker Compose itself splits the words, and today MySQL does not start. In the set |
| 8 | JWT-1: is a token expired at the exact second of `exp`? | Daniel Brooks | Yes, the standard says "on or after"; change one character and one test when somebody is in that folder |
| 9 | `src/lib/github-actions-expression-tester/conformance.ts:128` stores the wrong result for `merge me` | Rohan Deshmukh, through Daniel Brooks | Change the stored result to "GitHub refuses the workflow" together with EX1 and B11; the other stored cases with `${{ }}` inside text stay |
| 10 | SU4 and keywords N2: Tunde Bakare wants to keep the warning on `ExecStart=node` with a true text, Nikhil Bhatt wants to remove it | Rohan Deshmukh | Correct the text now, which both agree on, and make `./run.sh` stricter later: today it gets the same mild warning |
| 11 | Dec B13 | Daniel Brooks | Settled in this goal |
| 12 | SP1: text appears sooner, but in a system font for a moment | Founder | Yes, after one look at a real phone: it is the largest gain in speed for the least work |
| 13 | P17: two sections promise a command-line version without a date | Founder | Remove them if nobody is building it |
| 14 | Dec rank 3: may we ship Amazon's list of services? | Founder | Ask AWS or a lawyer this month, because the chance ends on 2027-03-31 |
| 15 | P10: who makes the site | Pushkar Kumar and Asif Khan | Write two sentences each; nobody else should invent them |
| 16 | P8: show "Loki Alert Rule Tester" instead of "AlertLint" in lists | Founder | Yes, nobody searches for the old name; but it changes a link on every page, so release it by itself |
| 17 | Search 4, 5 and 11: new descriptions and titles T2 to T5 | Daniel Brooks | Accept T3 and T4, leave T2 and T5 for later |
| 18 | VR3: right model sizes change the figures in the descriptions of the model pages | Daniel Brooks | Do it once, together with the new formula (VR2), so that the pages change only one time |
| 19 | Search 6 and 7: Search Console and Bing | Founder | Look up the seven pages before the release; open Bing Webmaster Tools the same day |
| 20 | Search 8: more cheat sheets? | Founder | Keep the rule: if none of the four pages is indexed on 9 January, stop |
| 21 | Search 12: three more pages in the weekly sample | Founder | Yes, but note the date, because the totals change |
| 22 | P31: which commands should the sample mission show? | Daniel Brooks | Only commands that the first mission accepts |

## 8. Is anything missing?

Counted by script: every number below stands in the first column of exactly one row of table A or B. [M]

| Source | Findings | Where | Duplicates named |
|---|---|---|---|
| tools-observability.md | 79 | Table B | ALL1 = X1; PQ2 = keywords N6 |
| tools-ci-linux.md | 54 | Table B | SU4 = keywords N2 |
| tools-containers-ai.md | 61 | Table B | X1 = ALL1 |
| tools-network-security.md | 60 | Table B | none |
| keywords.md, section D | 6 | Table B | N2 = SU4; N6 = PQ2 |
| blog-facts.md, section 5 | 4 | Table B | none |
| **New tool faults** | **264** | 261 rows, because three were found twice | |
| December only | | 39 more rows, so 300 in all | |
| phone-keyboard-speed.md | 26 | Table A | none |
| site.md | 32 (P1 to P32) | Table A: 33 rows. P13 stands with P3 and P32 with B12; P1, P4 and P19 have two steps | P2, P3, P5, P6, P7 and P15 stand with the December points they repeat |
| search.md, section 6 | 13 | Table A | search 1 = Dec S10; search 7 = rank 1; search 10 = P2 |
| New here | 1 (R1) | Table A | none |

**The December points**

| Points | Where |
|---|---|
| B1, B2 | Repaired in December |
| B3 to B11, B13 | Table B |
| B12, S1 to S10 | Table A |
| Ranks 3, 7 to 11, 18 to 23, 27 to 31, 33, 36, 37, 39, 45, 47, 50, 55, 56 | Table B |
| Ranks 1, 5, 12, 40, 46, 52, 53, 54, 57, 59, 60 | Table A |
| Rank 2 | Done. What is left: keywords N3 to N5, GV1 to GV5 |
| Ranks 4, 13, 24, 26, 32, 34, 38, 51 | Articles, not repairs |
| Ranks 41, 48, 49 | New tools and pages, not repairs |
| Ranks 6, 14 to 17, 25, 35, 42, 43, 44, 58 | Steps for the founder, and measurement |

**Not checked:** I took severity, size and proof from the source files and tried only the inputs named in section 3. None of the repairs was built, so a size can turn out wrong.
