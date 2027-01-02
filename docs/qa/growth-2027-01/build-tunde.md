# Proof: package 4 and umask

Tunde Bakare, 1 January 2027, branch `growth/2027-01`. Nothing is committed.

## Result

| Run | Passed | Failed |
|---|---|---|
| New tests on the old code | 645 | 76 |
| The 76 failed tests now | 76 | 0 |
| My five folders with `umask.test.ts`, plus the kit, type scale and contrast gates | 970 | 0 |
| `src/data/tool-faqs.frozen.test.ts` | 11 | **6**, expected |

- All 76 tests that failed before pass now. `umask.test.ts` could not load before, because its module did not exist, so its 53 tests are not among the 76.
- **The 6 red tests** all ask for 440 where the FAQ says 439, in five languages. They stay red until Julien Moreau changes the text.
- **Examples:** all 34 stored examples of the five tools give the same result on the old and the new code.
- **Types:** no error in the page script. In my folders, three messages say that the `node:` types of one old test are not visible from my separate configuration. The full type check at the end of the wave decides.

## Repairs

Every test name starts with the number. "Before" is the message on the old code.

### Cron to systemd (`src/lib/cron-systemd/engine.test.ts`)

| Number | Test | Before | After |
|---|---|---|---|
| CS1 | `CS1: “*/90 * * * * /x” becomes the start value alone`, and 6 more | got `*-*-* *:00/90:00`, expected `*-*-* *:00:00` | pass |
| CS2 | `CS2: moves root to User= whatever follows it` | no `User=root` in the service | pass |
| CS3 | `CS3: moves a leading variable assignment to Environment=` | no `Environment=FOO=bar` | pass |
| CS3 | `CS3: moves several assignments, also after the user column and with an escaped %` | no `Environment=` lines | pass |
| CS3 | `CS3: leaves quoted values, shell lines and a lone assignment where they are` | no hint about `/bin/sh` | pass |

### systemd validator (`src/lib/systemd-lint/engine.test.ts`)

| Number | Test | Before | After |
|---|---|---|---|
| SU1 | `SU1: “*:00/90:00” cannot repeat inside its range`, and 7 more | 0 findings, expected 1 | pass |
| SU2 | `SU2: PrivateBPF= is a directive and takes a boolean` | `typo-directive` | pass |
| SU4 | `SU4: a bare name is searched in systemd’s own folders` | the old sentence | pass |
| SU4 | `SU4: a relative path is refused for another reason` | the old sentence | pass |

### GitLab CI validator (`src/lib/gitlab-ci-validator/engine.test.ts`)

| Number | Test | Before | After |
|---|---|---|---|
| GL1 | `GL1: a hidden key that holds a list for an anchor is fine` | `job-not-mapping` | pass |
| GL2 | `GL2: an optional need may name a job that is not there` | `needs-unknown-job` | pass |

### GitHub Actions expression tester (`growth-2027-01.test.ts` in its folder)

| Number | Test | Before | After |
|---|---|---|---|
| EX1 | `EX1-a` to `EX1-e` | judged as true or false, no error | pass: refused, with a reason |
| Dec B11 | `B11-a` to `B11-c` | the same | pass: refused, with a hint about quotes |
| EX3 | `returns the value of the first true predicate, else the last argument`, and 2 more | `case` was an unknown function | pass |
| N1 | `N1-a` to `N1-j`, `N1-m`, and 4 more | `?` read as exactly one character | pass |
| N2 | `N2-a` to `N2-n`, and 4 more | no `success()` by default | pass |

`GHA_SEMANTICS_VERSION` went from `gha-2026.10` to `gha-2027.01`, because the header of `conformance.ts` asks for it. The tester and the five homepages show the new value by themselves.

**Second opinion:** 24,568 inputs went through GitHub's own parser (`@actions/expressions` 0.3.62) and ours. We refuse nothing that GitHub accepts. We accept 433 inputs that GitHub refuses, 425 of them of the form `'a'.b`, as before.

### Changes beyond the list, each needed by a repair

- **Signed numbers, `-Infinity`, `0o17` and `[*]` are read correctly.** Until now they were misread without a message. With EX1 we would have called valid conditions such as `-1 < 0` refused.
- **A refused job `if:` in the trigger tab starts no job.** The reason names the job.
- **A broken `${{ }}` inside other text is refused too.**
- **A true condition after a failure shows `FALSE` and "would SKIP".** The text says that the condition itself is true.

## Old tests that changed

| File | Change | Reason |
|---|---|---|
| `systemd-lint/engine.test.ts` | New sentence in `warns and quotes the command` | SU4 |
| `systemd-lint/engine.test.ts` | 439 is now 440, in one test, its name and one comment | SU2 adds one name |
| `github-actions-expression-tester/conformance.ts` | `footgun-bare-literal` (`merge me`, always true) became `refused-bare-literal`; two refused cases added | EX1, Dec B11 |
| `github-actions-expression-tester/engine.test.ts` | One more check in the loop over the `if:` cases: refused or not | EX1 |

## A correction to my research

I wrote that systemd refuses the old result for `1-5/10`, which was `*:01..05/10`. Its source code says otherwise: a range with an end may have a step that is too large, and systemd drops the step. Only open steps such as `00/60` are refused. The new result `*:01:00` means the same and is simpler. The validator accepts both. Source: `calendarspec.c`, versions 249 to main.

## umask (`src/lib/chmod-calculator/umask.ts` and the playground)

**53 tests in `umask.test.ts`:** U1 to U26 and W1 to W12 of the spec, and the way back for all 512 modes.

**Place:** under the result, so the calculator keeps its place. It has its own status line, as its result is separate.

**Checked in a browser on the dev server, with the three measuring hosts blocked:**

| Check | Result |
|---|---|
| Keyboard: type `027`, then Tab and Enter on each copy button | `640`, `750`, `u=rwx,g=rx,o=`, `umask 027` |
| The same at 360 pixels, light and dark | The same four values, no sideways scrolling |
| Touch size at 360 pixels | Field 44 high, buttons 44 × 44, labels of the special bits 44 |
| Wrong input | Error after a pause, on leaving the field or on Enter; not while typing |
| The calculator above | `#m=` links, snapshots, chips, `Copy all`, `/chmod-calculator/600/` and the German page as before |
| Privacy | No request, no change of the address, nothing stored |
| Page errors | None |

A fault found and repaired on the way: after typing and Tab, the redraw removed the button that had the focus.

**Compressed size (gzip, each part measured alone):**

| Part | Bytes |
|---|---|
| `umask.ts`, loaded only when the tool starts | 1,827 |
| Page script | +412 |
| Styles | +58 |
| HTML of the page (measured before the last small edit of the script) | +693 |
| **Together** | **about 3.0 KB** |

**Not checked:** the permissions of real files under a umask, as there is no Linux on this computer. They rest on the documentation.

## Sentences that are no longer true

I changed none of them.

### FAQ (`src/data/tool-faqs/`)

| English | de, es, fr, pt-br | Sentence | Now |
|---|---|---|---|
| `en.ts:461` | `:455` | "439 names" | 440. This turns the red test green |
| `en.ts:264` | `:258` | "writing any custom if: removes the implicit success() guard" | False, and the tool now shows the opposite (N4) |
| `en.ts:262` | `:256` | `if: always-deploy` always runs | GitHub refuses the file (EX1-c) |
| `en.ts:69` | `:63` | Assignments on a cron line become notes | Simple ones move to `Environment=` (CS3) |

### Pages

| Place | Sentence | Now |
|---|---|---|
| `src/pages/cron-to-systemd.astro:303` and its four translations | "migration notes instead: per-line environment assignments" | Only quoted values and lines that need a shell stay as notes |
| `src/pages/cron-to-systemd.astro:68` and its four translations | "env … surfaces as a note" | The same |
| `src/pages/gitlab-ci-validator.astro:146` and its four translations | "Every entry in needs: … must reference a job … that actually exists" | Except with `optional: true` |
| `src/pages/systemd-unit-validator.astro:113` and its four translations | `ExecStart=`: "Absolute path." | A bare name works too, in systemd's own folders. Already inexact before |
| `src/pages/systemd-unit-validator.astro:82` | "439 names", in a code comment | 440 |

I read the English pages. The line numbers of the translations differ.

### Blog

| Post | Line | Now |
|---|---|---|
| `github-actions-if-condition-always-true` | 60 to 106 | The default `success()` does not vanish (N4); see `blog-facts.md` |
| `github-actions-if-condition-always-true` | 197 | The tool now applies the default `success()`. The addition "It judges the condition alone", planned in `blog-facts.md`, must **not** go in |
| `github-actions-workflow-not-triggering-filters` | 59 and 162 | `?` is zero or one of the character before it, not "one char" |
| `test-github-actions-locally` | 168 | "the same glob engine": the reason for the planned softer wording, N1, is repaired |

## Cron tester when the clocks go back (built in wave 2, see below)

### What real cron does

From the source of cronie (`cron.c`, case "negative", and `entry.c`), read today:

- A job whose minute **or** hour field starts with `*` runs by the new time, so it runs in both hours. `@hourly` counts as such a job.
- Every other job has a fixed time and is not repeated.

Our code compares a run only with the run just before it. That gives **two** faults, not one: hourly jobs lose a run, and `0,30 1 * * *` is repeated although it has a fixed time.

### Exact cases

All times are UTC, with the local time in brackets. "Today" is measured. "Expected" follows from the cronie rule and was confirmed with a trial copy outside the repository.

| Case | Line | Zone, counted from | Today | Expected |
|---|---|---|---|---|
| CT1 | `0 * * * *` | New York, 2027-11-07T04:30Z | 05:00 (01:00), 07:00 (02:00) | 05:00 (01:00), **06:00 (01:00)**, 07:00 (02:00) |
| CT2 | `@hourly` | as CT1 | as CT1 | as CT1 |
| CT3 | `30 * * * *` | New York, 2027-11-07T04:00Z | 04:30, 05:30, 07:30 | 04:30, 05:30, **06:30 (01:30)**, 07:30 |
| CT4 | `15 */1 * * *` | New York, 2027-11-07T05:00Z | 05:15, 07:15 | 05:15, **06:15 (01:15)**, 07:15 |
| CT5 | `0 * * * *` | Berlin, 2027-10-30T23:30Z | 00:00 (02:00), 02:00 (03:00) | 00:00 (02:00), **01:00 (02:00)**, 02:00 (03:00) |
| CT6 | `0 * * * *` | London, 2027-10-30T23:30Z | 00:00 (01:00), 02:00 (02:00) | 00:00 (01:00), **01:00 (01:00)**, 02:00 (02:00) |
| CT7 | `45 * * * *` | Lord Howe (half an hour), 2027-04-03T13:50Z | 14:45 (01:45), 16:15 (02:45) | 14:45 (01:45), **15:15 (01:45)**, 16:15 (02:45) |
| CT8 | `0,30 1 * * *` | New York, 2027-11-07T03:30Z | 05:00, 05:30, 06:00, 06:30 | 05:00, 05:30, then **8 November** 06:00, 06:30 |
| CT9 | `30 1 * * *` | New York, 2027-11-07T05:45Z, between the two | 7 November 06:30 (01:30) | **8 November** 06:30 (01:30) |

These must stay as they are:

| Case | Line | Zone, counted from | Today and expected |
|---|---|---|---|
| CT10 | `30 1 * * *` | New York, 2027-11-07T03:30Z | 7 November 05:30, 8 November 06:30 |
| CT11 | `*/30 * * * *` | New York, 2027-11-07T04:45Z | 05:00, 05:30, 06:00, 06:30, 07:00, 07:30 |
| CT12 | `*/20 1 * * *` | New York, 2027-11-07T03:30Z | 05:00, 05:20, 05:40, 06:00, 06:20, 06:40 |
| CT13 | `0 0-23 * * *` (does not start with `*`) | New York, 2027-11-07T04:30Z | 05:00, 07:00, 08:00 |
| CT14 | `0 0 * * *` | Havana (changes at midnight), 2027-11-06T12:00Z | 7 November 04:00, 8 November 05:00 |
| CT15 | `0 * * * *` | UTC, 2027-11-07T04:30Z | 05:00, 06:00, 07:00 |
| CT16 | `0 * * * *` in spring | New York, 2027-03-14T05:30Z | 06:00 (01:00), 07:00 (03:00), 08:00 (04:00) |

### Size: small

- **Code:** about 10 lines in `computeNextDates` (`src/lib/cron-tester/engine.ts`), using `zoneOffsetMinutes`, which exists. With the 16 cases, 15 to 20 minutes of my time.
- **Trial:** all 29 existing tests of `engine.test.ts` pass on the trial copy. Two searches of 100 runs took 65 ms together.
- **Renewal check:** it sees no difference. 100 runs each from 1 January 2027, for 9 lines in 4 zones, were the same before and after. They include `0 3 1 */2 *` and `30 4 * * 1`.
- **Text:** the FAQ sentence "runs a repeated one once, on its first occurrence" (`en.ts:53`, others `:47`) would be wrong for hourly jobs and must change with it, in five languages.

**Not included, a second question:** when the clocks go forward, cronie runs a skipped fixed job shortly after the change. Our tester skips it, and the FAQ says so. An old test fixes that behaviour, so it needs a decision first.

## Open points

1. **For Lena Park:** `GithubActionsExpressionPlayground.astro:740` passes `false` to `setSummary`. With `Boolean(result.error)`, the word "error" above a refused condition would be red. The red card itself is right already.
2. **Phone point T5** (the whole cell of the matrix as a touch area) is on the "Next" list and not done.
3. **`'a'.b` is still accepted** by the expression tester, as before. GitHub refuses it.

## How to repeat

From PowerShell, in `D:/my-projects/opscanopy.com`:

```powershell
npx vitest run src/lib/cron-systemd src/lib/systemd-lint src/lib/gitlab-ci-validator src/lib/github-actions-expression-tester src/lib/chmod-calculator
npx vitest run src/data/tool-faqs.frozen.test.ts   # 6 red until the FAQ says 440
```

# Wave 2

Tunde Bakare, 1 January 2027. Nothing is committed.

## Result

| Run | Passed | Failed |
|---|---|---|
| Cron tester, expression tester, GitLab validator, both renewal test files, kit gate | 576 | 1, a time limit |
| `src/lib/cron-tester/engine.test.ts` again, with a limit of 60 seconds | 45 | 0 |

The one red test is `jumping never skips a run — agrees with an exhaustive minute walk`. It took 5.5 seconds and the limit is 5. It is the known slow test on this computer, and it was red before my change too.

## 1. Cron tester when the clocks go back

File `src/lib/cron-tester/engine.ts`, tests in `engine.test.ts`, group `clocks going back`.

| Test | Before | After |
|---|---|---|
| `CT1` to `CT7` | the second run in the repeated hour is missing | pass |
| `CT8` (`0,30 1 * * *`) | both runs are repeated | pass |
| `CT9` (`30 1 * * *`, counted from between the two) | the repeat, 7 November 06:30 | pass: 8 November 06:30 |
| `CT10` to `CT16` | pass | pass |

**The rule:** a job whose minute or hour field starts with `*`, and `@hourly`, runs in both hours. Any other job runs once.

**Further checks**

| Check | Result |
|---|---|
| Renewal tests (`src/lib/cert-chain/renewal*.test.ts`) | pass before and after |
| 100 runs each from 1 January 2027, 9 lines in 4 zones | 36 pairs, 0 differ |
| 300 runs each in UTC, the only way the renewal check asks, 10 lines | 0 differ |
| Random lines in autumn, 5 zones, against a separate minute-by-minute reading of cronie's rule | 239 lines, 0 wrong. The old code gave another answer for 29 |
| Random lines in spring, 3 zones | 148 lines, old and new equal |

A colleague was working on `renewal.ts` in the same hour. The two direct comparisons above do not depend on that file.

## 2. Package 0

- **Tests:** 4 failed before and pass now. A fifth was not run on the old code.
- **Ordinary patterns:** 20,000 random ones with 6 names each, 0 differences. Another 20,000 with unusual characters: 0 differences.
- **Cases:** all 13 of the corpus and N1-a to N1-m keep their result.

**One result changed on purpose.** In `a\*+`, the plus now repeats the star, as GitHub's table says. Before, the pattern matched `a+`. Tests: `"a\\*+" matches "a**"` and `"a\\*+" does not match "a+"`.

## 3. Address bar of the GitLab CI validator

Checked on the dev server with a new profile and the three measuring hosts blocked. The results at 1280 and 360 pixels were the same.

| Step | Address before | Address after |
|---|---|---|
| Open the page, type | clean | clean |
| Run, Ctrl+Enter | **whole file** | clean |
| Choose an example | **whole file** | clean |
| Press Copy link | **whole file** | clean; the clipboard holds the right link |
| Open an old link | the file opens, the link stays | the same |
| Run without a change | the link stays | the same |
| Open an old link, then type | **the old link stays** | clean at once |
| Open an old link, then choose an example | **whole file** | clean |
| The same with `?utm=1` in the address | – | `?utm=1` stays, the part after `#` goes |

No script error, no request to another host, no sideways scrolling. This behaviour has no unit test, because the tests run without a browser.

## 4. Renewal spec

- Step 3 now says "is after the moment".
- **No case says the opposite.** R4 even needs it: at exactly 30 days left, on 4 April at 00:00, the job does not renew yet. The table has 12:00.
- "At or after the end" in step 6 and in the states is a different limit and stays. So do the rules in days, which renew on the exact moment.
- One more sentence made exact: in autumn, cron does not repeat "a job with a fixed time". It said "it".

## Old tests that changed in wave 2

None changed its result or its check. In `engine.test.ts` of the cron tester, one comment in the helper `exhaustiveWalk` was corrected.

## Sentences that are no longer true after wave 2

I changed none of them.

| Place | Sentence today | Proposed English text |
|---|---|---|
| `src/data/tool-faqs/en.ts:53`, others `:47` | "Around a daylight-saving change the tool skips a wall time that does not exist and runs a repeated one once, on its first occurrence, and it warns you when a transition is close — real cron implementations do not all agree there." | "When the clocks go forward, the tool skips a time that does not exist. When they go back, one hour happens twice: a job whose minute or hour field starts with *, such as 0 * * * *, runs in both hours, and a job with a fixed time, such as 30 1 * * *, runs once. That is the rule of cronie, a common Linux cron. Other cron programs can differ, so the tool warns you when a change is close." |
| `src/components/CronTesterPlayground.astro:796` | "one that occurs twice runs on its first occurrence." | "When an hour occurs twice, a job with * in the minute or hour field runs in both, and any other job runs once." |
| `src/content/blog/en/github-actions-cron-timezone-utc.md:33` | "one that occurs twice during a fall-back fires once, on its first occurrence" | "when an hour occurs twice during a fall-back, a job with a fixed time like this one fires once, on the first occurrence" |

**Wrong before this work, in the same blog paragraph:** it says that `0 9 * * 1-5` with the zone `Europe/Berlin` lands at 10:00 or 11:00. It lands at 09:00 in Berlin all year. Proposed: "you'll see the next several runs land at 09:00 Berlin time on both sides of the clock change".

`src/data/variants/cron.ts` lines 163, 212 and 261 already say that the repeated hour can run again. They stay true.

## Open points of wave 2

1. **Two runs can look the same.** In the repeated hour, the list shows 01:00 twice without a difference if the change is more than a day away. `*/30 * * * *` did this before too. Adding the zone's short name (EDT, EST) to those two rows would solve it.
2. **The FAQ sentence** should go out together with the cron repair.
