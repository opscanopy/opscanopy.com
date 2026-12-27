# Verify: accessibility, page weight and speed of the GitHub Actions validator

By Devika Menon (Performance & Accessibility Tester). First check 2026-12-26, repeated on the repaired version (decision 28) on 2026-12-27. Nothing in the project was changed except this file.

## Result: PASS

This describes the repaired version, `candidate-gha-3`.

- **One new fault, low severity:** in a file with 200 or more errors from the new checks, the heading "Warnings" stands without any row, and the line below it gives a number that does not match (N1). It does not block the release. Five older, low-severity points are listed apart.
- **All three weight budgets hold, two of them narrowly.** Engine 15,988 of 16,500 bytes gzip, largest language file 1,914 of 2,200, playground script 4,655 of 4,700. A visitor downloads one language file.
- **The page costs 8.8 to 9.1 KB more** than `main` (gzip), 2.3 to 2.4%, once the tool has run.
- **One run of the tool:** the engine takes 0.4 ms (Node) to 1.1 ms (Chrome) longer on the seven-mistake file and 13 to 23% longer on a file of 2,120 lines. With 360 new findings the page draws 200.
- **Loading was not measured again.** The HTML is the same as in the build I measured, apart from script and style file names. There I found no measurable slowdown.
- **Accessibility:** axe finds nothing new on 30 page states, compared with the same 30 on `main`. The new line, the keyboard and Escape pass.

| | Build |
|---|---|
| Before | `main`, 9925d96, `.seo-baseline/9925d96…/dist` |
| Final | `candidate-gha-3/dist`, built 2026-12-27, 00:26, uncommitted changes on 9925d96 |
| First check | `candidate-gha-2/dist`, built 2026-12-26, 21:46. Results from this build are marked |

All were served from this computer with gzip level 9. Browser: Chrome 159, headless, driven by Playwright. Analytics addresses were blocked and the service worker was off.

**What carries over from the first check:** I compared the built files. Without the names under `/_astro/`, the HTML of all five validator pages is identical in `candidate-gha-2` and `candidate-gha-3`; the HTML of the expression tester is identical byte for byte. Scripts and CSS did change: in French, for example, engine, language file and playground script grew by 513 bytes gzip together, and CSS by 24.

## 1. Page weight

### Budget (bytes, gzip)

| Part | Before | Final | Limit | Left | |
|---|---|---|---|---|---|
| Engine 15,393 + shared lexer 595 | 10,208 | **15,988** | 16,500 | 512 | pass |
| Language file: en / de / es / fr / pt-br | 0 | 1,632 / 1,912 / 1,842 / **1,914** / 1,812 | 2,200 | 286 | pass |
| Playground script | 4,187 | **4,655** | 4,700 | 45 | pass |

Raw: engine and lexer 28,120 → 44,517, playground script 10,552 → 11,620, language files 4,106 to 5,073.

**Method:** each built file by itself, `zlib.gzipSync(file, { level: 9 })` in Node. The baseline of 4,187 was measured in the same way.

**Why Rohan has 4,697 for the playground script:** it is the same file. `gzip -9 <file>` also stores the file name, 72 bytes here. Without the name it gives 4,625, so the three numbers are 4,625, 4,655 and 4,697. All are within the limit, but by Rohan's method only 3 bytes are left.

### What the page names at first (raw / gzip)

| | Before | Final |
|---|---|---|
| HTML, en | 190,397 / 33,735 | 193,335 / 34,558 |
| HTML, de | 194,484 / 35,857 | 197,922 / 36,745 |
| HTML, es | 193,901 / 35,168 | 197,666 / 36,099 |
| HTML, fr | 195,154 / 35,692 | 198,878 / 36,602 |
| HTML, pt-br | 193,931 / 35,117 | 197,492 / 36,107 |
| CSS, 2 files, every validator page | 113,113 / 21,001 | 113,543 / 21,059 |
| Scripts, 17 files, every validator page | 32,383 / 14,357 | 33,451 / 14,825 |
| Preloaded editor files, 5, every validator page | 294,944 / 96,716 | the same |
| Expression tester: HTML | 191,246 / 35,309 | the same |
| Expression tester: CSS | 114,446 / 21,285 | the same |
| Expression tester: scripts | 32,858 / 14,765 | 32,893 / 14,785 |

### Everything downloaded once the tool has run

Recorded in the browser. It includes 5 fonts (158,232 bytes, unchanged). The tool starts by itself, so every visitor downloads this much.

| Page | Before, raw / gzip | Final, raw / gzip | More, gzip | Script files | Language file |
|---|---|---|---|---|---|
| en | 960,805 / 382,225 | 985,744 / 390,986 | +8,761 | 27 → 29 | `en` only |
| de | 964,892 / 384,347 | 991,004 / 393,453 | +9,106 | 27 → 29 | `de` only |
| es | 964,309 / 383,658 | 990,616 / 392,737 | +9,079 | 27 → 29 | `es` only |
| fr | 965,562 / 384,182 | 992,254 / 393,312 | +9,130 | 27 → 29 | `fr` only |
| pt-br | 964,339 / 383,607 | 990,305 / 392,715 | +9,108 | 27 → 29 | `pt-br` only |
| `/github-actions-expression-tester/` | 960,029 / 382,765 | 960,109 / 382,925 | **+160** | 27 → 28 | none |

No request went to another host, and there were no script errors. The repair itself costs a visitor 536 to 544 bytes. The expression tester weighs the same as in the first check.

## 2. Speed

### One run of the tool, final build

Before and final alternate. This computer was busy with other people's programs during all runs, so read the comparison, not the single number.

**Engine alone, in Node** (ms on the clock: median, lowest to highest)

| File | Runs each | Before | First check (`candidate-gha-2`) | Final | Findings |
|---|---|---|---|---|---|
| Seven mistakes, 13 lines | 40, each the mean of 50 calls | 0.10 (0.05–0.18) | 0.60 | **0.48** (0.30–0.86) | 0 → 7 |
| 2,120 lines, 62 jobs | 40 | 200 (93–563) | 250 (97–989) | **225** (96–793) | 124 → 124 |
| 120 jobs with 3 mistakes each | 30 | 133 | 207 | **162** (133–388) | 0 → 360 |

**In Chrome** (ms: median, lowest to highest; n = runs before / final)

| File | Measure | Before | Final | n |
|---|---|---|---|---|
| Seven mistakes | Engine | 0.5 | 1.6 | 87 / 87 |
| | "Run now" to result on screen | 31 (22–1,130) | 39 (31–48) | 15 / 15 |
| | Engine, processor slowed 4 times | 4.1 | 12.2 | 87 / 87 |
| | "Run now" to result, slowed 4 times | 92 (51–214) | 288 (224–630) | 15 / 13 |
| 2,120 lines | Engine | 79 (59–127) | 96 (73–142) | 21 / 21 |
| | "Run now" to result on screen | 335 (315–706) | 374 (335–681) | 15 / 15 |
| | Engine, slowed 4 times | 565 (365–783) | 683 (306–850) | 14 / 14 |
| | "Run now" to result, slowed 4 times | 3,469 (3,203–4,227) | 3,526 (3,090–4,551) | 8 / 10 |
| 120 jobs with 3 mistakes each | Engine | 69 | 79 | 21 / 21 |
| | "Run now" to result on screen | 104, nothing to draw | 357 (313–686), 200 of 360 drawn | |
| | "Run now" to result, slowed 4 times | 760, nothing to draw | 3,875 (3,127–4,793) | 10 final |

- On the seven-mistake file `main` draws no finding and we draw seven, so part of the extra time is the longer result.
- **The slowest part is drawing, not checking.** On the slowed processor, 124 findings take about 3.5 s before and after, and the 200 drawn at the limit take about 3.9 s. The limit therefore keeps the new checks close to what `main` already costs on a long file.
- **The limit has one deliberate gap** (spec.md, section 5, line 278): `matrix-var-undeclared` is always drawn. A 24 KB file with 1,500 undeclared matrix names in a job without a matrix takes 2.1 s (51 ms on `main`, which draws nothing). With a declared matrix `main` draws all 1,500 too: 2.55 s before, 2.69 s final. It is no new kind of freeze, so I do not count it as a fault.

### Loading, measured in the first check

The two load series below belong to `candidate-gha-2` and were not repeated, because the HTML is the same (see "What carries over").

**Phone profile:** 360 × 800, touch, processor slowed 4 times, 150 ms delay, 1.6 Mbit/s down, empty cache for every run. Before and after alternate (before-after, after-before, …). One warm-up run is thrown away.

**This computer was overloaded** (virus scanner, builds and tests of other people, processor at 100%). The times on the clock are therefore far too high and must not be read as the speed of the live site. Only the comparison counts.

### Times on the clock (ms: median, lowest to highest), build `candidate-gha-2`

| | Runs each | First contentful paint | Largest contentful paint | Blocking time | Tool ready | Layout shift |
|---|---|---|---|---|---|---|
| en, series 1, before | 9 | 4,556 (3,948–6,372) | 4,556 (3,948–6,372) | 1,369 (564–2,354) | 9,056 | 0 |
| en, series 1, after | 9 | 4,688 (3,296–6,560) | 5,740 (4,108–12,152) | **2,397** (1,510–6,819) | 12,339 | 0 |
| en, series 2, before | 8 | 7,452 (5,356–8,228) | 7,452 (5,356–8,228) | 2,404 (1,553–3,710) | 14,482 | 0 |
| en, series 2, after | 8 | 6,768 (3,040–9,004) | 6,768 (4,300–9,004) | 2,435 (1,785–3,201) | 14,559 | 0 |
| fr, both series, before | 12 | 4,912 (2,832–8,140) | 6,100 (4,528–11,996) | 2,713 (1,212–8,509) | 13,069 | 0 (highest 0.0003) |
| fr, both series, after | 12 | 5,894 (4,316–14,280) | 5,894 (4,316–14,280) | 2,064 (1,364–6,004) | 12,279 | 0 |

- **Series 1 in English looked like a slowdown**: blocking time was higher after the change in all 9 pairs. It did not come back in series 2, and French shows the opposite. I did not find the cause; the load on this computer is the likely one.
- That is why I measured again in a way that leaves out the time taken by other programs.

### Processor time of the page itself (ms: median, lowest to highest), build `candidate-gha-2`

| | Runs each | Before | After |
|---|---|---|---|
| All main-thread work, en | 12 | 982 (892–1,015) | 980 (866–1,054) |
| All main-thread work, fr | 8 | 950 (885–1,052) | 960 (904–1,038) |
| Of that, scripts, en | 12 | 112 (100–135) | 109 (100–128) |
| Blocking time from processor time × 4, en | 6 | 3,017 (2,588–3,142) | 2,853 (2,707–3,274) |
| Longest task from processor time × 4, en | 6 | 2,002 (1,858–2,053) | 1,909 (1,795–2,033) |

No difference is larger than the spread. The largest element is the same before and after: the seeded workflow text in the editor.

**The slowest part is not new.** Layout takes about 370 ms of the 980 ms, scripts about 110 ms.

## 3. Accessibility

### Checked on the final build

| Check | How | Result |
|---|---|---|
| Automatic check, WCAG 2.2 A and AA plus best practices | axe-core on 60 states: 5 languages × light and dark × seven mistakes, clean file, 360 new findings × before and final | **0 new.** 1 older violation, 1 older point to check by hand (older points 4 and 5) |
| Whole page by Tab | en and fr, light and dark | 100 stops (en), 97 (fr). Every stop has a visible focus, none is covered, no trap |
| Editor | Tab indents on purpose; Escape leaves; the next Tab goes to "Save snapshot" | pass |
| Ctrl+Enter, Enter, Copy link by keyboard | en, fr | pass |
| Status line | Every change of `#gha-summary` recorded | One message after a paste, after 23 fast key presses, after Enter and after Ctrl+Enter. See older point 1 |
| Reduced motion | Animations counted after "Run now" | 0 with reduced motion, 5 kinds without |

With 360 findings the editor scrolls, and axe then cannot measure the contrast of 12 to 24 pieces of editor text, because they lie at the covered edge. It lists 12 on `main` and 12 to 24 on the final build, all inside the editor. I calculated them: the colours are the same in both builds, lowest contrast 8.31 in light and 9.42 in dark.

### The new line ("Further findings that are not shown: 160")

| Check | Result |
|---|---|
| Contrast on the panel | 15.56 light, 17.64 dark (needed: 4.5) |
| Size | 13 px, line height 20 px |
| Place in the reading order | After the last group, before "Checked" and "Not checked" |
| Live region | None. The tool has the same three as on `main`, and the summary still counts everything: "240 errors · 120 warnings" |
| 320, 360, 768 and 1280 px, five languages | One line, two at 320 px in de and fr. Not cut, no sideways scrolling |
| Text only at 200%, 360 px, five languages | Two to three lines, not cut. The page scrolls sideways as far as on `main` (older point 2) |
| Language | In the page's language on all five pages |

### Checked on `candidate-gha-2`, not repeated

| Check | How | Result |
|---|---|---|
| Whole page by Tab, de | Light and dark | 97 stops, no fault |
| Names and order for a screen reader | Chrome's accessibility tree, en, de | Findings: errors, warnings, then the verdict. Clean: "No issues found.", "Checked: …", "Not checked: …", in the page's language |
| Contrast of the verdict on the panel | Calculated with the see-through layers | Text 7.5 to 8.3 (light), 8.8 to 9.4 (dark). Labels 14.1 and more. Needed: 4.5 |
| Lowest contrast in a finding | The same | 5.78 (label "Warning", light) |
| 360, 768, 1280 px | 60 pictures: 5 languages × 3 widths × light and dark × seven mistakes and clean. Measured, and all looked at | No sideways scrolling, no cut text |
| Touch targets | 360 and 768 px with a touch pointer | Every button and chip in the tool is at least 44 × 44 px |
| Browser zoom 200% and 400%, wider text spacing | 640 and 320 px wide; 400% and spacing in both builds | Nothing cut, no sideways scrolling |
| No JavaScript | 5 languages, 360 px | 6 of 6 findings and both verdict lines visible, `<<` readable |

## 4. Faults

### New against `main`

| | Severity | Where | What, and how to see it |
|---|---|---|---|
| N1 | Low | `src/lib/gha-validator/render.ts:175-191` | **A heading without rows, and a number that does not match it.** Errors use up the 200 places first. With 240 errors and 120 warnings the panel ends "Warnings · 120", no row, then "Further findings that are not shown: 160". The 160 are 40 errors and 120 warnings, but the line stands under the warnings. A screen reader reads the same: "Warnings", "120", the line. To see it: paste a workflow with 120 jobs, each with a wrong runner label, an action without a version and a wrong step key |

**How much N1 matters:** nothing is lost or false. The line explains the missing rows, and the summary counts everything. It needs 200 or more errors from the new checks in one file, so a normal workflow never gets there. It does not block the release.

**Proposal:** put the line at the end of each group, with the number hidden in that group: 40 under "Errors", 120 under "Warnings". The text in the five languages can stay as it is. `render.ts` is part of the playground script, which has only 45 bytes left, so measure the weight after the change. If it does not fit, leave N1 as it is.

### Older, the same on `main`

| | Severity | Where | What, and how to see it |
|---|---|---|---|
| 1 | Low | `src/components/GhaValidatorPlayground.astro:641` | The status line is written again after every pause of more than 180 ms, even when the text is the same. Type 8 letters, 320 ms apart: 8 equal messages. A screen reader may repeat "3 errors · 4 warnings" for a slow typist. Repair: write only when the text differs |
| 2 | Low | `src/components/GhaValidatorPlayground.astro:148` (`whitespace-nowrap`) | With text only at 200% on 360 px, the summary "1 error · 3 warnings · 2 info" loses 145 px on the right. The page also scrolls sideways by 33 px (en, fr, pt-br), 46 px (es) and 106 px (de). Browser zoom has neither problem |
| 3 | Low | `src/lib/gha-validator/render.ts:87` and `:103` | A screen reader hears the severity twice: the label "ERROR", then the hidden "Error:" |
| 4 | Low | Editor, whenever its text scrolls, `.cm-scroller` | axe: `scrollable-region-focusable`. The text inside takes the focus and scrolls with the arrow keys, so I see no barrier for a visitor |
| 5 | To check | `src/components/Header.astro:119`, `#tools-trigger` | axe cannot decide whether `aria-controls="mega-menu"` points to an existing element. Whole site |

**Known, not counted:** on translated pages the older findings, "Errors", "Warnings", "Fix", "Line" and the status line are English without a `lang` attribute (spec.md, section 11, point 11).

**For later changes:** the playground script has 45 bytes left (3 by Rohan's method) and the engine 512. The next change to the playground script needs a saving elsewhere or a new limit.

## 5. Not checked

- Real phones, and real screen readers (NVDA, JAWS, VoiceOver, TalkBack). What they say on a repeated status message is therefore open.
- Firefox and Safari.
- The live site: Cloudflare's own compression, its cache, and the speed with analytics on.
- Loading speed of the final build itself. Its HTML is the same as in the first check; its scripts and CSS are 0.5 KB larger.
- Loading speed of the de, es and pt-br pages. Their scripts are the same as in en and fr except for the language file.
- Keyboard by hand on es and pt-br. The markup and the script are the same.
- Speed on a quiet computer. If exact times are wanted, repeat the phone profile on one.
- Tests, build, privacy and security: Priya's and Zara's parts.
