# Verify, tests: growth, January 2027

**Result: PASS.** Priya Nair, QA Automation, 2 January 2027, 10:02 to 10:45. Branch `growth/2027-01` on 3dfb4af, nothing committed. This is the run on the final state, after Daniel Brooks' repairs.

- Every check that CI runs before the deploy passes. Two test files are red on this computer, and only because of Windows line endings.
- **All 174 browser tests pass** on the fresh build: the 171 older ones and the 3 new ones (J12).
- Daniel Brooks' numbers are confirmed: 12,976 of 12,978 unit tests, 0 type errors, 728 pages.
- The repairs V1, V2, V3, S1, A1, A2, A3 and T1 work in the browser.
- **One medium fault, not new:** some tools still remembered a pasted token if it was the first thing on a line (section 6, fault 1). Repaired afterwards, see section 9 with the numbers of the final state.
- The sources had the same checksums before and after my run.

**History:** an earlier run the same day, 08:12 to 08:57, on the state before these repairs: PASS, 171 of 171 browser tests, three low faults. Results taken from it are marked **(earlier run)**.

## 1. What CI runs

| # | Check | Command | Time | Result | Last lines |
|---|---|---|---|---|---|
| 1 | Unit tests, half 1 | `npm run test -- --shard=1/2` | 145 s | **2 known red files** | `Test Files 2 failed \| 103 passed (105)`, `Tests 1 failed \| 3995 passed (3996)` |
| 2 | Unit tests, half 2 | `npm run test -- --shard=2/2` | 142 s | **Passed** | `Test Files 104 passed (104)`, `Tests 8981 passed \| 1 skipped (8982)` |
| 3 | Type check | `npm run check` | about 4 min | **Passed** | `Result (1064 files): 0 errors, 0 warnings, 522 hints`, exit 0 |
| 4 | Audit | `node scripts/audit-gate.mjs` | seconds | **Passed** | `PASS — 0 blocking, 2 allowlisted, 0 allowlist problem(s)` |
| 5 | Build, cold | `npm run build` | 7 min 17 s | **Passed** | `728 page(s) built in 2m 54s`, exit 0 |
| 6 | Placeholder check | `node scripts/check-no-placeholder.mjs` | seconds | **Passed** | `OK: scanned 728 file(s), no unresolved [PLACEHOLDER...] sentinels.` |
| 7 | White space, changed files | `git diff --check` | seconds | **Passed** | Only notes on line endings, exit 0 |
| 8 | White space, new files | `git diff --no-index --check /dev/null <file>`, 216 files | seconds | **Passed, one remark** | `docs/plans/growth-2027-01/baseline/addresses.tsv`: empty last columns count as trailing white space. It is a data file |
| 9 | Install with CI's npm | `npx npm@10 ci --ignore-scripts`, outside the repository | – | **Passed (earlier run)** | The lockfile has not changed since |

- **Together:** 12,976 unit tests pass, 1 fails, 1 is skipped. `cheatsheets.test.ts` does not load, so its tests are not in this number.
- **The skipped test** reads the finished build. Run again after the build with eight other files: 213 of 213 pass, none skipped.
- **Order:** both halves and the type check together, the build after them. CI runs them one after the other.
- **Cold** means that the content cache was moved aside before the build. The build took longer than in the morning because the computer was fully loaded by several people.

### The build's own checks

| Check | Output |
|---|---|
| Search index | `Indexed 5 languages`, `Indexed 624 pages` |
| Trailing slashes | `OK: scanned 728 file(s), every internal href is correctly slashed.` |
| White space at inline code | `OK: scanned 728 file(s), no word runs into inline code/link markup.` One warning lists 24 places in 12 files. The places it prints are plurals or word forms such as `/64`s |
| Footer, self-test | `OK: … all 49 cases` |
| Footer | `OK: 726 page(s) … all 9 protected links visible and 4 social profiles` |
| Sitemap dates, self-test | `OK: … all 4 cases` |
| Sitemap dates | `OK: every <lastmod> in sitemap-0.xml is a content date.` |
| Editor preloading | `OK: … 95 page(s) across 19 CodeMirror playground(s).` |
| Service worker | `wrote dist/sw.js (build 3dfb4af, 8 precached URL(s))` |
| Security rules | `OK: injected 12 CSP script hash(es) into dist/_headers (scanned 728 page(s)).` |

### There is no linter

The repository has no ESLint, Prettier or similar program. These checks stand in for a part of it: the type check with its hints on unused names, `git diff --check`, the unit tests that read the source (type sizes, colours, left edge, shared tool parts, figure labels), and the checks after the build. Nobody checks code style, unused files or complexity.

### The two red files

`cheatsheets.test.ts` (`docker.md: no frontmatter`) and the sitemap filter in `variants.test.ts` (`Cannot read properties of null`) look for a bare line feed. In a copy with Linux line endings both pass, 267 of 267; with Windows line endings in four files the same two errors come back **(earlier run)**. Today the errors are the same, and none of these files has changed.

## 2. Browser tests

| Check | Command | Result |
|---|---|---|
| Whole suite | `OC_PREVIEW_PORT=4399 npx playwright test`, two workers | **174 passed (10.3m)**, exit 0 |
| CVE converter, J3, with `OC_E2E_CANDIDATES=1` | **(earlier run)** | 3 passed, 1 failed: the test is wrong, see fault 4 |

**Browser:** Playwright expects Chromium 1243, which is not installed here. I used 1255 under the expected name, through a settings file outside the repository. `playwright.config.ts` is unchanged.

**The nine tests repaired by Lena Park (earlier run):** they still ask the same questions, mostly more strictly, and each failed on a build that I had broken on purpose. They pass today.

### Would the new tests catch the fault coming back?

I broke copies outside the repository on purpose.

| Test | Broken on purpose | Caught? |
|---|---|---|
| J12, time zone | The build from before the repair | **Yes:** asked once instead of never |
| J12, sentence without a link | The same | **Yes:** the sentence is still visible |
| J12, shared link | New build, own time zone added without updating its state | **Yes:** the chip is not marked |
| `sw.test.ts` | Page stored under the full address | **Yes:** two of the three new tests fail |
| `sw.test.ts` | Page looked up under the full address | **Yes:** the third fails |
| `last-input-callers.test.ts` | Credential check taken out of the label selector tester, then of the systemd validator | **Yes,** both times |
| `last-input-callers.test.ts` | The check asks about the encoded text, which it cannot read | **No,** in both tools |
| `last-input-callers.test.ts` | The value is handed over under another name | **No** |

`last-input-callers.test.ts` catches the exact old fault and little else. Zara Hassan found the same and names a better rule in [verify-privacy.md](verify-privacy.md), section 7.

## 3. The repairs, by hand in the browser

Fresh profiles, the real headers from `dist/_headers`, my own inputs.

| Repair | Tried | Result |
|---|---|---|
| Three changed tools | Example and typing at 360 and 1280 px | 6 of 6: no script error, no message from the security rules, no sideways scrolling |
| V1, remembered tokens | GitHub token and AWS key in the label selector tester and the systemd validator, a Kubernetes Secret in the first | Not stored. Ordinary text is stored and comes back after a reload; a token pasted after it does not replace it |
| S1, time zone | New York, Berlin and UTC at 360, 640 and 1280 px | Asked 0 times while loading. The chip with the own zone is there when the card comes into view. With UTC there is none, as intended |
| S1, other ways to the card | Tab key only; the jump link; a link made in Tokyo and opened in New York | The chip works by keyboard. The link keeps Tokyo |
| A3, sentence about the link | A date, then "From the certificate above" | Button and sentence come and go together |
| A2, summary | 360, 640 (1280 px at 200 percent) and 1280 px | It wraps, nothing is cut off |
| V2, offline copies | Searches in five languages, an address with `?q=`, a tool link with `?` and `#` | Six pages stored, all under the plain address. The same check on the old build finds the visitor's words |
| V3, privacy page | Five languages at 360 and 1280 px | 10 of 10: the two entries and the offline copies are named |
| A1, YAML post | Five languages at 360 and 1280 px | 10 of 10: a list with five points, no check box |
| T1, tables | See below | One line per cron line |

### Site search

| Case | Result |
|---|---|
| Online, five languages | Results in all five; an address with `?q=` searches at once |
| Offline, search page with the same or other words | The page opens. In the old build, other words led to the "You're offline" page |
| Offline, results | **Always "No matches"**, also for a word searched before: fault 2 |
| Offline, tool page opened before, with another ending | Opens |
| Offline, page never opened | "You're offline" |
| Online again | Results are back |

The server was really stopped for this.

### Tables after the new style rule

Six posts and two guides at 360 and 1280 px, light and dark, 32 views, and two translated posts at 360 px.

| Measured | Result |
|---|---|
| Page too wide | 0 |
| Text cut off in a cell | 0 |
| Smallest contrast | 6.21 to 1 (4.5 is needed) |
| Cron lines in the Let's Encrypt post | 1 line, before up to 4 |
| Error texts in the YAML post | Up to 4 lines, before up to 6 |
| Wide table moves with the arrow keys | 14 of 14 |

Remark: in the Docker table, names such as `--net` still break after the two hyphens. Before the rule, more of them did.

## 4. Structured data against the visible text

The search guard does not catch every mistake here, so I compared every page that has such data.

| Compared | Number | Not the same as the page |
|---|---|---|
| FAQ questions with answers | 2,766 | 0 |
| Steps | 915 | 5, on `/mission-90/setup/`. The live version has the same five |
| Headlines of posts | 176 | 0 |

86 pages have other FAQ or step texts than the live version: 17 tools in five languages and `/mission-90/`. That is the planned list.

**Search guard on this build** (`scripts/seo-surface-diff.mjs --no-build --assume-cold`, the report outside the project): exit 0, 0 unexplained, 748 allowed and 629 informational differences, 708 → 728 pages. These are the numbers in [search-surface.md](search-surface.md), section 9, so the last repairs changed nothing there.

## 5. All tools and pages

| What | 360 px | 1280 px |
|---|---|---|
| Home page and the four new posts in five languages, `/tools/`, `/blog/`, `/learn/`, `/mission-90/`, `/search/`, 404 | 31 of 31 | 31 of 31 |
| The three changed tools | 3 of 3 | 3 of 3 |
| All 42 tools **(earlier run)** | 42 of 42 | 42 of 42 |
| Own inputs for the points repaired after the build check **(earlier run)** | 80 of 80 checks, both widths together | |

I did not repeat the last two rows one by one: since then three tools, the service worker, one style rule for tables in texts, the privacy page and one post changed.

## 6. Faults

| # | Severity | New? | Fault | How to see it |
|---|---|---|---|---|
| 1 | Medium | No | Tools that keep their text as JSON remember a token if it is the first thing on a line, from the second line on, or follows a tab | See below |
| 2 | Low | No | Offline, the site search says "No matches" for every word, although the index is only missing | Search for `certificate`, go offline, open `/search/` and search for it again |
| 3 | Low | No | A click on a copy button does nothing until the page's script has arrived **(earlier run)** | `/subnet-calculator/` with the tool's script held back |
| 4 | Low, test only | No | The fourth CVE test builds a link that the tool never makes **(earlier run)** | `tests/e2e/`, J3 with `OC_E2E_CANDIDATES=1` |
| 5 | Low | No | A broken link shows our example without a word **(earlier run)** | `/cve-ignore-converter/#s=%%%`, `/docker-run-to-compose/#s=%%%`, `/github-actions-validator/#gha=%%%` |

Faults 3, 4 and 5 are on the later list in `decisions.md`.

### Fault 1: a token at the start of a line

- **Steps:** open `/regex-log-tester/`, paste two lines of log of which the second begins with a token, and reload the page. The token is there again, and it is in `oc-last-v1`.
- **Seen in the browser:** regex log tester (GitHub, GitLab, AWS, JWT) and CVE converter (GitHub, JWT). In the middle of a line or after a space the same tokens are refused.
- **Cause:** these tools hand over their text as JSON. A line break is then the two characters `\n`, so a letter `n` stands right before the token. The patterns in `src/lib/tool-state/last-input.ts:42` to `:48` ask for a word boundary there and find none. The pattern for Kubernetes Secrets in the same file already allows for this.
- **Same way of storing, read in the source and not shown with a token:** Loki alert rule tester, Alertmanager route tester, Prometheus relabel tester, expression tester. In the route tester an indented token was refused.
- **Why medium:** the same effect as V1, and the privacy page says that such a value "is refused before it is written". It is rarer than V1, and no request held the token.
- **Smallest repair:** allow `\n`, `\r` and `\t` in written form before a token, with one test per pattern.
- **Does it block the release?** In my view no. The live version behaves the same, so the release makes nothing worse.

**Package 0:** its tests are part of the unit tests above and pass.

## 7. Known and not new

- Two red test files on this Windows computer, section 1.
- Two allowed security notices for `domutils`, both until 10 February 2027. After that day the audit stops every deploy unless they are renewed or repaired.

## 8. Not checked

- **Firefox, Safari, real phones and screen readers.** 360 px was Chromium with touch.
- **Node 22 on Linux,** which CI uses. Here it was Node 24 on Windows.
- **Steps after the deploy:** IndexNow, Bing, Search Console and the crawler check talk to outside services.
- **Cloudflare itself:** my server sends the headers for all pages from `_headers`, but no redirects and no rules for single paths. The privacy page also asks Cloudflare for the visitor's country; that address exists only on the live site.
- **The gain in speed from S1,** and accessibility in depth: Devika Menon. Security in depth: Zara Hassan.

**PASS**

## 9. After this run: fault 1 repaired

Added by Daniel Brooks, 2 January 2027. Fault 1 and V5 of [verify-privacy.md](verify-privacy.md) are repaired: tokens after a line break or tab are refused, and a token stored by an earlier version is deleted instead of shown. Changed: `last-input.ts`, `wire.ts` and three test files in `src/lib/tool-state/`, and the line that restores the last input in four tools (jq, JSON/YAML, label selector, systemd). These were the numbers of that state; **section 10 has the final ones:**

| Check | Result |
|---|---|
| Unit tests | 13,045 of 13,047 pass. 1 fails (`variants.test.ts`) and 1 waits for the build; `cheatsheets.test.ts` does not load. The two known red files, nothing else |
| New tests | 38 cases failed before the repair and pass now |
| Type check | 1,064 files, 0 errors |
| Audit | 0 blocking, 2 allowed |
| Cold build and `seo:diff` | Exit 0: 0 unexplained, 748 allowed, 629 informational; pages 708 → 728, 129 new dates |
| Whole browser suite on that build | 173 of 174 in the full run. J1 for jq failed once, while a large folder was being copied: a click on Copy before the script had arrived (section 6, fault 3). Repeated alone: 16 of 16, and all 15 jq tests pass |
| By hand, eight tools, ordinary text and a token | Ordinary text is stored and comes back in all eight; the token is stored in none |
| By hand, entries of an earlier version | The regex tester and the systemd validator show the example and delete the entry; the CIDR checker keeps its ordinary one |

## 10. Final state, release stage

Added by Daniel Brooks, 2 January 2027. Rohan Deshmukh found that the URL decoder still remembered a token behind percent-encoding, for example `%3Dghp_…`. Repaired in `src/lib/tool-state/last-input.ts`, for every tool, when storing and when restoring. Priya Nair then found that the check took too long for long texts; the same file is repaired again, with a speed test. Nothing else in the product changed since section 9. **These are the final numbers:**

| Check | Command | Result |
|---|---|---|
| Lint | none exists; `git diff --check` and the source-reading tests stand in | Clean |
| New tests | `npx vitest run src/lib/tool-state` | 13 cases for encoded text, 9 of the first 12 failed before; 31 cases for speed and for the forms of a token, 14 failed before. All pass now |
| Long texts in a browser | 60 KB into the Docker converter, 30 KB into the systemd validator, and three more tools | Longest pause of the page: 63 ms. The build before the repair, as a control: 8,053 ms and 565 ms |
| Unit tests, Windows | `npx vitest run` | 13,089 of 13,091 pass. 1 fails (`variants.test.ts`), 1 waits for the build, `cheatsheets.test.ts` does not load: the two known files |
| Type check | `npm run check` | 1,065 files, 0 errors |
| Audit | `node scripts/audit-gate.mjs` | `PASS — 0 blocking, 2 allowlisted` |
| Cold build and comparison | `npm run seo:diff -- --allow scripts/seo-allow/growth-2027-01.json` | Exit 0: `0 must-explain, 748 allowed, 629 informational; 129 URL(s) re-dated; pages 708 → 728` |
| Browser suite on that build | `npx playwright test` | `174 passed (3.3m)` |
| The same commit contents on Linux: Node 22.24.0, npm 10.9.9, a fresh `npm ci` | the steps of `deploy.yml` up to the build | 13,167 unit tests pass, 0 fail, 4 wait for the build; type check 0 errors; audit passes; 728 pages built, 635 addresses in the sitemap |
| URL decoder in a browser: encoded address, token, token encoded twice, password | by hand, with a reload and with an entry of an earlier version | The ordinary address is stored and comes back. The other three are neither stored nor shown, an old entry is deleted, and no request held them |
