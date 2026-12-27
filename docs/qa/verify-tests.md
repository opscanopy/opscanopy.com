# Verify: tests and build of the GitHub Actions validator

By Priya Nair (QA), 2026-12-27, 00:35 to 01:57. Branch `fix/github-actions-validator`, uncommitted changes on 9925d96, with the repair of decision 28.
Everything here was run by me, unless a line names somebody else. The one-page summary of all reports is [verify.md](verify.md).

## Result: PASS

- **Every check of the validator passes:** type check, unit tests, build with all post-build checks, search guard, browser tests, and all seven points of "Done means".
- **The slow test is repaired.** "Runner names of 40 letters" went over its 5 s limit last night. Rohan rewrote it; it now takes about 0.1 s and still catches the old fault.
- **The full unit test run shows only known failures:** the sitemap filter and the cheatsheets file.
- **The build is still the final one.** After it, only the repaired test and three generated data files got a newer date. So the results of the build, the search guard and the browser tests stay valid.
- **F1 and F5 no longer freeze the page.** The same F1 file froze the build from before the repair for 24 s.
- **A deploy is still blocked:** the audit gate `node scripts/audit-gate.mjs` is red (Zara, 9 advisories), as on `main`.

## Every check

`PW` stands for `npx playwright test -c <scratch>/v/pw.config.ts --workers=2`, explained under "How the browser tests ran".

| # | Check | Command | Result |
|---|---|---|---|
| | Is the build still current? | Dates of all files in `src/`, `public/` and `scripts/` against `READY.txt` (01:05:57) | **Yes.** Newer are only `name-checks.test.ts` and `src/data/{lastmod,thin-tags,tool-meta}.generated.json`. The type check writes these three again; after it they still agree with the build: 578 of 578 sitemap dates, 42 of 42 tool dates, 32 of 32 tag pages |
| a | Type check, alone | `npm run check` | **Pass.** 1,009 files, 0 errors, 0 warnings, 523 hints; exit 0; 01:52:40 to 01:54:37 |
| b | Full unit tests, after the type check | `npx vitest run --shard=1/2` and `--shard=2/2` side by side, two workers each, PowerShell | **Pass, only known failures.** 11,400 tests: 11,398 pass, 1 skipped, 1 fails (known); one more file cannot load (known). 01:54:44 to 01:55:49 |
| b | Of these, the validator's tests | the same run | **Pass**, 926 of 926 |
| b | Does the repaired test still catch the old fault? | `name-checks.test.ts` in a copy outside the repository, with the length check taken out of `near-miss.ts` | **Yes.** As it is: 129 of 129 pass. Without the length check: 1 of 129 fails, "expected 50001 to be less than 50000" (line 527). Put back: 129 pass |
| c | Cold build and search guard | `npm run seo:diff -- --allow scripts/seo-allow/gha-validator-2026-12.json` | **Pass.** Exit 0; 0 to explain, 15 allowed, 708 pages before and after; 00:51:46 to 01:02:13 |
| d | Browser tests of the validator | `PW j9 j10 j11` | **Pass.** 13 of 13; repeated on the same build, 01:56:52 to 01:57:19 |
| d | Full browser suite, once | `PW` | 162 tests: 152 pass, 10 fail. **9 are the known ones; the tenth passes alone (next line), so the busy computer is the likely cause.** Ended 01:24:04, after 6.3 min |
| d | The tenth: J2 `systemd-unit-validator` | `PW j2 -g systemd-unit-validator --workers=1 --repeat-each=5` | **Pass**, 5 of 5. The page and its scripts are identical to `main` |
| e | Built page, five languages, light and dark, 1280 and 360 px | own script | **Pass.** 200 of 200 checks |
| e | The 12 saved inputs in the built page | own script, `baseline-findings.json` | **Pass.** 13 of 13 checks |
| e | A file with 280 new findings, five languages | own script | **Pass.** 30 of 30 checks |
| e | F1 and F5 opened as a shared link | own script | **Pass.** 6 of 6 runs |
| e | No JavaScript, pasted HTML, parse error | own script | **Pass.** 7 of 7 |
| | Every built page against a build of `main` | own script | **Pass.** Only the five validator pages and `llms-full.txt` differ; the five expression-tester pages differ in script names only |
| | Title, description, canonical, robots, language links, sitemap date of 708 pages | own script, `baseline-site.tsv` | **Pass.** 0 differences |

Last lines:

```
a  - 0 errors  - 0 warnings  - 523 hints
b  Test Files  2 failed | 91 passed (93)   Tests  1 failed | 3168 passed (3169)
b  Test Files  92 passed (92)              Tests  8230 passed | 1 skipped (8231)
c  seo-surface: 0 must-explain, 15 allowed, 6 informational; 0 URL(s) re-dated; pages 708 → 708
d  13 passed (24.8s)
d  10 failed   152 passed (6.3m)
```

### Post-build checks, all run and passed

From the log of the cold build in c.

| Check | Last line |
|---|---|
| `pagefind` | 5 languages, 602 pages indexed |
| `check-trailing-slash` | 708 files, every internal link correct |
| `check-inline-whitespace` | OK. It also prints 23 places in 12 files to review, which is not a failure |
| `check-footer`, self-test and run | 49 cases; 706 pages |
| `check-sitemap-lastmod`, self-test and run | 4 cases; every date is a content date |
| `inject-cm-modulepreload` | 95 pages, 19 editor tools |
| `gen-sw` | `dist/sw.js`, build 9925d96 |
| `inject-csp-hashes` | 11 hashes, 708 pages |

The build is kept in `%TEMP%\opscanopy-seo\candidate-gha-4\dist`: 2,011 files; `github-actions-validator/index.html` has the sha256 `1274735d7670ac7d…`. Zara and Devika used `candidate-gha-3`. I compared the two builds file by file: 2,010 of 2,011 files are identical, among them all 268 script and style files, the five validator pages and both `.wasm` files. The one that differs is `pagefind/pagefind-entry.json` of the site search: the same entries in another order. So both reports hold for this build.

### How the browser tests ran

Ports 4411 and 4412 through `OC_PREVIEW_PORT`, on a preview server of `dist/`, which is identical to the kept build. The project's Playwright 1.63.0 expects Chromium build 1243, which is not installed here. I used the installed **Chromium 1255**, through `PLAYWRIGHT_BROWSERS_PATH` and a config in my scratch folder. That config takes over `playwright.config.ts` and changes only paths and the report format. `playwright.config.ts` is unchanged.

## The repair of F1 and F5

| File, opened as a shared link, three runs each | Longest time the page did not answer | Editor usable after |
|---|---|---|
| F1: 290 wrong keys, 64 jobs, 7,899 bytes | 517 to 701 ms | 2.7 to 3.4 s |
| F5: alias tree in `env`, 652 bytes | 467 to 723 ms | 1.8 to 3.2 s |
| Control: the seven-mistake file | 382 to 612 ms | 1.2 to 1.9 s |
| Control: F1 on the build before the repair | 23,641 ms, then the tab crashed | 33.6 s |

The computer was busy, and the last column includes loading the page.

**The limit of 200, in five languages.** My file gives 285 findings, 280 of them from the limited new checks. The page draws 200 of those and all 5 older findings. One line after the last group says how many are missing (80), in the page's language. The headings (191, 93, 1) and the summary count all 285.

**The repair changed nothing for normal files.** The engine before and after the repair gives the same findings, word for word and in the same order, on the 108 real workflows and on all 261 cases in five languages. In seven small files of my own with shared maps, no mistake got lost; two gave a repeat before and give one finding now.

## Checklist of spec.md, section 13

| Line | Answer | Evidence |
|---|---|---|
| Seven and six findings in five languages | Passed | Unit tests and built page |
| All 261 case files | Passed | `cases.test.ts` |
| `baseline.test.ts`, parts 1 to 3 | Passed | 338 tests |
| Approved repairs | Passed | 17 inputs on old and new engine: a false error before, none now |
| No backtick in new titles, details, verdict | Passed | 0 in five languages |
| 73 engine tests, no expectation changed; the other test files | Passed | The 73 pass, and only their import changed. All 926 validator tests pass |
| Starter workflows and 108 real workflows | Passed | See below |
| Type check, full tests, build | Passed | a, b and c; in b only known failures |
| Built page in five languages, light and dark | Passed | 200 of 200. The only outside address asked for is Google's tag loader, as on `main` |
| Browser privacy test, its control, `check.mjs` | J9 passed; `check.mjs` **checked by Zara** | J9: 5 of 5, three of them controls. Zara: 0 markers in 149 and 142 requests, control finds its leak |
| Search guard: exactly 15 differences | Passed | c |
| Without JavaScript | Passed | 6 findings and the verdict, five languages |
| Keyboard; 360 px | Passed; also checked by Devika | J11; no sideways scrolling in five languages, both themes |
| Decision 28: tests, and the page usable within about 2 s | Passed | Page: never blocked for more than 0.73 s. Tests: shared map, alias tree and all work tests pass, also the repaired one |
| Weights | Passed | Table below |

**Real workflows.** The 108 files are not in the repository. They are still in my scratch folder, so I ran the final engine on them: 108 of 108 match `real-workflows.json`, 759 findings on `main`, 572 now (257 gone, 70 new). Of 183 starter workflows 2 changed, and both are true finds: they read `steps.deploy`, and no step has that id.

| Weight, gzip | Measured in `dist/` | Limit |
|---|---|---|
| Engine with lexer | 15,988 | 16,500 |
| Largest language file (fr) | 1,914 | 2,200 |
| Playground script | 4,655 | 4,700 |

## "Done means", in the built page

| # | Point | Result |
|---|---|---|
| 1 | Seven-mistake file | 7 findings, in five languages |
| 2 | Six-mistake file | 6 findings, 3 of them for `github.evnt`, `steps.nope` and `matrix.os`, in five languages |
| 3 | `parallel`, `wait`, `wait-all`, `cancel` | 0 findings, in five languages |
| 4 | Security findings unchanged | All 14 findings of the two examples and the security sample are there with the same text, severity, line and fix. The same steps under `parallel:` give the same 5 findings as flat steps |
| 5 | Verdict and time zone | The verdict stands under clean results and findings, `<<` readable. `Amercia/New_York` gives 1 warning on line 4 |
| 6 | Automatic tests, type check, unit tests, build | Met: a, b, c and d. Only known failures |
| 7 | Address, title, translated pages; five languages | 0 differences on 708 pages; every message in five languages. Body text and FAQ answers changed as planned |

## Known failures, not caused by this change

**Unit tests, the known three:** `cheatsheets.test.ts` cannot load ("docker.md: no frontmatter"); the sitemap filter in `variants.test.ts` fails. The cron test that sometimes goes over its time limit passed this time.

**Browser tests, the same nine as on `main`** 9925d96, where I ran them on 26 December.

| Tests | Tool | Cause |
|---|---|---|
| J8, six | json-yaml-converter, dockerfile-linter, jq-playground, grafana-dashboard-validator, kubernetes-label-selector-tester, systemd-unit-validator | The test looks for the hint sentence of simple tools; editor tools word it differently |
| J2, J3, J5, three | jq-playground | By hand the page works, so the tests look wrong, not the page. I did not trace why |

## Faults

No fault that this change brought in is higher than low. The slow test of last night is repaired and tested again.

| # | Severity | Where | Fault | Steps |
|---|---|---|---|---|
| 1 | High for the release, on `main` too. Found by Zara | `package-lock.json` | `node scripts/audit-gate.mjs` ends with exit 1, and the deploy workflow stops there. No visitor is affected | Run the command. I did not run it myself |
| 2 | Medium, on `main` too. Found by Zara | The validator, F5 (rest, decision 29) and F8 in [her report](verify-privacy-security.md) | Other hostile files still freeze the tab. The founder decides | See her report |
| 3 | Low, new. Found by Zara and Devika | The validator: F2 (rest), F9, F10, F11, and N1 in [Devika's report](verify-accessibility-speed.md) | Small gaps with hostile or very faulty files | See their reports |
| 4 | Low, on `main` too | `tests/e2e/`, J2, J3, J5, J8 | The nine tests above fail always, so a real failure is easy to miss | Run the four files |
| 5 | Low | `bash.exe.stackdump` in the repository root | A crash file of the shell. Do not commit it. I left it, because it is not mine | `git status` |

## Not checked

- Firefox, Safari and real phones; only Chromium 1255 on Windows.
- GitHub's own servers: no workflow was run there.
- The unit tests on GitHub's build computer, so I do not know how they behave there.
- The live site and a deploy.
- The audit gate, security, accessibility and speed: Zara and Devika did these.
- The unit tests in one single run: I ran them in two halves, which together are the full set.

## Earlier runs

**27 December, 00:35 to 01:30: FAIL.** The new unit test "runner names of 40 letters" (`name-checks.test.ts:519`) went over its 5 s limit in the full run and in three runs of its file alone. The computer was fully loaded; on a quiet one the test passed. It built 2,514 jobs, and an older rule searches the whole file for each job. That rule is as slow on `main`, so the tool had not become slower. The repaired test puts the names in one job.

**26 December, 21:57 to 23:50: PASS with one fault to repair.** I checked the version before the repair of decision 28. Tests and build passed: 880 validator tests, 13 browser tests, the same nine known browser failures. I also added the tests for step ids with capitals, for es, fr and pt-br in J10, and for the keyboard (J11), and saw each of them fail when I broke it on purpose. Zara's fault F1 led to the repair of decision 28.
