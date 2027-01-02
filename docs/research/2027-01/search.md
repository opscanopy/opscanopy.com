# Search appearance, internal links and traffic

By Rafael Monteiro (Search Rank Analyst), 2027-01-01. Parts 1 and 2 of the founder's order. Nothing outside this file was changed. **Corrected the same day:** T1 and T2 were wrong about blog titles (section 3); new are "Must not get worse", the eight outdated posts, the link plan and the figures for four weeks after the release.

## Summary

- Google still sends almost nobody: 5 clicks and 12 impressions in the 29 days to 26 December. That is 2 clicks more than a week earlier, too few to call growth.
- Two things are new. Four tool category pages appeared in Google, three of them for the first time. The Spanish home page did not appear, for the first time in 23 reports.
- Of the 40 inspected pages none is indexed: 34 are "Crawled - currently not indexed", 6 "unknown" (4 a week earlier).
- None of the 4 cheat-sheet pages is indexed. If that is still so on 9 January, the founder's rule says: stop writing new sheets.
- Google has ever shown 27 of our pages; 22 of them will probably be touched in this goal (section 2).
- Titles, descriptions, structured data and social cards are technically sound on all 613 pages. I propose four changes; only T1 is needed, because its description is false. T2 is withdrawn. Seven of the eight outdated posts keep title and description.
- The clearest gap is links in running text: 16 of 36 posts, 5 of 42 tools and 2 of 15 guides have none from another page. Section 4 gives 30 links, and a link plan for the three new posts. Links alone will not get pages indexed.
- No Google or Bing document explains why our pages are left out. We see few outside links, many pages and some groups that repeat each other.
- Four weeks after the release only index states can prove anything. Clicks and impressions are too few (section 6).

## How to read this

- **[M]** measured, **[E]** estimate, **[O]** opinion.
- `S/2026-12-26:84` means line 84 of `reports/seo/2026-12-26.md`. `G/2026-12-31:28` means line 28 of `reports/gsc/2026-12-31.md`.
- Weekly reports cover 29 days and overlap, so their figures must not be added up.
- Page measurements come from my own script: all 613 sitemap addresses, each fetched once on 2027-01-01, all with status 200.
- December files are on branch `research/2026-12`. "Rank 5" is a rank in its `opportunities.md`.

## 1. What is new

### Traffic

| | To 12-05 | To 12-13 | To 12-19 | To 12-26 | Lines in the newest report |
|---|---|---|---|---|---|
| Clicks from Google | 3 | 3 | 3 | **5** | S/2026-12-26:10 |
| Impressions | 16 | 13 | 11 | **12** | S/2026-12-26:11 |
| Average position | 29.6 | 33.9 | 22.1 | **20.3** | S/2026-12-26:13 |
| Visits without a source (direct) | 1069 | 893 | 877 | **845** | S/2026-12-26:714 |
| Visits from Bing | 53 | 51 | 51 | **57** | S/2026-12-26:715 |
| Visits from ChatGPT | 21 | 24 | 22 | **21** | S/2026-12-26:716 |
| Visits from Google | 8 | 5 | 5 | **12** | S/2026-12-26:717 |

All [M]. The same rows are at lines 10, 11, 13 and 711 to 730 of the three earlier reports.

- **Too small to mean anything [O]:** every change in the table. The comparison period before the newest window had 1 click and 12 impressions (S/2026-12-26:10-11).
- **Bing and ChatGPT** bring about six times as many visits as Google: 78 against 12 (S/2026-12-26:715-717). [M]
- **Direct visits** keep falling slowly and are still nearly one per user (845 visits, 831 users). What they are remains unknown; the steps in section 9 of December's `traffic.md` still apply.

### Pages shown by Google

| Page | To 12-19 | To 12-26 | Newest line |
|---|---|---|---|
| `/` | 9 impressions, 2 clicks | 10 impressions, 4 clicks | S/2026-12-26:84 |
| `/fr/` | 4, 1 click | 1, 1 click | S/2026-12-26:85 |
| `/de/` | 1, 0 | 1, 0 | S/2026-12-26:86 |
| `/es/` | 1, 0 | **not shown** | S/2026-12-26:260, list of pages without impressions |
| `/tests/aws-ai-practitioner/aif-c01-mock-exam-2/` | 1, 0 | 1, 0 | S/2026-12-26:87 |
| `/tools/encoding/` | not shown | 1, 0, position 1 | S/2026-12-26:88 |
| `/tools/kubernetes/`, `/tools/networking/`, `/tools/observability/` | never shown before | 1 each, 0, position 1 | S/2026-12-26:89-91 |

- **The category pages are a good sign, not traffic.** Pages add up to 17 impressions while the site total is 12. [M] The total counts a search once even if several of our pages appear in it. So the four were most likely extra links under our own home page, in a search for our name. [E]
- A page that is shown must be in Google's index. So these four are, although `/tools/` itself is not (S/2026-12-26:34). [E]
- The mock exam page is set to `noindex` and is still shown. I found no cause in the repository. Its `/review/` page is the one meant for Google.
- The only search Google names is still "what is right answer" (S/2026-12-26:78).

### Index state

| | 12-24 sync | 12-31 sync |
|---|---|---|
| Crawled - currently not indexed | 36 of 40 | 34 of 40 (G/2026-12-31:28) |
| Unknown to Google | 4 | **6** (G/2026-12-31:29) |

- New among the unknown: `/base64-encoder-decoder/` and `/prometheus-relabel-tester/` (G/2026-12-31:41, 64). Still unknown: the GitHub Actions validator, Slugify, the systemd validator and the URL encoder (lines 33, 67, 70, 72).
- Days earlier the weekly report still had Base64 as crawled on 2026-07-03 (S/2026-12-26:42). December expected this: old crawl records from June and July run out. Fourteen of the 34 were last crawled before September, so more may follow. [E]
- In the weekly sample 1 of 21 pages is indexed, the home page (S/2026-12-26:33), and 0 of 10 English tools.

### The founder's checks on 2027-01-09

From `docs/plans/growth-2026-10/PLAN.md:255-259`:

| Check | Goal | Newest figure | Today's answer |
|---|---|---|---|
| Cheat sheets indexed | 2 of 4; **0 means stop writing new sheets** | 0 of 4 (G/2026-12-31:35-38) | **The stop rule would apply** |
| English tools indexed | 5 of 10 | 0 of 10 (S/2026-12-26:35-44) | Missed |
| Visits from AI assistants | 200 | 21, all ChatGPT (S/2026-12-26:716) | Missed. It is also below 80, where the plan asks for a check of robots, `llms.txt` and Bing |
| Referring domains | 10 | Not in any report | Cannot be answered here |

Google last crawled the three sheets on 9 October, the day they were published. Nothing suggests a change before 9 January. [E] The rule stops new sheets; it does not touch the three that exist.

### What the December files say that is now out of date

| December statement | Now |
|---|---|
| `traffic.md` section 8: none of `/de/`, `/es/`, `/fr/` ever reached 0 impressions | `/es/` did, in the newest report |
| `traffic.md`: 22 weekly and 13 sync reports | 23 and 14 |
| `traffic.md` section 6: four tools unknown to Google | Six |
| `keywords.md`: 20 pages other than home pages ever shown | 23, with three category pages |
| `traffic.md` section 6: 29 content links to the validator, 13 to Slugify, 9 to the systemd validator, 6 to the URL encoder | Not wrong, but it counted lists and "related" strips too. In running text it is 6, 1, 0 and 0 |
| `opportunities.md` rank 2: repair the validator | Done and live. Its description does not say so yet (T3) |
| Ranks 40 and 46: more cheat sheets | On hold until 9 January |
| Nothing on FAQ markup | Google stopped showing FAQ results on 7 May 2026 (section 3) |

Still right: rank 1 (Bing Webmaster Tools), rank 5 ("UTC only"), the unexplained direct visits, and 247 submitted pages against 613 in the live sitemap (G/2026-12-31:9).

## 2. Pages that must not get worse

### Must not get worse

Every page with an impression or a click in any of the 23 weekly reports (2026-07-24 to 2026-12-26). [M] The 14 reports in `reports/gsc/` hold index states only: no clicks, no impressions. Figures are impressions / clicks / average position. The reports overlap, so do not add them up. Addresses with `www.` or without the final slash count as the same page; where one report lists both, I show the larger row and do not add them.

| Page | In how many reports | Best report | Last report that shows it | Likely touched in this goal? [E] |
|---|---|---|---|---|
| `/` | 23 | 47 / 6 / 32.5, S/2026-09-12:82; most clicks 24 / 7 / 14.5, S/2026-10-10:82 | 10 / 4 / 24.2, S/2026-12-26:84 | Yes. **Text:** "a mission every week" is corrected (`site.md` row 6); shared lists too |
| `/de/` | 23 | 9 / 1 / 3.7, S/2026-11-21:82 | 1 / 0 / 8, S/2026-12-26:86 | Yes. **Text:** "a mission every week" is corrected (`site.md` row 6) |
| `/fr/subnet-calculator/` | 11 | 9 / 1 / 7.2, S/2026-09-12:84 | 2 / 0 / 4.5, S/2026-10-03:89 | Yes. Tool repair SUBNET-1 to 5, SHARED-1 to 3 |
| `/fr/` | 23 | 8 / 1 / 2.9, S/2026-12-05:98 | 1 / 1 / 1, S/2026-12-26:85 | Yes. **Text:** "a mission every week" is corrected (`site.md` row 6) |
| `/promql-explainer/` | 5 | 6 / 1 / 5, S/2026-08-22:37 | 4 / 1 / 4.3, S/2026-09-12:83 | Yes. Tool repair PQ1 to PQ11 |
| `/es/mac-address-formatter/` | 2 | 1 / 1 / 1, S/2026-07-24:37 | 1 / 1 / 1, S/2026-07-25:37 | Yes. Tool repair MAC-1, MAC-2 |
| `/es/` | 22 | 9 / 0 / 22.6, S/2026-09-05:87 | 1 / 0 / 3, S/2026-12-19:87 | Yes. **Text:** "a mission every week" is corrected (`site.md` row 6) |
| `/es/blog/reading-promql/` | 8 | 7 / 0 / 7.4, S/2026-09-12:89 | 2 / 0 / 7, S/2026-10-03:88 | Yes. Small blog correction (post 20) |
| `/github-actions-expression-tester/` | 3 | 4 / 0 / 6, S/2026-07-24:46 | 2 / 0 / 2, S/2026-08-01:43 | Yes. Tool repair EX1 to EX4, N1 to N3, and its FAQ (N4) |
| `/blog/logql-vs-promql/` | 3 | 3 / 0 / 17.7, S/2026-07-24:39 | 2 / 0 / 24, S/2026-08-01:37 | Yes. Small blog correction (post 19) |
| `/es/blog/regex-for-log-lines/` | 3 | 3 / 0 / 60, S/2026-07-24:44 | 3 / 0 / 60, S/2026-08-01:41 | Yes. Small blog correction (post 21) |
| `/es/env-example-checker/` | 7 | 3 / 0 / 41.7, S/2026-07-24:53 | 1 / 0 / 7, S/2026-09-05:91 | Yes. Tool repair EN1 to EN5 |
| `/pt-br/blog/github-actions-if-condition-always-true/` | 3 | 2 / 0 / 9, S/2026-07-24:47 | 2 / 0 / 9, S/2026-08-01:44 | Yes. **Outdated post 1** |
| `/pt-br/blog/unifying-cve-ignore-files/` | 3 | 2 / 0 / 5, S/2026-07-24:48 | 2 / 0 / 5, S/2026-08-01:45 | Yes. **Outdated post 3** |
| `/pt-br/cve-ignore-converter/` | 3 | 2 / 0 / 8.5, S/2026-07-24:49 | 2 / 0 / 8.5, S/2026-08-01:46 | Yes. Tool repair CV1 to CV8 |
| `/blog/cron-to-systemd-timers/` | 2 | 1 / 0 / 4, S/2026-07-24:38 | 1 / 0 / 4, S/2026-07-25:38 | Yes. Small blog correction (post 18) |
| `/blog/reading-promql/` | 2 | 1 / 0 / 3, S/2026-07-24:40 | 1 / 0 / 3, S/2026-07-25:40 | Yes. Small blog correction (post 20) |
| `/chmod-calculator/600/` | 4 | 1 / 0 / 5, S/2026-10-10:83 | 1 / 0 / 5, S/2026-10-31:83 | Yes. It contains the chmod tool: CH1 to CH5 |
| `/de/blog/unifying-cve-ignore-files/` | 4 | 1 / 0 / 8, S/2026-08-22:40 | 1 / 0 / 8, S/2026-09-05:86 | Yes. **Outdated post 3** |
| `/de/regex-log-tester/` | 3 | 1 / 0 / 8, S/2026-07-24:42 | 1 / 0 / 8, S/2026-08-01:39 | Yes. Tool repair RX1 to RX6 |
| `/pt-br/subnet-splitter/` | 3 | 1 / 0 / 7, S/2026-07-24:50 | 1 / 0 / 7, S/2026-08-01:47 | Yes. Tool repair SPLIT-1 to 4 |
| `/tests/aws-ai-practitioner/aif-c01-mock-exam-2/` | 2 | 1 / 0 / 1, S/2026-12-19:88 | 1 / 0 / 1, S/2026-12-26:87 | Not planned: saving answers (B12) is marked as its own brief |
| `/timestamp-converter/` | 1 | 1 / 0 / 2, S/2026-07-24:51 | same | Yes. Tool repair TS1 to TS7 |
| `/tools/encoding/` | 3 | 1 / 0 / 2, S/2026-08-01:48 | 1 / 0 / 1, S/2026-12-26:88 | Not planned |
| `/tools/kubernetes/` | 1 | 1 / 0 / 1, S/2026-12-26:89 | same | Not planned |
| `/tools/networking/` | 1 | 1 / 0 / 1, S/2026-12-26:90 | same | Not planned |
| `/tools/observability/` | 1 | 1 / 0 / 1, S/2026-12-26:91 | same | Not planned |

- **Touched: 22 of 27.** The finding numbers come from `tools-*.md` and `blog-facts.md` in this folder. Which repairs are really made is not decided yet. Changes to every page, such as the header or the snapshot menu, are not counted.
- **What protects these pages:** keep address, title, canonical and language links, and run `npm run seo:diff` before the release. A corrected text or a repaired tool is no danger by itself. [O]
- **How little this is:** six pages ever had a click, and only the four home pages were shown in most reports. For the other 23 the best figure is 9 impressions in 29 days. A fall there cannot be measured.

### Signs of harm

| Page | Figure behind it [M] | Sign of harm after a release [O] |
|---|---|---|
| `/` | Only page confirmed as indexed (S/2026-12-26:33); 10 impressions, 4 clicks (:84) | No longer "Submitted and indexed" |
| `/fr/` | 1 impression, 1 click (S/2026-12-26:85); 8 and 1 on 12-05 (:98) | Indexed before, not after |
| `/de/` | 1 impression (S/2026-12-26:86); 1 click in S/2026-11-21:82 | Same |
| `/es/` | 0 now (S/2026-12-26:260); in all 22 reports before, 1 impression in S/2026-12-19:87 | Same. It is at 0 already, so impressions say nothing |
| `/tools/encoding/`, `/tools/kubernetes/`, `/tools/networking/`, `/tools/observability/` | 1 impression each at position 1 (S/2026-12-26:88-91). **New on this list** | Same |
| `/tests/aws-ai-practitioner/` and its review pages | One exam page shown twice (S/2026-12-19:88, S/2026-12-26:87) | Same |
| `/promql-explainer/`, `/fr/subnet-calculator/`, `/es/mac-address-formatter/` | One click each, once (S/2026-08-22:37, S/2026-09-12:84, S/2026-07-24:37) | Cannot be measured; keep address and content |
| All tool pages | Bing and ChatGPT sent 78 visits (S/2026-12-26:715-716); nobody knows to which pages | Visits from both fall below half in two reports that do not overlap |
| `/llms.txt`, `/llms-full.txt`, `/robots.txt`, sitemaps | How assistants and search engines find the rest | Missing, or an address lost |
| `/changelog/`, `/contact/`, `/privacy/`, `/terms/` | Linked only from the footer | The footer link is lost |

**Before the next release** the founder should look up `/de/`, `/es/`, `/fr/` and the four category pages in Search Console (URL inspection) and write down the result. No report records them, and without that note the sign of harm cannot be used.

## 3. Search appearance

### What is in order [M]

| Check on 613 pages | Result |
|---|---|
| Title, description, one H1, canonical to itself | On every page |
| Descriptions used twice | None |
| Titles used twice within one language | None. Two pairs match across languages, which is harmless |
| Structured data | Readable on all pages. Every FAQ question and answer is visible on its page. Dates and authors are consistent |
| Social card | Title, text, image and address on every page; every image file exists |
| `noindex` in the sitemap | None |

### Length

- **Titles over 60 characters:** 22 pages, all posts or tests except two. Six are English. **Descriptions over 160:** 19 pages, eight English.
- Google sets no limit: ["there's no limit on how long a `<title>` element can be, the title link is truncated in Google Search results as needed"](https://developers.google.com/search/docs/appearance/title-link) (read 2027-01-01). The same holds for [descriptions](https://developers.google.com/search/docs/appearance/snippet).
- In most of these the important words come first, so a cut costs nothing. I propose a change only where the end matters. Leave the rest. [O]

### Proposed changes

None of these pages has an impression to lose, except where stated. What can be lost in general: Google rereads a changed page and may judge it again, and with no impressions we cannot measure whether the new text is better.

**Correction.** My first version said that a post can have its own search title through `seoTitle`. That is wrong; Elena Petrova found it. The blog fields (`src/content.config.ts:11-41`) have no `seoTitle`. Line 59 belongs to guides, line 74 to cheat sheets. In the post template one field feeds everything [M]:

| Front matter | What it fills (`src/components/page/BlogPost.astro`) | And elsewhere |
|---|---|---|
| `title` | Search title (:126), visible heading H1 (:254), path line above it (:190) and its data (:83), `headline` in the structured data (:97), text of the share links (:91), cards and previous/next links on other posts (:414, :480, :512) | Cover picture, small picture and social card (`-hero.svg`, `-thumb.svg`, `-og.png`), drawn from the English title by `npm run gen:heroes`; `src/lib/blog-cover.test.ts` fails without it. Title of the shared link, blog list, tag pages, tool pages, RSS, `llms.txt`, `llms-full.txt` |
| `description` | Search description (:127), **visible first paragraph under the heading** (:255), structured data (:98), cards (:417) | Text of the shared link, and the same lists. No picture |

**T1. The GitHub time-zone post** · `src/content/blog/en/github-actions-cron-timezone-utc.md:3` · High · **Worth it: yes**
- **Only line 3 changes.** Title and cover stay: "GitHub Actions cron runs in UTC: convert your schedule and check the real next run time" is still true by default. I no longer propose a new title; it would redraw three pictures for a page nobody has seen in Google.
- Old description: "GitHub Actions cron timezone UTC explained: why schedule: cron: always fires on UTC, how DST shifts the wall-clock time, and how to check the real next run."
- New description (157): "GitHub Actions cron runs in UTC by default. Add an IANA timezone to change that. What daylight saving time does to a schedule, and how to check the next run."
- **Reason:** "always fires on UTC" is false. GitHub's documentation today: ["By default, scheduled workflows run in UTC. You can optionally specify a timezone using an IANA timezone string for timezone-aware scheduling."](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows) For a zone with daylight saving time it adds: "during DST spring-forward transitions, scheduled workflows in skipped hours advance to the next valid time." (Read 2027-01-01.)
- **What changes with it:** the visible first paragraph and the structured data of the post, and every list that shows the text. The false sentence stands in 32 files of the last build: the post itself, 14 cron tool pages, other posts, tag pages, RSS and both `llms` files. [M] One edit repairs all of them.
- **Translations:** none; the post exists in English only. **Could be lost:** nothing measured; never shown in 23 reports. Change it together with the text (rank 5; `blog-facts.md`, post 2).

**T2. The local-testing post** · `src/content/blog/en/test-github-actions-locally.md:2` · **Withdrawn: not worth it**
- Title (100), stays: "How to test GitHub Actions locally: act for whole workflows, an expression tester for if: conditions"
- A shorter title would change line 2, and with it everything in the `title` row above: heading, three pictures, structured data and the text in 19 files of the build. [M] It has no translation. The gain is only a search title that is cut off later. The important words already stand first, and the page was never shown.
- A `seoTitle` field for posts would need new code in the schema and the template, for one post without impressions. Not now. [O]

**T3. The GitHub Actions validator** · `src/pages/github-actions-validator.astro:189` and four translations · Medium
- Old description: "Free GitHub Actions YAML validator. Paste a workflow to find YAML errors and security misconfigurations instantly. 100% in-browser, no install, no signup."
- New description (154): "Free GitHub Actions YAML validator. Finds YAML errors, wrong keys and names, actions without a version, and security mistakes. In your browser, no signup."
- **Reason:** December's repair added these checks; the description does not mention them. **Could be lost:** nothing measured; never shown, and unknown to Google. Title unchanged.

**T4. Six answer pages of the practice tests** · template `src/pages/tests/[category]/[test]/review.astro:54` · Medium
- Old title, for example: "Mock Exam 2: Answers Explained — AWS AI Practitioner"
- New title (60): "AIF-C01 Mock Exam 2: Answers Explained — AWS AI Practitioner"
- **Reason:** people search for an exam by its code, and the three AIF and three DOP pages leave it out; the two DVA pages have it. The code is already in `examCode` (`src/data/tests-copy.ts:31-70`). Add it only where the name lacks it. The longest becomes 63 characters. **Could be lost:** these pages were never shown; the exam page beside one of them was, twice.

**T5. The changelog** · `src/pages/changelog.astro:29` · Low
- Old description: "Every OpsCanopy tool, newest-updated first — a git-derived, honest recency signal for the whole catalog."
- New description (97): "New and recently updated OpsCanopy tools, newest first, with the date of each tool's last change."
- **Reason:** the old text speaks to ourselves, not to a visitor. **Could be lost:** nothing; never shown.

### The eight outdated posts: title and description

The eight posts come from `blog-facts.md`. I read each description against the corrections listed there. All eight stand at `https://opscanopy.com/blog/<slug>/`, title in line 2 and description in line 3 of the source. [M]

| Post | Ever shown or clicked? | Title today | Description today | False after the correction? | Title and description |
|---|---|---|---|---|---|
| `/blog/github-actions-if-condition-always-true/` | English: never. Portuguese: 2 impressions, 0 clicks (S/2026-07-24:47, S/2026-08-01:44) | Why your GitHub Actions "if" condition always runs | GitHub Actions if condition always running true? It is the literal-text footgun: any text outside ${{ }} coerces to a truthy string. The cause and the fix. | No. The false part was about `success()`, which it does not mention | **Stay**, in five languages |
| `/blog/github-actions-cron-timezone-utc/` | Never | GitHub Actions cron runs in UTC: convert your schedule and check the real next run time | GitHub Actions cron timezone UTC explained: why schedule: cron: always fires on UTC, how DST shifts the wall-clock time, and how to check the real next run. | **Yes, already today:** "always fires on UTC" | Title stays. **Description changes** (T1) |
| `/blog/unifying-cve-ignore-files/` | English: never. Portuguese: 2 impressions (S/2026-07-24:48, S/2026-08-01:45). German: 1 (S/2026-08-22:40, S/2026-09-05:86). No clicks | One CVE, four ignore files: Trivy, Grype, Snyk, osv-scanner | One triaged suppression, re-encoded in .trivyignore, .grype.yaml, .snyk and osv-scanner.toml — what maps cleanly between them, and what is lossy. | No. That Snyk wants its own ID is one of the things that do not map cleanly | **Stay**, in five languages |
| `/blog/kubernetes-oomkilled-exit-code-137/` | Never | OOMKilled and exit code 137: why Kubernetes killed your pod | Exit code 137 means the kernel killed your container for exceeding its memory limit. How to confirm it, and why raising the limit is usually the wrong fix. | Not because of the correction. It is too absolute, though: line 29 of the post says "most often the kernel's OOM killer, but not always" | **Stay** by default. Daniel Brooks may allow "usually means" [O] |
| `/blog/unit-testing-loki-alert-rules/` | Never, in any language | Unit Testing Loki Alert Rules: the gap promtool leaves | Prometheus has promtool test rules. Loki has nothing equivalent. Why testing LogQL alert rules matters, what a Loki rule unit test looks like, and how to do it. | No. `blog-facts.md` checked that `lokitool rules` 3.7.11 has no test command | **Stay**, in five languages |
| `/blog/x509-certificate-signed-by-unknown-authority/` | Never | x509: certificate signed by unknown authority — the fix | What the error actually means, the four causes ranked by how often they bite, and the one-line openssl check that shows whether an intermediate is missing. | No. The four causes stay; details in causes 2 and 4 change | **Stay** |
| `/blog/docker-build-failed-to-solve-exit-code-1/` | Never | failed to solve: did not complete successfully: exit code 1 | BuildKit tells you which line failed but not why. How to read the error, get the real output back, and fix the four structural causes behind most of them. | No. All four causes stay | **Stay** |
| `/blog/ipv6-subnet-calculator-ipcalc-sipcalc/` | Never | IPv6 subnet calculator: what ipcalc can't do, and how sipcalc handles /64s | An IPv6 subnet calculator explained: why classic ipcalc is IPv4-only, how sipcalc adds IPv6 support, and the exact math behind splitting a /48 into /64s. | No. "Classic ipcalc" stays right; the other `ipcalc`, which can do IPv6, is named in the text | **Stay** |

- **Index state:** Google crawled the first post but left it out of the index. It does not know the x509, OOMKilled and Docker posts (S/2026-12-26:45-48). The other four are not inspected.
- Nothing measured can be lost by correcting these texts. The translations of posts 1, 3 and 5 need the same corrections in the same change.

### Looked at and left alone [O]

- `/logql-promql-helper/` and the post `/blog/logql-vs-promql/` both start with "LogQL vs PromQL". The post has been shown (3 impressions, S/2026-07-24:39), the tool never. Renaming the tool "LogQL to PromQL Converter" would part them, but it is a guess without data. Decide after Bing Webmaster Tools shows real searches (rank 1).
- Thirteen tag pages and 90 course days use one sentence pattern in their descriptions. Google advises against [repeated or boilerplate titles](https://developers.google.com/search/docs/appearance/title-link); these titles differ, only the descriptions repeat.
- Ten Mission 90 games have titles such as "Server Down! — Mission 90", which tell a searcher little. They have about 40 words of their own, so a new title promises more than the page shows.

### Structured data

- **FAQ markup no longer gives a larger search result.** Google: ["This feature will no longer appear in Google Search starting May 7, 2026"](https://developers.google.com/search/updates). [How-to results ended in 2023](https://developers.google.com/search/blog/2023/08/howto-faq-changes). Both pages read 2027-01-01. Our markup is correct and can stay; further work on it has no Google reward. [O]
- **No star ratings:** the 220 pages marked as an app have no rating. Google wants a rating or review for [that result type](https://developers.google.com/search/docs/appearance/structured-data/software-app). We have none and must not invent any.
- **Small mismatch:** on `/mission-90/setup/` five how-to steps are worded differently from the visible text. Low.

### Social cards

108 pages share the general card, 76 of them English: all 15 guides, 12 test pages, 14 tool lists, 13 tag pages, 9 learning pages, 4 cheat-sheet pages, 9 others. A guide shared in a chat looks the same as the home page. The cause is the fallback in `src/components/SEO.astro:66`. Cards for the 15 guides and the 4 cheat-sheet pages, drawn by `scripts/gen-og-images.mjs`, would help sharing. They do not affect ranking. Size M.

### Pages with little text of their own

Counted on English pages: words in the main part, and words in text blocks found on no other page. [M]

| Group | Pages | Words, middle value | Own words, middle value | Shared with the closest page, highest |
|---|---|---|---|---|
| Tag pages `/blog/tag/…` | 13 | 209 | **10** | 97% (the blog list) |
| Mission 90 games | 10 | 126 | **about 40** | 53% |
| Tool category pages | 13 | 309 | 159 | 61% (`/tools/`) |
| LLM memory pages | 7 | 789 | 486 | **67%** |
| Subnet, chmod and cron number pages | 28 | 648 | 434 | 32% |
| Posts | 36 | 1860 | 1590 | 14% |
| Guides | 15 | 5499 | 5189 | 8% |
| Tools and information pages | 49 | 1597 | 1474 | 4% (middle value) |

The games and lists are short by nature: a crawler cannot play a game.

## 4. Internal links

**How I counted [M].** A link counts when it stands in a sentence, in the main part of an English page. Not counted: header, footer, breadcrumbs, contents lists, cards, buttons, "related" strips, tag and list pages, and the changelog. Translations mirror the English links.

Every page here is linked from some list, so Google can find all of them. Google's advice: ["Every page you care about should have a link from at least one other page on your site"](https://developers.google.com/search/docs/crawling-indexing/links-crawlable), with links "in context" where they help readers (read 2027-01-01).

| | Pages | No text link | One | Middle value |
|---|---|---|---|---|
| Tools | 42 | 5 | 9 | 3 |
| Guides | 15 | 2 | 5 | 2 |
| Posts | 36 | **16** | **16** | 1 |

- **Tools with none:** `/url-encoder-decoder/`, `/systemd-unit-validator/`, `/timestamp-converter/`, `/cve-ignore-converter/`, `/uuid-ulid-generator/`.
- **Tools with one:** `/grafana-dashboard-validator/`, `/kubernetes-label-selector-tester/`, `/mac-address-formatter/`, `/terraform-plan-summarizer/`, `/data-size-converter/`, `/reverse-dns-ptr/`, `/json-yaml-converter/`, `/case-converter/`, `/slugify/`.
- **Guides with none:** `best-gpu-for-local-llm`, `terraform-iam-policy-examples`. **With one:** `aws-ai-practitioner-study-guide`, `best-local-llm`, `docker-interview-questions`, `iam-trust-policy-explained`, `ollama-docker-gpu`.
- **Posts with none:** `base64-is-not-encryption`, `common-gitlab-ci-mistakes`, `cron-expressions-explained`, `cron-to-systemd-timers`, `docker-run-vs-compose`, `env-example-drift`, `github-actions-cron-timezone-utc`, `github-actions-workflow-not-triggering-filters`, `jwt-io-alternative`, `learn-devops-in-90-days`, `private-ip-address-ranges-rfc-1918`, `prometheus-relabel-configs-explained`, `regex-for-log-lines`, `test-github-actions-locally`, `unifying-cve-ignore-files`, `unit-testing-loki-alert-rules`.
- **Posts with one:** all others, except `grafana-datasource-was-not-found` and `terraform-forces-replacement` (2), and `github-actions-security-misconfigurations` and `kubernetes-service-has-no-endpoints` (3).

**Tools and their posts.**
- All 36 posts link to their tool (one of them to Mission 90). In ten the only link in the text is a button line, not a sentence.
- All 25 tools with a post show it in the "related" strip. None links to it in a sentence.
- 17 tools have no post: `aws-iam-policy-generator`, `case-converter`, `data-size-converter`, `hash-generator`, `ip-address-converter`, `jq-playground`, `json-yaml-converter`, `llm-token-counter`, `llm-vram-calculator`, `mac-address-formatter`, `reverse-dns-ptr`, `slugify`, `subnet-splitter`, `systemd-unit-validator`, `timestamp-converter`, `url-encoder-decoder`, `uuid-ulid-generator`.

### The 30 most useful missing links

Chosen for targets with no or one text link, and only where a fitting sentence already exists. A script confirmed that each sentence is on that line, that the target is live and that the source page does not link to it yet.

| # | File and line | Sentence that is there now | Link to | Text links today | Why there |
|---|---|---|---|---|---|
| 1 | `src/content/guides/linux/linux-for-devops.md:3147` | Cron expressions are easy to get subtly wrong | `/blog/cron-expressions-explained/` | 0 | The tip sends people to the tester but not to the explanation |
| 2 | `src/content/mission90/day-019.md:33` | five time fields | `/blog/cron-expressions-explained/` | 0 | First place a learner meets the five fields |
| 3 | `src/content/mission90/day-019.md:53` | systemd timer | `/blog/cron-to-systemd-timers/` | 0 | The post shows the two unit files the day describes |
| 4 | `src/content/mission90/day-021.md:71` | `on: schedule` trigger | `/blog/github-actions-cron-timezone-utc/` | 0 | After the UTC text is corrected (T1) |
| 5 | `src/content/blog/en/github-actions-if-condition-always-true.md:195` | commit, push, and read the logs | `/blog/test-github-actions-locally/` | 0 | Same problem, whole-workflow answer |
| 6 | `src/content/blog/en/test-github-actions-locally.md:137` | evaluate the conditions you're unsure of | `/blog/github-actions-workflow-not-triggering-filters/` | 0 | The third kind of check: why nothing ran |
| 7 | `src/content/guides/kubernetes/kubernetes-for-devops.md:649` | Values are base64-encoded | `/blog/base64-is-not-encryption/` | 0 | Same point, full answer |
| 8 | `src/content/mission90/day-070.md:35` | a Secret is not encrypted | `/blog/base64-is-not-encryption/` | 0 | Same point, full answer |
| 9 | `src/content/blog/en/base64-is-not-encryption.md:35` | JWTs use it | `/blog/jwt-io-alternative/` | 0 | Reader has just learned how a JWT is packed |
| 10 | `src/content/guides/docker/docker-for-devops.md:6522` | Commit a `.env.example` template | `/blog/env-example-drift/` | 0 | What goes wrong when the template goes stale |
| 11 | `src/content/guides/networking/networking-for-devops.md:167` | RFC 1918 reserves three blocks | `/blog/private-ip-address-ranges-rfc-1918/` | 0 | The guide lists the ranges, the post the traps |
| 12 | `src/content/mission90/day-050.md:35` | private IP range in CIDR notation | `/blog/private-ip-address-ranges-rfc-1918/` | 0 | Choosing a range for a VPC |
| 13 | `src/content/guides/linux/linux-for-devops.md:748` | Build and test patterns first | `/blog/regex-for-log-lines/` | 0 | Writing the pattern, next to testing it |
| 14 | `src/content/blog/en/debug-prometheus-relabeling.md:74` | anchors every relabel regex | `/blog/prometheus-relabel-configs-explained/` | 0 | Reference for all relabel actions |
| 15 | `src/content/blog/en/debug-alertmanager-routing.md:263` | your rules are proven to fire | `/blog/unit-testing-loki-alert-rules/` | 0 | How such a test looks |
| 16 | `src/content/mission90/day-040.md:132` | record it in a `.trivyignore` | `/blog/unifying-cve-ignore-files/` | 0 | The same exception for four scanners |
| 17 | `src/content/blog/en/validate-gitlab-ci-yml.md:182` | undefined stages, jobs with no script | `/blog/common-gitlab-ci-mistakes/` | 0 | The list of mistakes the sentence names |
| 18 | `src/content/blog/en/convert-docker-run-to-compose.md:19` | is a fine way to start one container interactively | `/blog/docker-run-vs-compose/` | 0 | The question this section answers |
| 19 | `src/content/guides/ai/best-local-llm.md:28` | how much memory does your GPU have | `/learn/guides/best-gpu-for-local-llm/` | 0 | The exact next question |
| 20 | `src/content/guides/ai/llm-quantization-explained.md:28` | No consumer GPU holds that | `/learn/guides/best-gpu-for-local-llm/` | 0 | The exact next question |
| 21 | `src/content/guides/aws/iam-trust-policy-explained.md:76` | the permission policy, is where least privilege | `/learn/guides/terraform-iam-policy-examples/` | 0 | Worked policies for that half of the role |
| 22 | `src/content/guides/aws/aws-for-devops-engineers.md:232` | AssumeRole: a user/service | `/learn/guides/iam-trust-policy-explained/` | 1 | Who may assume the role |
| 23 | `src/content/mission90/day-010.md:35` | The package ships a unit file | `/systemd-unit-validator/` | 0 | Check the unit file just described |
| 24 | `src/content/blog/en/base64-is-not-encryption.md:116` | Tokens and URLs. | `/url-encoder-decoder/` | 0 | The neighbouring kind of encoding |
| 25 | `src/content/blog/en/jwt-io-alternative.md:77` | seconds since the Unix epoch | `/timestamp-converter/` | 0 | Turn `iat` into a date |
| 26 | `src/content/guides/docker/docker-interview-questions.md:1066` | Bake scanning into CI as a gate | `/cve-ignore-converter/` | 0 | A gate needs an ignore file |
| 27 | `src/content/guides/kubernetes/kubernetes-for-devops.md:256` | It uses a label selector | `/kubernetes-label-selector-tester/` | 1 | Try which Pods a selector matches |
| 28 | `src/content/guides/aws/terraform-iam-policy-examples.md:478` | Most over-broad policies are visible | `/terraform-plan-summarizer/` | 1 | Read a long plan as a summary |
| 29 | `src/content/guides/ai/llm-quantization-explained.md:59` | A file listed as 4.9 GB is about 4.55 GiB | `/data-size-converter/` | 1 | The same conversion, for any size |
| 30 | `src/content/blog/en/unable-to-get-local-issuer-certificate.md:197` | Run `openssl s_client -showcerts` against the exact host | `/cheatsheets/openssl/` | 0 | All the `s_client` commands |

- **Translations:** rows 9, 14, 15, 17, 18, 24 and 25 exist in German, Spanish, French and Portuguese as well, so they need the same link there: 28 more edits. Row 5's target and row 6's source have no translation. Row 30 leads to an English-only sheet. Guides and Mission 90 are English only.
- **Dates:** do not raise `updatedDate` for a link alone. Google lists [changing dates "to make them seem fresh"](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) among the warning signs.
- **Still without a text link afterwards:** `/uuid-ulid-generator/` and the post `learn-devops-in-90-days`. I found no sentence where a link would help the reader.
- **Row 4** must wait for the corrected time-zone text, or we send more readers to a wrong answer.

### Link plan for the three new posts

The three are Nikhil Bhatt's choice (`keywords.md`, section A); Zanele Dlamini confirms or replaces them. If one is replaced, drop its block. The older sentences are quoted as they stand today; a script found each on its line. [M] The added sentences are proposals. [O]

**jq: "Cannot index array with string"** · `/blog/jq-cannot-index-array-with-string/`

| From | Sentence there now | Change | Link text |
|---|---|---|---|
| `src/content/mission90/day-030.md:219` | tries to index that array with a string key and fails | Put the link on these words | index that array with a string key |
| `src/content/blog/en/terraform-forces-replacement.md:85` | You can try the filter against your own plan in the | Add after it: "If it stops with `Cannot index array with string`, the filter skipped a list." | Cannot index array with string |
| `src/content/blog/en/grafana-datasource-was-not-found.md:167` (reserve) | Try the filter on your own file in the | The same addition | Cannot index array with string |
| Tool page `src/pages/jq-playground.astro:456` (related line) | Related: the | Add: "Stuck on an error? See why jq says …" | Cannot index array with string |

The post links to `/jq-playground/`, `/cheatsheets/jq/`, `/blog/terraform-forces-replacement/` and `/mission-90/day/30/`. Day 30 quotes an older wording of the error. jq 1.8.2 prints `Cannot index array with string ("a")` [M], so the post should show both.

**YAML: "mapping values are not allowed in this context"** · `/blog/yaml-mapping-values-are-not-allowed/`

| From | Sentence there now | Change | Link text |
|---|---|---|---|
| `src/content/mission90/day-027.md:239` | mapping values are not allowed here | Put the link on these words | mapping values are not allowed here |
| `src/content/blog/en/validate-gitlab-ci-yml.md:59` | is almost always one of these | Add after it: "Its neighbour, `mapping values are not allowed in this context`, often means a colon without quotes." | mapping values are not allowed in this context |
| `src/content/guides/docker/docker-for-devops.md:5108` (reserve) | Catch typos, missing variables, and syntax errors before deploying | Add: "For the most common one, see …" | mapping values are not allowed |
| Tool page `src/pages/json-yaml-converter.astro:347` (related line) | Related: the | Add: "Stuck on a YAML error? See …" | mapping values are not allowed in this context |

The post links to `/json-yaml-converter/`, `/github-actions-validator/`, `/gitlab-ci-validator/`, `/blog/validate-gitlab-ci-yml/` and `/blog/common-gitlab-ci-mistakes/`. The last one has no text link today.

**Certificate name mismatch** · `/blog/certificate-name-mismatch/`

| From | Sentence there now | Change | Link text |
|---|---|---|---|
| `src/content/blog/en/x509-certificate-signed-by-unknown-authority.md:180` | is nearly always a chain-assembly problem | Add at the end: "If the message says the certificate is valid for another name, the chain is fine and the name is wrong." | valid for another name |
| `src/content/blog/en/unable-to-get-local-issuer-certificate.md:46` | A proxy that also sends its own root produces 19 instead of 20. | Add at the end of the paragraph: "Error 62, `hostname mismatch`, is a different fault: the chain is fine, the name is not." | hostname mismatch |
| `src/content/guides/networking/networking-for-devops.md:634` | modern certs use SAN; CN alone is deprecated | Put the link on the last words | CN alone is deprecated |
| Tool page `src/pages/certificate-decoder.astro:344` (related line) | Related security tools: the | Add: "Right chain, wrong name? See …" | certificate name mismatch |

The post links to `/certificate-decoder/`, both older certificate posts, `/cheatsheets/openssl/` and `/learn/guides/networking-for-devops/`. OpenSSL's number 62 and its words are in its [source](https://github.com/openssl/openssl/blob/master/crypto/x509/x509_txt.c) (read 2027-01-01).

- **The tool pages also list the post by themselves** once its front matter names the tool (`relatedTool`, without the final slash). The jq and the JSON/YAML tool have no post at all today.
- **Translations:** the Terraform, Grafana, GitLab and "local issuer" posts and the three tool pages exist in five languages. Put the link into all five in the same change. Where the new post has no translation, link to the English address, as `src/content/blog/de/unable-to-get-local-issuer-certificate.md:48` does today. Mission 90, guides and the x509 post are English only.
- **Not possible without changing a test:** links from the cheat sheets. `src/lib/cheatsheets.test.ts:112-122` allows only tools, guides and other sheets.
- **Same files, other work:** the x509 and GitLab posts and day 27 are changed in this goal too. Whoever edits them sets the link in the same edit. Line numbers will move, so search for the sentence.

## 5. What Google and Bing reward for a site like this

### Known

| Fact | Source |
|---|---|
| "Crawled - currently not indexed" is ["a common message for many sites and doesn't necessarily indicate an issue that needs attention"](https://support.google.com/webmasters/answer/7440203?hl=en). Google gives no reason per page | Google |
| ["Indexing isn't guaranteed; not every page that Google processes will be indexed"](https://developers.google.com/search/docs/fundamentals/how-search-works) | Google |
| Asking for a new crawl ["does not guarantee that inclusion in search results will happen instantly or even at all"](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl). Google says it puts "high quality, useful content" first | Google |
| Google asks for ["original information, reporting, research, or analysis"](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) and says it has no preferred word count | Google |
| Translations count as duplicates ["only if the primary content is in the same language"](https://developers.google.com/search/docs/crawling-indexing/canonicalization) | Google |
| Making many pages ["where little value is provided to users"](https://developers.google.com/search/docs/essentials/spam-policies), also by automated translating, breaks its rules. Nothing in our reports shows that we have been marked for this | Google |
| Google Search does not use `llms.txt` ([AI guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)). Keep ours for other assistants | Google |
| To appear in Google's AI answers a page must be indexed, and the site ["must be included in Search generative AI features in Search Console"](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide). Our setting: could not check, it needs a login | Google |
| Duplicate or low-value addresses ["can directly limit indexing, delay discovery"](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a). Bing finds pages through IndexNow, sitemaps, internal links and links from relevant sites | Bing |

All read 2027-01-01; the Bing page through a copy dated 2026-12-19.

### Our page groups

Word counts are in section 3. All [M] unless marked.

| Group | Pages in the sitemap | What repeats |
|---|---|---|
| Translations | 320 of 613 | Articles are translated: 9 to 10% of five-word runs match the English page, mostly code. Tool pages 14 to 16%, highest 37% (`/de/aws-iam-policy-generator/`), because the tool itself stays English. **The four translated tool lists are about 86% English** (December's S8) |
| Mission 90 | 104 | Days are long and mostly their own. The ten games are nearly empty for a crawler |
| Number pages (subnet, chmod, cron, LLM memory) | 35 | The seven LLM pages share 45 to 67% with a sister page; the other 28 share 21 to 32% |
| Tag pages | 13 | Lists of posts that the blog list already shows |
| Tool category pages | 13 | Parts of `/tools/` with a short text |
| Pairs on one subject | 15 pairs | Listed in December's `keywords.md`, "Our pages that compete with each other". Still right |
| Articles, guides, tools, tests | the rest | Little. These are the site's strongest text |

### Likely [E]

- **Too few outside links for the number of pages.** Domain Rating is 1.9 of 100 (S/2026-12-26:14), and Google visits rarely: none of the 40 inspected pages was crawled after 23 October (G/2026-12-31:33-72), while the home page was crawled on 24 December (S/2026-12-26:33). [M]
- **Thin text is not the main reason.** Four short category pages are in the index, while long tool pages and posts are not. If length decided, it would be the other way round.
- **Internal links are not the main reason either.** The Subnet Calculator has 28 text links (19 from its own number pages) and is not indexed; the validator has 6 and is unknown.
- **Repeating groups make it harder**, because Google has more pages to weigh than reasons to come back. Taking near-duplicates out of the index on 2026-10-08 brought no visible change by 31 December (December's `traffic.md`, section 7; G/2026-12-31:28-29). So I rate this below outside links.

### Cannot be known from here

- Why one given page is left out.
- Whether thin groups do worse: the 40 inspected pages are 31 tools, 4 cheat-sheet pages, 4 Mission 90 pages and 1 post. No guide, number page, tag page or test is among them.
- Whether Google sees our translations as helpful. Four translated calculators are inspected each week, and none is indexed (S/2026-12-26:50-53).
- What people search for on Bing, until someone opens Bing Webmaster Tools.

### For the founder to decide

I propose no removal and no hiding. These are the facts for a decision:

| Group | For keeping as is | For a change |
|---|---|---|
| Translations (320) | `/fr/` and `/de/` bring rare visits; two translated tools had a click each in summer (section 2) | More than half of the sitemap; none of the four in the sample is indexed. December's open decision, `traffic.md` section 7 |
| Tag pages (13) | Help readers browse | About 10 words of their own; never shown in 23 reports |
| LLM memory pages (7) | Each answers a real question with its own figures | Up to 67% alike; never shown |

**What I would do first [O]:** ask for outside links (rank 1 and the owner steps in `traffic.md` section 9), correct what is wrong, and add more own substance to pages that exist, before adding many new ones.

## 6. Figures to compare four weeks after the release

**When:** take the first weekly report whose window starts after the release day. Windows cover 29 days, so that report comes about 30 days later. An earlier one still contains days before the release. The release day must be written down.

| Figure | Today | Report | What it can prove |
|---|---|---|---|
| Home page indexed | Yes | S/2026-12-26:33 (window to 26 December) | **Much.** If it drops out, look at once |
| Pages indexed in the weekly sample | 1 of 21; English tools 0 of 10 | S/2026-12-26:57, :35-44 | **Something.** The same 21 addresses each week. One new indexed tool would be news |
| Corrected posts in that sample | First post crawled, not indexed; x509, OOMKilled and Docker posts unknown | S/2026-12-26:45-48 | **Something.** Shows whether Google read them again |
| The six tools unknown to Google | 6 | G/2026-12-31:29, names in :18-23 | **Something**, address by address. The total proves nothing: the script inspects the 40 most recently changed English pages (`scripts/gsc-sync-core.mjs:115-133`), and a release changes that list |
| The three new posts indexed | They do not exist yet | none | **Something.** Look each one up in Search Console (owner); they may also appear among the 40 |
| Visits from Bing | 57 | S/2026-12-26:715 | **Little.** It halved within four weeks, from 107 (S/2026-10-31:712) to 46 (S/2026-11-28:712), and we do not know why |
| Visits from ChatGPT | 21 | S/2026-12-26:716 | **Little.** From 109 (S/2026-10-17:708) to 34 (S/2026-10-31:714) in two weeks |
| Clicks from Google | 5 | S/2026-12-26:10 | **Too small.** All 23 reports lie between 1 and 7 |
| Impressions in Google | 12 | S/2026-12-26:11 | **Too small.** Between 11 (S/2026-12-19:11) and 49 (S/2026-09-12:11) |
| Average position | 20.3 | S/2026-12-26:13 | **Nothing.** An average of 12 impressions |
| Visits from Google | 12 | S/2026-12-26:717 | **Too small** |
| Visits without a source | 845 | S/2026-12-26:714 | **Nothing**, until we know what they are |

- **Said plainly:** no figure here can prove that a new post, a link or a repair brought visitors within four weeks, unless the change is very large. As a rule of thumb: believe 15 clicks or more, about twice the highest report so far; treat 1 to 10 as unchanged. [O]
- **What would show more:** landing pages by source in GA4 and the searches in Bing Webmaster Tools. Both need the owner's login.

## 7. Candidates

| # | Point | Page | Value | Effort | Risk | Evidence | Small enough for this goal |
|---|---|---|---|---|---|---|---|
| 1 | Correct "UTC only", with description T1; the title stays | The time-zone post, `src/data/variants/cron.ts:66`, `:218`, `:303` | High: wrong advice today | S | Low; no new cover needed | T1; GitHub documentation; rank 5, which lists every line | Yes |
| 2 | Add the 30 links | Section 4 | Medium: helps readers, and helps search engines see what belongs together | M with translations | Low | 16 posts with no text link | Yes |
| 3 | Link each new January post from two older pages and its tool page | Link plan in section 4 | Medium | S | None | Every post but four has 0 or 1 | Yes |
| 4 | Say what the validator checks | T3, five languages | Medium | S | Low | Description is older than the repair | Yes |
| 5 | Exam code in six titles | T4 | Medium | S | Low | One exam page shown twice | Yes |
| 6 | Look up seven pages in Search Console before the release | Section 2 | High: without it no harm can be seen | S, founder | None | No report records them | Yes, owner |
| 7 | Check the AI setting in Search Console, and open Bing Webmaster Tools | Whole site | High: Bing and ChatGPT bring 78 visits, Google 12 | S, founder | None | S/2026-12-26:715-717 | Yes, owner |
| 8 | Decide on cheat sheets on 9 January | `/cheatsheets/` | Medium: saves work | S, founder | None | 0 of 4 indexed (G/2026-12-31:35-38) | Yes, owner |
| 9 | Cards for 15 guides and 4 cheat-sheet pages | `src/components/SEO.astro:66` | Low to medium: sharing only | M | Low | 76 English pages share one card | Perhaps |
| 10 | Translate the tool cards (December's S8) | `/de/tools/`, `/es/tools/`, `/fr/tools/`, `/pt-br/tools/` | Medium | M | Low | About 86% English | No |
| 11 | Clearer description for the changelog | T5 | Low | S | Low | The text is about ourselves. T2 is withdrawn | Yes |
| 12 | Add one guide, one number page and one translated post to the weekly sample | `scripts/seo-report.mjs:118-145` | Medium: shows whether groups differ | S | Low; changes the sample's totals | No such page is in the 40 | Yes, if the founder agrees |
| 13 | More own text on LLM memory pages | `/llm-vram-calculator/…` | Low | M | Low | Up to 67% alike | No |

## 8. Not checked

- Anything that needs a login: Search Console, GA4, Bing Webmaster Tools.
- Speed and accessibility: other teammates.
- How Google really cuts a title; I measured characters, not pixels.
- "Shared" and "own words" come from my own script (five-word runs and whole text blocks). Another method gives other percentages; the order of the groups should stay the same. [E]
