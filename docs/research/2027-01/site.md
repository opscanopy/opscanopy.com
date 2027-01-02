# The site: what to add or improve

By Leila Haddad (Product & Feature Researcher), 2027-01-01. Part 1 of the founder's order. Live build `bf74ec6`. Nothing outside this file was changed.

## Summary

- The site works: every page type opened on a phone (360 px) and a computer (1280 px) without a broken layout. Visitors are mostly slowed by finding things and by text that is out of date.
- **Finding a tool is the weakest part.** Of 97 everyday words and questions, 35 find nothing in the `/tools/` filter. The Ctrl+K search answers "password" with a Kubernetes tool.
- Some pages contradict themselves. Mission 90 says all 90 days are live, and also speaks of "days that aren't written yet".
- 41 pages show raw backticks, for example `` `chmod 755 file` `` with the marks visible. A ready helper in the code fixes most of them.
- The course and the tools hardly know each other: 4 of 90 lessons link to a tool, and no tool page links to a lesson.
- From December, all of S1 to S8 and B12 are still there. S10 is half repaired. S9 belongs to Devika Menon.
- The list at the end has 36 points; 24 are clear and small enough to repair in this goal.

## How to read this file

- **[M]** measured or seen by me on 2027-01-01, **[E]** estimate, **[O]** opinion. Severity and size follow [rules.md](../../plans/growth-2027-01/rules.md).
- S1 to S10, B12 and "rank" numbers are from December. Read them with `git show research/2026-12:docs/research/site-audit.md` and `opportunities.md`. New points are P1 to P32.
- I used one headless Chrome, a fresh profile for each page or errand, and blocked analytics. Source lines are from this branch.
- Left to others: tool results, keyboard, accessibility, speed, search appearance, blog facts. Link counts for search are in [search.md](search.md); here I only look at whether a reader can get from one page to the next.

## December points: status today

| No. | Point | Status | What I saw [M] |
|---|---|---|---|
| S1 | `/tools/` filter misses everyday words | **Still there** | `tls` and `password` show 0 of 42 tools. Wider than thought: see P1 |
| S2 | Ctrl+K knows only tools | **Still there** | "sre roadmap" finds nothing. `tls` lists the Prometheus Relabel Tester first and not the Certificate Decoder |
| S3 | No learning track for CI/CD, Terraform or observability | **Still there**, and partly easy to solve | Our own course has lessons on them that the roadmap never links: see P5 |
| S4 | "A mission at the end of every week" | **Still there** | There are missions in 10 of 13 weeks; weeks 5, 9 and 10 have none. The claim is on 7 pages: see P6 |
| S5 | Only three cheat sheets | **Still there** | docker, openssl, jq. Stop rule of rank 40 applies until 2027-01-09 |
| S6 | "We have none yet" on `/verify-ai/` | **Still there** | Same sentence: see P15 |
| S7 | Changelog never says what changed | **Still there** | One new date, 27 December, for the GitHub Actions Validator. Nothing says what was repaired: see P7 |
| S8 | English taglines on the translated tool lists | **Still there**, with a worse effect | On `/de/tools/`, `Zertifikat`, `Netzwerk` and `Passwort` find 0 of 42 tools: see P2 |
| S9 | Slow first paint on a slow phone | **Not measured again** | Devika Menon owns speed |
| S10 | "GitHub schedules run only in UTC" | **Changed** | The three cron pages and the post still say it. Gone: the validator now warns that `Mars/Olympus` does not exist |
| B12 | Practice test loses answers on reload | **Still there** | Answered 3 questions in [DVA-C02](https://opscanopy.com/tests/aws-developer-associate/dva-c02-full-mock-exam/) ("QUESTION 4 OF 65, 5% complete"), reloaded: "QUESTION 1 OF 65, 0% complete" |

**Smaller December points** [M]. Still there: the "⌘K" on the 404 page (P12), the two "Coming Soon" sections (P17), the awkward sentence on `/about/` (P10), the repeated question in the job-ready list (P30), `systemctl` missing in the missions (P31), and no way to start the subnet calculator from a number of hosts (P19).

**One correction to December.** The phone menu does not list the six oldest tools. It lists the first tool of each of the first six categories (`src/components/Header.astro:78-86`).

## Errands

Steps are taps from the English home page on a 360 px phone, unless the row says otherwise. Typing is noted separately. All [M].

| Errand | Path | Steps | Where it stalled | Found? |
|---|---|---|---|---|
| "My GitHub workflow does not start" | Menu → GitHub Actions Validator | 2 | The validator page never links our post "Why your workflow didn't trigger". The link to the Expression Tester, which simulates triggers, is at 14,433 of 17,534 px. The sentence finds nothing in the filter or Ctrl+K | Partly (P3, P4) |
| Same, through `/search/` | Menu → Search → type | 2 + typing | 45 results. Course day 32 is first, the right post second | Yes |
| "Which subnet fits 500 hosts" | Menu → Browse tools → type → Subnet Calculator → scroll | 3 + typing | The calculator is not in the phone menu. `500 hosts` finds nothing in the filter and is an error in the calculator. The table that says /23 = 510 is at 4,412 px | After scrolling (P19) |
| "Decode this certificate" | Menu → Browse tools → type → Certificate Decoder | 3 + typing | `decode certificate` finds 0 tools, `certificate` finds 1 | On the second try (P1) |
| "I want to learn Kubernetes" | Menu → Learn → Kubernetes → Pods | 4 | Reaches one guide of 54,816 px. It links to the course start page, but not to the course days on Kubernetes | Yes, but the lessons stay hidden (P4) |
| "Is it safe to paste a token here" | Menu → Browse tools → type `token` → JWT Decoder → "How we prove that" | 4 + typing | Good path. `/security/` then names the privacy page and SECURITY.md without a single link. In `/search/`, "is it safe" puts a cron page first | Yes (P11) |
| "Who makes this" | Scroll to the footer → About | 1 | The link is at 12,224 px. Two people are named, one is described, neither has a link | Partly (P10) |
| "Practise for an AWS exam" | Practise for a certification → DVA-C02 → Start test | 3 | No stall. But `/search/` for "aws exam" shows no practice test in its first six results | Yes (P3) |
| "I need a kubectl cheat sheet" | Menu → Learn → cheat sheets | 3 | Cheat sheets are not in the menu. There is no kubectl sheet (S5) | No |
| "My pod is in CrashLoopBackOff" | Menu → Search → type | 2 + typing | Three course days on top, which is right | Yes |
| German visitor: "Zertifikat prüfen" | `/de/` → Menu → Tools → type `Zertifikat` | 2 + typing | 0 of 42 tools. `/de/search/` puts the right tool first | Not in the tool list (P2) |
| Returning visitor: "What is new?" | Scroll to the footer → Changelog | 1 | The link is at 12,268 px. The page shows dates, not changes. The newest post is from 23 October | No (P7) |
| "This result looks wrong" | Subnet Calculator → footer → Contact | 1 | No report link in the page itself. The footer link is at 10,160 px | After scrolling (P9) |

## Findings

### Finding a tool or a page

| No. | Page and how to see it | What happens [M] | What should happen, and the repair | Severity, size |
|---|---|---|---|---|
| P1 | [/tools/](https://opscanopy.com/tools/): type `decode certificate`, `tls`, `csr`, `password`, `podman`, `guid`, `dotenv`, `helm`. Then the same words in Ctrl+K | Filter: nothing for any of them. It wants the exact words in the exact order. Ctrl+K gives `password` → Kubernetes Label Selector Tester, `csr` → GitHub Actions Validator, `podman` → IP Address Converter. It accepts any text that has the letters somewhere in order | Match each typed word by itself. Add everyday words per tool **in a new field**, because `keywords` also goes into the structured data and `llms-full.txt`. Allow the loose letter match on names only | Medium, M (loose match alone: S) |
| P2 | [/de/tools/](https://opscanopy.com/de/tools/): type `Zertifikat`, `Netzmaske`, `Passwort`, `Zeitplan` | 0 of 42 each time. Only English words work. I tested German; the other three use the same English word lists | Put everyday words in five languages into the new field of P1 | Medium, M |
| P3 | `/tools/`, Ctrl+K and the Tools menu: type `workflow not triggering` | No tool matches, and none of the three points to the whole-site search. [/search/](https://opscanopy.com/search/?q=workflow%20not%20triggering) puts the right post first for the same words | Add "Search the whole site for …" to the three empty states, with a link to `/search/?q=` | Medium, S |
| P13 | Header on a computer: click the search icon marked "Ctrl K", then press Ctrl+K | The click opens `/search/`, which covers everything. The keys open a box that knows only tools. One label, two searches | Add a last line "Search everything for …" to the Ctrl+K box. Later: posts and guides in it (rank 52) | Medium, S |
| P14 | [/search/](https://opscanopy.com/search/): `aws exam`, `terraform`, `password` | First six for "aws exam": no practice test, a Terraform guide on top. "terraform": five course days and a post, but not the Terraform tool. Results do not say whether they are a tool, post, lesson or test | Show the kind on each result, and give tool pages and test pages more weight | Medium, M |
| P16 | `/tools/`, Sort → "Newest" | Sorts by the last **change**. Under Observability, the Grafana Dashboard Validator, Alertmanager Route Tester and Prometheus Relabel Tester lead because all changed on 8 October | Call it "Recently updated" in five languages | Low, S |
| P8 | Tools menu, phone menu, home page, `/tools/`, changelog | The Loki Alert Rule Tester is called "AlertLint" everywhere except on its own page. The code itself notes that nobody searches for that name. It is the first tool in the phone menu | Show "Loki Alert Rule Tester" in lists; keep AlertLint on the tool page | Medium, S |
| P18 | Phone menu on any page | Six tools are listed: AlertLint, CVE-Ignore Converter, GitHub Actions Validator, Cron Expression Tester, Regex Log Tester, Env Example Checker. Search comes last, after 11 other links. The phone header has no search button. Cheat sheets are missing | Put Search first. List the tools most people need, for example Subnet Calculator, JWT Decoder, Cron and GitHub Actions [O]. Add cheat sheets | Medium, S |
| P20 | Tools menu on a 1280 × 900 screen | The panel stops at 560 px although the screen has room. Docker, Scheduling, Config, IaC and AI are cut off and need scrolling inside the panel | Let it use the height of the screen | Low, S |

### Text that is wrong, unfinished or unclear

| No. | Page and how to see it | What happens [M] | What should happen, and the repair | Severity, size |
|---|---|---|---|---|
| P21 | [/chmod-calculator/755/](https://opscanopy.com/chmod-calculator/755/) under the result; [/security/](https://opscanopy.com/security/); [/learn/roadmaps/devops/](https://opscanopy.com/learn/roadmaps/devops/); [/mission-90/day/3/](https://opscanopy.com/mission-90/day/3/) (open a question) | Raw backticks around commands on 41 English pages: 23 lessons, 5 chmod pages and 13 others. I checked six by eye. Two more posts and a guide also contain backticks; I did not check whether those are faults | Show them as code. `src/lib/inline-code.ts` already does this for other parts of the same pages. Leave "copy answer" and the structured data as plain text | Medium, S |
| P22 | [/mission-90/](https://opscanopy.com/mission-90/), last paragraph | "The early feedback shapes the days that aren't written yet." The top of the page says "All 90 days and 10 missions are live now" | "Your feedback decides what I improve next." Also change "I'm building this in the open, one day at a time" | Medium, S |
| P6 | Home page in five languages, [/learn/](https://opscanopy.com/learn/), `/mission-90/` (top, heading "Every week ends in a broken system", FAQ) | The promise of a mission every week is not true (S4) | "ten missions along the way" | Medium, S |
| P23 | [/mission-90/missions/](https://opscanopy.com/mission-90/missions/), last paragraph | "Unlocked once you reach its day", and in the next sentence "live and free to play now". All ten can be opened at once | Delete "and unlocked once you reach its day" | Low, S |
| P17 | [/env-example-checker/](https://opscanopy.com/env-example-checker/) and [/loki-alert-rule-tester/](https://opscanopy.com/loki-alert-rule-tester/), section "Coming Soon", in five languages | A command-line version and a GitHub Action are promised with sample output, but without a date. The Loki page promises them in a second place too | Founder decides. If nobody is building them, replace the section with how to do the same check in CI today | Medium, M |
| P10 | [/about/](https://opscanopy.com/about/) | "a software developer and DevOps engineer interested in DevOps". Pushkar Kumar has one weak paragraph, Asif Khan only a name. The course page names only Pushkar | The two people write two sentences each, with a link to a public profile if they want one. Nobody should invent facts about them | Medium, S |
| P24 | [Any answers page, for example AIF-C01 mock 2](https://opscanopy.com/tests/aws-ai-practitioner/aif-c01-mock-exam-2/review/), intro | "take the set under timed conditions first". The test has no timer, by a decision of September | "take the set first, with your own timer if you like" | Low, S |
| P25 | `/security/`, "What this does NOT protect you from" | "each tool page lists what it deliberately does not look at". The CIDR Checker and the Subnet Splitter list nothing of the kind | "many tool pages list". On a page about trust, every sentence must hold | Medium, S |
| P15 | [/verify-ai/](https://opscanopy.com/verify-ai/) | "we have none yet" about proof, and the label "The four V1 tools", which is an internal name | Remove "and we have none yet — so there are no quotes above". Say "The four tools that check AI answers" | Low, S |
| P26 | [/es/search/](https://opscanopy.com/es/search/) and the English page | Spanish text promises "todas las herramientas, guías". A search for `kubernetes` gives 29 results, none of the ten shown is a guide, because guides exist only in English. The English text forgets lessons, tests and cheat sheets | Name what is covered, and link translated pages to the English search | Low, S |

### Getting from one page to the next

| No. | Page and how to see it | What happens [M] | What should happen, and the repair | Severity, size |
|---|---|---|---|---|
| P4 | Course lessons, for example [day 32](https://opscanopy.com/mission-90/day/32/) (GitHub Actions) | Only 4 of 90 lessons link to one of our tools: days 11, 19, 60 and 61. No tool page links to a lesson | One line "Try it with our tool" in about 11 lessons where the match is plain (list below). A link back from the tool page is a second step (M) | Medium, S |
| P5 | [/learn/roadmaps/devops/](https://opscanopy.com/learn/roadmaps/devops/) | The Git step leaves our site for git-scm.com. CI/CD and Observability offer only tools, nothing to read. Terraform is not a step at all, though the text below names it | Link our own lessons: Git days 17 and 18, CI/CD days 31 to 34, observability days 60 and 61, Terraform days 76 to 78 | Medium, S |
| P27 | Guides and posts, for example the [Kubernetes guide](https://opscanopy.com/learn/guides/kubernetes-for-devops/) | No guide links to a post (0 of 15), 4 of 36 posts link to a guide, and no post links to a cheat sheet. Our post on OOMKilled never appears in the Kubernetes guide | Add links where the reader needs them. Rafael's [30 links](search.md) cover part of this; do those first | Medium, M |
| P28 | [/github-actions-validator/](https://opscanopy.com/github-actions-validator/), "Read more about this" | Lists only the post on security mistakes | One sentence with the link on the validator page. A post can name only one related tool (`src/content.config.ts:29`), so the automatic list cannot do it | Medium, S |
| P29 | Timestamp, UUID, Case, Slugify, URL, Data Size and Systemd Unit Validator pages | Nothing to read next: no post, guide or sheet. For systemd we have both a post on timers and lesson day 10 | Link the two for systemd now. Leave the others until something useful exists [O] | Low, S |
| P12 | [/no-such-page/](https://opscanopy.com/no-such-page/), also `/de/gibts-nicht/` | "or press ⌘K to search", also on a phone without a keyboard, and on Windows where the key is Ctrl. There is no search link. German visitors get the English page | Replace the key with a link to `/search/`. A search filled with the words of the address would be better still (M) | Medium, S |
| P11 | `/security/` and [/terms/](https://opscanopy.com/terms/) | `/security/` names the privacy page, SECURITY.md and `/.well-known/security.txt`. Its text has no link at all. `/terms/` names the Contact page without a link | The page template already has a row of buttons (`links`). Fill it in | Medium, S |

### Trust and coming back

| No. | Page and how to see it | What happens [M] | What should happen, and the repair | Severity, size |
|---|---|---|---|---|
| P7 | [/changelog/](https://opscanopy.com/changelog/) | 42 tools with a date. 31 of them show 8 October. Visitors read "a git-derived, honest recency signal". `/security/` promises "credit in the changelog when a fix ships", but there is no place for it | A hand-written list, newest first: date, tool, one sentence. Start with the 27 December repair. Keep the dates below it | Medium, M |
| P9 | Every tool page | No way to say "this result is wrong" near the result. The footer is the only route | A line at the end of each tool page: "Wrong result? Tell us", to the GitHub form or the email. **Never** put the input into that link | Medium, S |
| P19 | [/subnet-calculator/](https://opscanopy.com/subnet-calculator/): type `500 hosts` | "Not a valid IPv4/IPv6 address or CIDR." The size table jumps from /22 to /16 | Add /17 to /21 to the table. Accept "500 hosts" and answer /23; that is a new feature for the tool's owner (M) | Medium, S |
| P32 | Practice test, any question | The only buttons are Previous and Next. In a 65-question exam nobody can mark a question or jump to one | Do it together with B12: save the answers, and show a row of question numbers | Medium, M |
| P30 | [/mission-90/job-ready/](https://opscanopy.com/mission-90/job-ready/) | The question about absolute and relative paths appears twice: days 2 and 3 | Replace one of them | Low, S |
| P31 | [Week 1 mission](https://opscanopy.com/mission-90/missions/week1-server-down/) | `systemctl` is "not available on this training box". The sample on the home page and the course page uses it to win | Change the sample to commands that the mission accepts | Low, S |

**Lessons for P4** (titles from `src/content/mission90/`): 5 permissions → chmod Calculator; 10 systemd → Systemd Unit Validator; 24 Dockerfiles → Dockerfile Linter; 27 compose → Docker Run to Compose; 32 and 33 GitHub Actions → GitHub Actions Validator; 47 IAM → AWS IAM Policy Generator; 50 VPC subnets → Subnet Splitter; 69 Services → Label Selector Tester; 71 requests and limits → Resource Calculator; 76 Terraform apply → Terraform Plan Summarizer.

**What a returning visitor already has** [M]: recently used tools appear under "Jump back in" on the home page and `/tools/`. On the home page that row starts 1,579 px down, below the first screen. [O] That is good enough while so few people return.

## Pages I opened

Each at 360 px and at 1280 px [M]: home; `/tools/` and all 13 category pages; `/search/`; `/learn/`, both list pages, 3 roadmaps and 2 guides; `/blog/`, 2 tag pages and 2 posts; `/mission-90/`, setup, 2 course days (32 and 74), missions, 2 missions and job-ready; `/tests/`, 2 categories, 2 tests and 2 answers pages; `/cheatsheets/` and all 3 sheets; `/verify-ai/`, `/changelog/`, `/about/`, `/contact/`, `/privacy/`, `/security/`, `/terms/`; the 404, offline and 500 pages; 6 tools; 5 pages for single values (subnet /23, chmod 755, cron at midnight, cron every 30 minutes, Llama 3.1 8B); and 7 translated pages.

- The text and links of the other 88 course days were read by script.
- **There are no embed pages.** The security rules also forbid other sites to embed a tool.
- No problem found on `/contact/`, `/privacy/`, `/offline/`, the cheat sheets, or the category pages beyond those with one tool (December).
- Dates and names are good on tools, posts, guides and cheat sheets. The Kubernetes guide shows its last update, 27 June 2026.

## Not tested, and why

- Real phones, Safari and Firefox: only headless Chrome is available here.
- Whether `hello@opscanopy.com` answers, and the X account: that would mean writing to them or signing in.
- The translated pages in full. I ran the German tool filter and German and Spanish searches.
- How often visitors meet each point: Google reports 5 clicks in four weeks, so values below are my judgement, not traffic.

## Candidates for part 1

Ordered by value, then effort. Value: 3 = helps many visitors or removes a false statement, 2 = helps some, 1 = polish. All values and efforts are [O]/[E]. Evidence is the finding of the same number, measured on 2027-01-01.

Any change to visible text needs the search guard (`npm run seo:diff`) before release. Titles and descriptions stay as they are.

| # | Point | Page | Value and reason | Effort | Risk to existing pages | Evidence | Repair in this goal? Source |
|---|---|---|---|---|---|---|---|
| 1 | Show commands as code, not with raw backticks | 41 pages | 3: looks broken, on trust and course pages too | S | Low. Keep structured data and "copy answer" plain | P21 | **Yes.** Use `src/lib/inline-code.ts` in `src/pages/chmod-calculator/[octal].astro:45` (and four translations), `src/components/page/InfoPage.astro:56`, `src/pages/learn/roadmaps/[slug].astro:103`, `src/components/mission90/MissionDay.astro:226,249`, `src/pages/mission-90/job-ready.astro:143,166`. The tool pages need their own line each |
| 2 | Offer the whole-site search when no tool matches | `/tools/`, Ctrl+K, Tools menu | 3: turns a dead end into the right page | S | Low. One new text in five languages | P3, P13 | **Yes.** `src/components/ToolsCatalog.astro:137-152`, `src/components/CommandPalette.astro:57`, `src/components/MegaMenu.astro:135`, texts in `src/i18n/ui/*.ts` |
| 3 | Stop nonsense matches in Ctrl+K | every page | 3: "password" must not give a Kubernetes tool | S | None to page content. Add a test first | P1 | **Yes.** `src/lib/palette/match.ts:64` |
| 4 | Correct "UTC only" on three cron pages | S10 pages | 3: false since March 2026 | S | Low. Text only | S10 | **Yes.** `src/data/variants/cron.ts:66,218,303`. The post is part 2 of the order |
| 5 | Remove "days that aren't written yet" | `/mission-90/` | 3: contradicts the main promise of the course | S | Low | P22 | **Yes.** `src/pages/mission-90/index.astro:675,799-804` |
| 6 | Correct "a mission every week" | 7 pages | 3: false on the home page | S | Low. Leave the Mission button text alone, it is watched | P6, S4, rank 57 | **Yes.** `src/pages/index.astro:309`, `src/pages/{de,es,fr,pt-br}/index.astro:294`, `src/pages/learn/index.astro:79`, `src/pages/mission-90/index.astro:158,266,427` |
| 7 | Link lessons to the matching tools | 11 lessons | 3: joins our two strongest parts | S | Low. Adds links only | P4 | **Yes.** `src/content/mission90/day-005.md`, `-010`, `-024`, `-027`, `-032`, `-033`, `-047`, `-050`, `-069`, `-071`, `-076`; add the line just before "## Go Deeper" (`day-032.md:243`) |
| 8 | Link our lessons in the DevOps roadmap | `/learn/roadmaps/devops/` | 3: fills three empty steps with what we have | S | Low. Saved ticks may shift if steps move, so add at the end of each stage | P5, S3 | **Yes.** `src/data/roadmaps.ts:325,352-355,360-363` |
| 9 | "Wrong result? Tell us" on each tool page | 42 tools | 3: this is how we learn about faults | S | Low. Must never carry the input | P9 | **Yes**, English first. `src/components/ToolCrossLinks.astro`, after the guide line |
| 10 | Match each typed word, and add everyday words per tool | `/tools/`, Ctrl+K, Tools menu | 3: 35 of 97 searches find nothing | M | **Medium.** Use a new field: `keywords` is in the structured data (`src/pages/certificate-decoder.astro:43`) | P1, S1, rank 52 | Yes, if Rohan Deshmukh takes it. `src/data/tools.ts`, `src/components/ToolCard.astro:68`, `src/components/ToolsCatalog.astro:316-322`, `src/components/CommandPalette.astro:292` |
| 11 | Keep answers after a reload, and show question numbers | 8 tests | 3: a 65-question exam can be lost by one tap | M | Low. Saves on the device; add the new key to the privacy page | B12, P32, rank 12 | No: a feature with its own brief |
| 12 | A changelog that says what changed | `/changelog/` | 3: proof that somebody cares, and a reason to return | M | Low. Keep the description in the page head | P7, S7, rank 59 | No: needs an owner for each release |
| 13 | Name people properly | `/about/` | 3: answers "who makes this" | S | Low. Five languages | P10 | Blocked: needs text from Pushkar Kumar and Asif Khan. `src/i18n/pages/en.ts:187-188` and the four translations |
| 14 | Search link on the 404 page instead of ⌘K | 404 | 2: helps exactly when somebody is lost | S | None, page is not indexed | P12 | **Yes.** `src/pages/404.astro:31` |
| 15 | Links on the security page | `/security/`, `/terms/` | 2: the page asks people to check | S | Low | P11 | **Yes.** `src/i18n/pages/en.ts`: add `links` to `security` (before line 291) and `terms`, as in line 229 |
| 16 | "many tool pages list", not "each" | `/security/` | 2: a false claim on the trust page | S | Low | P25 | **Yes.** `src/i18n/pages/en.ts`, section "What this does NOT protect you from" |
| 17 | Call AlertLint by what it does in lists | all pages | 2: nobody knows the name | S | **Medium.** Changes link texts on every page; the guard will report them | P8 | **Yes**, with approval. `src/components/MegaMenu.astro:121,125`, `src/components/Header.astro:353`, `src/pages/changelog.astro:71`; use `h1Name` from `src/data/tools.ts:66` |
| 18 | Better phone menu: Search first, useful tools, cheat sheets | all pages on a phone | 2: shortest way to anything | S | Medium. Shared header (Mia Torres) | P18 | **Yes.** `src/components/Header.astro:78-86,327-375` |
| 19 | Link the "didn't trigger" post from the validator | `/github-actions-validator/` | 2: answers the errand | S | Low | P28 | **Yes.** `src/pages/github-actions-validator.astro`, in the cross-link sentence (`links` slot of `ToolCrossLinks`) |
| 20 | Fill the gaps /17 to /21 in the size table | `/subnet-calculator/` | 2: common office and cloud sizes | S | Low. Same table in five languages | P19 | **Yes.** `src/pages/subnet-calculator.astro:66-77` and translations |
| 21 | Say "Recently updated", not "Newest" | `/tools/` | 2: the label is wrong | S | Low | P16 | **Yes.** `src/i18n/ui/en.ts:210`, `de.ts:195`, `es.ts:191`, `fr.ts:193`, `pt-br.ts:192` |
| 22 | Tidy `/verify-ai/` wording | `/verify-ai/` | 2: reads as unfinished | S | Low | P15, S6 | **Yes.** `src/pages/verify-ai.astro:190,203` |
| 23 | Everyday words in five languages for the filter | `/de/tools/` and three more | 2: the filter is useless in German today | M | Low if kept out of visible text | P2, S8 | No: after row 10, with Julien Moreau |
| 24 | Kind of page on search results, tools and tests first | `/search/` | 2: 45 to 200 mixed results are hard to scan | M | Low. Page is not indexed | P14 | No: needs a trial of the weights |
| 25 | Decide about "Coming Soon" | 2 tools, five languages | 2: an old promise without a date hurts trust | M | Medium. Removes text from 10 pages | P17 | No: founder decides. `src/pages/loki-alert-rule-tester.astro:290,342`, `src/pages/env-example-checker.astro:256` |
| 26 | Link guides, posts and cheat sheets to each other | 15 guides, 36 posts | 2: readers stop at the end of a page | M | Low. Posts have one writer each | P27 | Partly: start with the links in [search.md](search.md) |
| 27 | Link lessons from tool pages | 42 tools | 2: shows tool users that a course exists | M | Medium. Changes every tool page | P4 | No: after row 7 |
| 28 | Accept "500 hosts" in the subnet calculator | `/subnet-calculator/` | 2: this is how people ask | M | Low | P19 | No: new feature, see part 3 |
| 29 | More cheat sheets: kubectl first | `/cheatsheets/` | 2: people ask for it | M | Low | S5, ranks 40 and 46 | No: wait for the stop rule on 2027-01-09 |
| 30 | Remove "unlocked once you reach its day" | `/mission-90/missions/` | 1: one false clause | S | None | P23 | **Yes.** `src/pages/mission-90/missions/index.astro:117-119` |
| 31 | Remove "under timed conditions" | 8 answers pages | 1: no timer exists | S | Low. These pages are in the sitemap | P24 | **Yes.** `src/pages/tests/[category]/[test]/review.astro:81` |
| 32 | Say correctly what the search covers | `/search/`, five languages | 1: small false promise | S | None, page is not indexed | P26 | **Yes.** `src/i18n/ui/en.ts:227` and the same key in four files |
| 33 | Link the timer post and day 10 from the systemd tool | `/systemd-unit-validator/` | 1: small audience | S | Low | P29 | **Yes.** `src/pages/systemd-unit-validator.astro`, in the cross-link sentence (`links` slot of `ToolCrossLinks`) |
| 34 | Let the Tools menu use the screen height | every page, computer | 1: saves a scroll | S | Low. Mia Torres | P20 | **Yes.** `src/components/MegaMenu.astro:182` |
| 35 | Replace the repeated interview question | `/mission-90/job-ready/` | 1: polish | S | Low | P30 | **Yes.** `src/content/mission90/day-003.md:20` |
| 36 | Use commands the mission accepts in the sample | home, `/mission-90/` | 1: avoids a small let-down | S | Low. The home page sample is in five languages | P31 | No: agree on the sample first. `src/lib/mission-sim/commands.ts:230` shows what is switched off |
