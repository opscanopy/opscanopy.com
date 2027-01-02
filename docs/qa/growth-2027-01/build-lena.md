# Build, first wave: Lena Park

2027-01-01, branch `growth/2027-01`, nothing committed. Spec: [spec.md](../../plans/growth-2027-01/spec.md) 4.1 to 4.7.

**In short**

- SP1 (fonts) is **out**: two phone pages jump more than 0.1. `Layout.astro` is unchanged.
- P21: 41 of the 50 English pages are clean. Nine are left: eight need a shared component that has no owner in spec 5.2, one is Rohan Deshmukh's.
- P5 is in, and it turns `src/lib/learn/learn.test.ts` red. The spec does not list that test, so I did not change it.
- All other points are done. All 22 new link targets open.

## What it was and what it is now

| Point | File | Was | Now |
|---|---|---|---|
| SP1 | `src/layouts/Layout.astro` | Three font preloads | The same. Measured and rejected, see below |
| P21 | `src/pages/chmod-calculator/[octal].astro` and the same file in `de`, `es`, `fr`, `pt-br` | Raw backticks in the paragraph under the tool | Code |
| P21 | `src/pages/cron-expression-tester/[slug].astro` | The same | Code |
| P21 | `src/components/mission90/MissionDay.astro`, `src/pages/mission-90/job-ready.astro` | Raw backticks in interview questions and answers | Code. "Copy answer" still copies plain text |
| P21 | `src/components/page/InfoPage.astro` | `/security/`, two paragraphs | Code, in all five languages |
| P21 | `src/pages/learn/roadmaps/[slug].astro` | One paragraph each on DevOps and Networking | Code |
| P21 | `src/pages/systemd-unit-validator.astro` | Two tables and the list "does not check" | Code. "How it works" is open |
| P21 | `src/pages/kubernetes-label-selector-tester.astro` | Notes in the operator table | Code. "How it works" is open |
| P21 | `src/content/guides/linux/linux-for-devops.md` | 17 table rows broken by a pipe inside code (the spec names 3) | Pipes escaped. In the row "Alternation" the BRE column showed `\|` without its backslash; now it is right |
| Dec S10 | `src/data/variants/cron.ts` | "only in UTC", "in UTC only", "always UTC" | The three sentences of spec 4.2 |
| P22 | `src/pages/mission-90/index.astro` | "…the days that aren't written yet" | "Your feedback decides what I improve next." |
| P6 | `src/pages/index.astro`, `src/pages/learn/index.astro`, `src/pages/mission-90/index.astro` | A mission "every week" | Ten missions along the way. The FAQ answer changes, and its data with it |
| P6 | `src/content/blog/en/learn-devops-in-90-days.md` | "at the end of every week"; picture description "capping every week" | Spec 4.2 and 4.4. New: `updatedDate: 2027-01-01` |
| P4 | `src/content/mission90/day-005`, `010`, `024`, `027`, `032`, `033`, `047`, `050`, `069`, `071`, `076` | No link to a tool there | One line before "Go Deeper". Two texts differ from the spec, see below |
| P5 | `src/data/roadmaps.ts` | No lesson links in the DevOps roadmap | 11, at the end of four stages. Structured data unchanged |
| P19, step 1 | `src/pages/subnet-calculator.astro` | Table jumps from /22 to /16 | /21 to /17 added |
| P28 | `src/pages/github-actions-validator.astro` | – | Sentence with the link to the post on triggers |
| phone A4 | `src/components/tests/TestRunner.astro` | Progress bar without a name | "Questions answered", read in Chrome's accessibility tree |

## P4: each sentence tried in the tool

Nine are true as written. Two were not, so they changed, as spec 4.5 says.

| Day | What the tool does | Sentence now |
|---|---|---|
| 24 | For the lesson's Dockerfile it reports one thing: the container runs as root. Nothing on caching or tags | "…and read its warning: this container still runs as root." |
| 69 | Pod labels alone give "no match". It needs a manifest | "Paste the Service selector and your Deployment manifest into the … and see whether its pods match." |

If the Dockerfile linter gets a new rule in this build, day 24 must be read again.

## SP1: the figures

**Method.** The saved build of `3dfb4af`, served over HTTP/2 with Brotli from this computer. "After" is the same build with the three preload lines taken out of the page while serving. Chrome, empty cache, analytics blocked, service worker off. Line 400 ms and 1.6 Mbit/s, processor 4 times slower (both emulated by Chrome). Phone 375 × 812 with touch, computer 1280 × 800. Five runs each, before and after in turn, 100 loads, no error. Other people used the computer, so times spread widely; the layout shift repeated almost exactly.

Middle value of five. Text and fonts in ms.

| Size | Page | First text before | after | Fonts ready before | after | Shift before | after |
|---|---|---|---|---|---|---|---|
| Phone | `/` | 4,548 | 4,652 | 5,117 | 5,894 | 0.000 | 0.007 |
| Phone | `/subnet-calculator/` | 4,416 | 4,448 | 4,977 | 5,712 | 0.001 | **0.213** |
| Phone | `/blog/reading-promql/` | 4,220 | 4,008 | 4,854 | 5,229 | 0.000 | 0.000 |
| Phone | `/mission-90/day/5/` | 4,588 | 4,692 | 5,138 | 5,922 | 0.079 | **0.136** |
| Phone | `/search/` | 2,516 | 2,324 | 2,983 | 3,511 | 0.000 | 0.000 |
| Computer | `/` | 4,672 | 4,560 | 5,241 | 5,857 | 0.002 | 0.002 |
| Computer | `/subnet-calculator/` | 4,584 | 4,348 | 5,131 | 5,631 | 0.002 | 0.003 |
| Computer | `/blog/reading-promql/` | 4,548 | 3,804 | 5,108 | 5,009 | 0.000 | 0.000 |
| Computer | `/mission-90/day/5/` | 4,856 | 4,504 | 5,401 | 5,743 | 0.019 | 0.019 |
| Computer | `/search/` | 3,044 | 2,628 | 3,502 | 3,848 | 0.000 | 0.001 |

- The two bold values came in all five runs (0.2127 to 0.2131, and 0.1364).
- On the phone the first text came later on three of five pages.
- The gain in the research (0.3 to 0.5 s) was measured with a real slow line. This method does not confirm it.
- Cause on the subnet calculator: the text in the system font has another height, and the whole tool section moves when our font arrives.

## P21: what is left

Counted on the pages of the dev server with the rule of spec 4.3. Before, on the saved build: 50 English, 41 translated. Now: 9 English, 20 translated.

| Pages | Drawn by | Change |
|---|---|---|
| `/dockerfile-linter/`, `/grafana-dashboard-validator/`, `/kubernetes-label-selector-tester/`, `/systemd-unit-validator/`, `/terraform-plan-summarizer/`, "How it works" | `src/components/ToolPipeline.astro`, **no owner** | `<p class="body-sm mt-2 text-body" set:html={inlineCode(step.body)} />` and the import. The structured data reads the steps separately and stays plain |
| `/llm-vram-calculator/llama-3-1-405b/` | `src/components/FaqList.astro`, **no owner**. Line 57 of the page, named in the spec, was already right | `<p class="body-md text-pretty text-body" set:html={inlineCode(f.a)} />` and the import |
| Course days 1 and 23, the quiz | `src/components/mission90/M90DayCheck.astro` (`:30`, `:40`), **no owner** | The same for `c.q` and `opt`. The explanation after an answer (`:138`, `:151`) is written by script as text and needs the helper too |
| `/github-actions-validator/` | `src/lib/gha-validator/render.ts` | Rohan Deshmukh |

Translated: 16 tool pages (`ToolPipeline.astro` in all of them; the systemd and selector pages also need my table changes, Julien Moreau) and the four GitHub Actions validator pages.

## Tests

`npx vitest run` on rail, type scale, blog dates, blog kind, related tool, FAQ list, variants, mission 90, practice tests, learn, tool H1, lede and sitemap: 5,589 pass, 2 fail.

| Failing test | Reason |
|---|---|
| `src/data/variants/variants.test.ts`, sitemap filter | Known before any change |
| `src/lib/learn/learn.test.ts`, "every node href that is a tool path resolves to a real tool" | **New, caused by P5.** It takes every internal link outside `/learn` for a tool. Proposal: let `/mission-90/day/N/` pass when day N is live in `src/data/mission90.ts`, and check all others as today |

Also checked:

- **22 link targets:** all answer 200.
- **23 pages against the saved build:** title, description, main heading, canonical address, "copy answer" and structured data are the same. Two differences: the planned FAQ answer on `/mission-90/`, and 439 → 440 on the systemd page (not my change). Dates were left out of this comparison.
- **Look:** 16 sections in light at 1280 px and dark at 375 px. No new sideways scrolling. With all answers open, `/kubernetes-label-selector-tester/` (94 px) and `/mission-90/job-ready/` (24 px) scroll sideways at 375 px, in the saved build as well.
- **The card "Ten missions"** on `/mission-90/`: read in the source, no picture (the browser timed out).
- `git diff --check` on my files: clean. Type check and build: not run, they belong to one person at the end.

## For the text wave

- **Cron pages:** these sentences still say "in UTC" without the `timezone` setting: `src/data/variants/cron.ts:115`, `:170`, `:267`, `:364`, `:412`, `:461`, `:509`, `:569`, `:607`, `:656`. They are right for a schedule without that setting. Not in the spec, so not changed.
- **"Every week" in other languages:** the four home pages and the four translations of `learn-devops-in-90-days` (Julien Moreau). They need `updatedDate: 2027-01-01` too.
- **The diagram** in that post still says "every week" (Daniel Okafor). Until then picture and description differ.

## Wave 2

2027-01-01, nothing committed. This replaces "P21: what is left" and the red `learn.test.ts` above.

| Point | File | Was | Now |
|---|---|---|---|
| 1 | `src/lib/learn/learn.test.ts` | 1 failed: `node "Day 17: …" → unknown tool "mission-90/day/17/"` | 5 pass. A lesson link passes only when that day is live. New test: a draft day, days 0 and 91, `017`, a missing slash and an extra part are refused |
| 2 | `ToolPipeline.astro`, `FaqList.astro`, `mission90/M90DayCheck.astro` | 29 pages with raw backticks after wave 1 | 0. The explanation after a right answer and after two wrong ones shows code too |
| 3, T1 | Dockerfile linter, Grafana, label selector and systemd validators: rule, line and switch buttons | 32 px on touch | 44 px |
| 3, T1 | JSON/YAML converter: switches, "Looks like…" button / "Sort keys" | 32 px / 28 px | 44 px |
| 3, T1 | Cron to systemd: unit name field | 32 px | 44 px |
| 4, T2 | Check boxes in the env checker, UUID, slug and JWT tools (`check-row`) | 18 px (36 where the JWT label wraps) | 44 px |
| 5, T3 | JWT decoder: copy buttons | 43.5 × 20 px | At least 44 × 44 px. Copy by keyboard works, "Copied to clipboard." is announced |
| 5, L1 | MAC formatter, timestamp converter, under 480 px | Labels ran up to 26 px into the value | The label stands above its value, the copy button beside both |
| 6 | Dockerfile linter (`#df=`), label selector tester (`#s=`), systemd validator (`#unit=`) | Typing, an example and Run wrote the text into the address | Nothing writes it. "Copy link" makes the link and leaves the address alone |
| 7 | `GithubActionsExpressionPlayground.astro` | "error" in grey, `rgb(184, 178, 164)` | Red. Grey again after the repair |

**Address bar, in detail.** A link opens as before. Run on unchanged text keeps it. An edit, an example, emptying the text, another scope (systemd) or another selector removes the part after `#`. Page anchors such as `#reference` stay.

**`FaqList.astro` does not call `inlineCode()`.** `src/lib/faq-list.test.ts` compiles the component alone and cannot resolve a new import, and that test may not change. The component splits the answer by the same rule and Astro escapes each piece. An answer without backticks is byte for byte as before.

### Raw backticks in all languages

Counted in `<main>` on the dev server: all 613 addresses of the saved sitemap, plus 35 pages outside it.

| | English | Translated | Total |
|---|---|---|---|
| Saved build, before everything | 50 | 41 | 91 |
| After wave 1 | 9 | 20 | 29 |
| Now | 0 | 0 | **0** |

Control: the same counter on the saved build finds 56 pages in the sitemap; the other 35 are outside it. The zero includes the work of Rohan Deshmukh (GitHub Actions validator) and Julien Moreau (translated tables).

### How it was checked

Chrome through Playwright on the dev server (port 4321), new profile per page, the three analytics hosts blocked. Widths 320, 360 and 1280 px with touch; 1280 px with a mouse for the sizes. The address checks used touch at 320 and 360 and a mouse at 1280.

| Script | Before | After |
|---|---|---|
| Control sizes (T1, T2, T3) | Every size check failed | 142 of 142 |
| Address bar | Typing, example and Run failed on all three tools and widths | 180 of 180 |
| L1, red "error", quiz | 13 of 36 failed | 36 of 36 |
| Copy by keyboard, tap on the edge of a check row, Space, two wrong answers | – | 27 of 27 |

- With a mouse all control heights are the same as before.
- No script errors and no sideways scrolling in any of these runs.
- "An edit removes the old link" has no clean "before": the first version of the script typed after Run had left the editor. That the old page wrote the new text instead is shown by the typing check.
- Title, description, main heading and structured data on 35 pages: as in the saved build. One difference, 439 → 440 directives on the five systemd pages, is not mine.
- Tests that read these files (13 files): 537 pass. Full test run, type check and build: not run.
- No sentence on the tool pages or in the FAQ became untrue through these changes.

## Wave 3

Files: `tests/e2e/`, `src/components/ToolsCatalog.astro`, `src/components/CveConverterPlayground.astro`. Nothing committed.

### 1. Browser tests follow the new address bar

- New required field `writesAddress` in all 39 fixtures. `true`: 13 tools with a short value or query. `false`: pasted files, logs and long text, and tools without a link.
- `false` in J3 and J8: an example leaves the address empty, Copy link makes the link, the address stays empty, and the link shows the same result in a fresh page. J3 also has a new test per tool: typing and Run leave the address empty.
- J9 and J11 (GitHub Actions validator) expected the old address too and now follow the rule.
- The snapshot bar has its own hidden status line (spec.md, `data-snapshot-status`). J1 and J5 took it for the copy status. J5 now asks for exactly one summary, one copy status and one snapshot status.
- J9: Chrome fetches its tab icon again when the address changes. That now happens at the first keystroke after an old link, not at Run. Allowed: once while typing, nothing at all at Run (stricter than before).
- jq: the tests waited for a "Loading jq" card that no longer appears, so they began before jq was there. They now wait for the version badge.
- No test skipped. 171 tests, before 162.

### 2. Complete suite

`dist/` of 1 January, 22:57, port 4399, two workers, Chromium 1255: **162 passed, 9 failed** (9.2 min).
Saved old build with the unchanged tests: 152 passed, 10 failed. J9 was run a second time there, because its first four failures came from my browser path.

All nine failed before as well. None is a fault in a page.

| Test | Before | Reason |
|---|---|---|
| J2 jq: holds the error, then names it | failed | jq shows errors in `#jq-error`; the test looks in `#jq-results`, which is rightly empty |
| J3 jq: junk link gives a diagnostic | failed | Same. The page shows "syntax error, unexpected '('…" |
| J5 jq: Escape releases the editor | failed | Escape works. jq has two editors, and Tab goes on into the second one |
| J8 json-yaml-converter | failed | The test wants the "press Enter" sentence; editor tools rightly say "press ⌘/Ctrl + Enter" |
| J8 dockerfile-linter | failed | Same |
| J8 jq-playground | failed | Same |
| J8 grafana-dashboard-validator | failed | Same |
| J8 kubernetes-label-selector-tester | failed | Same |
| J8 systemd-unit-validator | failed | Same |

- The tenth on the old build was jq J3, second example: the test began too early. It passes now.
- The six J8 tests stop at the sentence, before the address part. A copy outside the repository that expects the right sentence passes for all six, so the address rule holds on the German pages.
- Repairing the nine is small (error box per fixture, sentence per editor family, second editor for jq), but it is a change for another reason, so I left them.

**All 39 tools, J3 only** (not part of the normal suite): 143 tests, 124 passed, 19 failed. 18 of them fail on the old build too; most have sample data that does not fit the tool. The other one is the second example of the CVE converter, whose old version is still in `dist/`.

To do with the address rule:

| Tool | What happens | Owner |
|---|---|---|
| `GithubActionsExpressionPlayground.astro:855` | Copy link also writes the text into the address. By the code, nothing removes it after a change or after an old link; I did not run that part | None named in decisions.md |

`reverse-dns-ptr` and `subnet-splitter` write `#ip=`, as planned for a short value. Their fixtures say `hashKey: null` and are wrong, as before.

### 3. `/tools/`, very long search word

One class on the line (`[overflow-wrap:anywhere]`). With a word of 114 characters, English, German, French, Spanish and Portuguese, 320 and 360 px, light and dark:

| | Before | Now |
|---|---|---|
| Too wide at 320 px | 586 px | 0 |
| Too wide at 360 px | 546 px | 0 |
| Checks | 29 of 35 | 35 of 35 |

### 4. CVE converter

| | Before | Now |
|---|---|---|
| Typing, Ctrl+Enter, Run, example, other format | Each writes the file into the address | Address stays empty |
| Copy link | Link made, text also in the address | Link made, address stays empty |
| Old link | Opens | Opens with the same output |
| Old link, then an edit, an example or another format | Address gets the new text | Part after `#` removed |
| `#faq` while typing | Replaced by the text | Stays |
| Checks at 320, 360 (touch) and 1280 px | 39 of 69 | 78 of 78 |

"Before" is `dist/`, "now" is the dev server. The link used for "old link" was made by the old page.

### Correction to wave 2

My width check compared with `innerWidth`, which grows with the page on an emulated phone, so it could not fail there. Measured again with `clientWidth` on `dist/`: 13 tools of wave 2, 320 and 360 px, first view and examples (up to 6 at 320 px, 2 at 360 px), nothing too wide. "No sideways scrolling" in wave 2 stands for these.

### Checks

- `playground-kit`, `type-scale`, `rail` and the CVE tests: 132 pass. Type check, run by Mia Torres after my last change: 1061 files, 0 errors. Build: not run.
- After the next build: run the CVE fixture once, `OC_E2E_CANDIDATES=1`, J3.

## After the checks

2 January 2027. Files: `src/styles/global.css`, `tests/e2e/`. Nothing committed.

### 1. Tables in posts and guides

Cause: posts have no table style at all; only the scroll frame had one. Guides have the same fault (15 English guides with tables, `docker-for-devops` has 58), so the rule covers both. No live Mission 90 lesson has a table; a later one gets the same style.

The rule is the cheat sheets' recipe, in the PROSE part of `global.css`, for `.rich-text:not(.cheatsheet)`.

| Measured in the browser | Before | Now |
|---|---|---|
| Cell padding | 0 | 8px 12px; 0 on the outer left and right, so the table lines up with the text |
| Line between rows | none | 1px `--color-hairline-muted`, under the header `--color-hairline-strong` |
| Header | centred, bold 700 | left, 600, `--color-ink` |
| Cell text | 18/30, centred vertically | 16/24, from the top |
| Page wider than the screen | no | no |

- **Code on phones:** the general rule breaks code anywhere. With the new padding, 322 short words such as `environment` would break in the middle (before: 222). Code in cells now breaks only where it must: 2 are left. The price: at 360 px, 155 of 326 tables scroll in their frame, before 76. Counted on all 73 posts and guides with tables, five languages; no page is too wide.
- **Scrolling by keyboard:** the frame takes the focus and the arrow keys move it.
- **Size:** 584 bytes more, 113 with gzip, 125 with Brotli. Calculated by adding the minified rule to the built `Shell` stylesheet; that file is on every page.
- **Not changed:** two cheat sheets (Docker, jq) at 1280 and 360 px, every cell compared with the build before. Tool pages have no `.rich-text`, so the rule cannot reach them.
- **Looked at:** `lets-encrypt-64-day-certificates`, `certificate-name-mismatch`, `chmod-command-linux`, light and dark, 1280 and 360 px, on the dev server. The pictures are kept outside the repository.
- Palette, type, rail, table and kit tests: 201 pass.

### 2. The nine old browser tests

| Test | Before | Now |
|---|---|---|
| J2, J3 jq | Looked for the error in the results | New field `errorSelector`: reads jq's own error box. Also new: no old result may stay beside the error |
| J5 jq | Tab had to leave all editors at once | Tab must leave the editor for something after it. If that is the next editor, Escape and Tab must work there too, until the focus is on a control outside |
| J8, six editor tools | Wanted "press Enter" | The complete line for the kind of editor. Stricter for all tools: the whole text is compared, not a part |

Each test still fails when its subject is broken. The same build was served with one thing changed; without a change the three jq tests pass.

| Broken on purpose | Result |
|---|---|
| Error shown without the wait | J2 fails: "error surfaced 420ms after the last keystroke" |
| Error says only "invalid" | J2 and J3 fail |
| Old result stays beside the error | J2 fails |
| Error box stays empty | J3 fails |
| Escape does nothing | J5 fails |
| Tab returns to the same editor | J5 fails |
| The second editor does not let go | J5 fails |
| Hint line translated | J8 fails on all six |
| Hint line with the wrong key | J8 fails on all six |
| An example writes into the address | J8 fails (tried on jq) |

**CVE converter**, J3 on the new build: 3 of 4 pass, among them the open one (example, Copy link, same result in a fresh page). The fourth, the junk link, cannot pass and did not before: the test puts plain text into a link that carries an encoded state, and the tool rightly ignores it. This is noted in its fixture, and it is not in the normal suite.

Not changed: `regex-log-tester` is marked `textarea` in its fixture but has an editor. It is not in the normal suite either.

### Complete browser suite

On `dist/` of 2 January, 01:37, port 4399, two workers, Chromium 1255: **171 passed, 0 failed, none skipped** (3.8 min). Before: 162 passed, 9 failed. `dist/` does not hold the new table style yet; the suite does not read tables in posts.

Type check of `tests/e2e/` alone: 0 errors. Not run, as agreed: full unit tests, full type check, build.
