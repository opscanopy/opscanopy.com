# Both changes together: PASS

By Sofia Lindqvist (DevOps), 2026-12-27, 12:25 to 12:55. This tests the site as it will be once the package update and the validator change are both on `main`. Nothing fails only because the two are together.

## The copy

- **Source:** a separate clone of `main` 9925d96 with its full history (681 commits) and no remote. On top of it, uncommitted: the 4 package files and the report from `D:\my-projects\opscanopy-packages`, and the 593 files of the validator change. Left out: `.nexus/`, `docs/team/`, `bash.exe.stackdump`.
- **Equal to the sources:** 592 of 592 validator files and 4 of 4 other package-branch files, compared after git's own line-ending conversion. `CLAUDE.md`, the only file both change, holds both edits without a conflict. At the end only `docs/release.md` had changed in the main folder; it is not part of the build.
- **Installed** with `npm ci`, npm 10.9.11, Node 22.24.0, on Windows.

## Checks, all with LF files

| Check | Result |
|---|---|
| `node scripts/audit-gate.mjs` | Exit 0: 0 blocking, 2 allowed (`domutils`, until 2027-02-10) |
| `npm run check` | Exit 0: 1,011 files, 0 errors, 0 warnings, 523 hints |
| Unit tests, two halves side by side | Exit 0 twice. 11,480 tests: 11,476 pass, 4 skipped, 0 fail. Three of the skipped tests need a build; run again after it, they pass |
| Search guard with the validator's rule file, cold build | Exit 0: 0 to explain, 15 allowed, 708 → 708 pages, no new dates. 6 for information: the word counts of the five validator pages (+12 to 14%) and `llms-full.txt` |
| Post-build checks | All pass |
| `node scripts/check-no-placeholder.mjs` | Exit 0, 708 files |
| Script policy in `_headers` | Covers all 3,539 inline scripts |
| Browser tests, once, Chromium 1255, two workers | 162 tests: 153 pass, 9 fail. The nine are the older ones listed in [verify-tests.md](verify-tests.md). J9 (5), J10 (5) and J11 (3) all pass |

Google Tag Manager, Google Analytics and Cloudflare's analytics host were blocked in every browser test.

## Line endings: no difference

| Validator and FAQ tests, 8 files | Result |
|---|---|
| All 597 text files of both changes as LF, as on the deploy computer | 1,156 of 1,156 pass |
| The same files as CRLF, as here after a commit and a branch switch | 1,156 of 1,156 pass |

`baseline.test.ts` (338) and `cases.test.ts` (263) pass both ways.

**The known failures of this computer come from CRLF.** With LF files, `cheatsheets.test.ts` loads and passes, and so does the sitemap filter in `variants.test.ts`. In the main folder both will go on failing. The cron tests stayed within their time limit.

## Weights (bytes, gzip level 9)

| Part | Validator alone | Both together | Limit | Left |
|---|---|---|---|---|
| Engine with lexer | 15,988 | **15,983** | 16,500 | 517 |
| Playground script | 4,655 | **4,619** | 4,700 | 81 |
| Largest language file (fr) | 1,914 | **1,914** | 2,200 | 286 |
| Page en | 34,558 | 34,550 | – | – |
| Page de | 36,745 | 36,737 | – | – |
| Page es | 36,099 | 36,091 | – | – |
| Page fr | 36,602 | 36,594 | – | – |
| Page pt-br | 36,107 | 36,099 | – | – |
| All 219 scripts | 2,167,722 | 2,167,081 | – | – |

"Validator alone" is [verify-accessibility-speed.md](verify-accessibility-speed.md); my measurement of `candidate-gha-4` gives the same numbers. Method: `zlib.gzipSync` for each file.

## What differs from the two separate builds

**Against the validator alone (`candidate-gha-4`), 2,011 files in both:**
- The visible text of the five validator pages is the same. So is all their HTML outside inline scripts and file names.
- The scripts are shortened differently by the new bundler.
- On 68 pages, line breaks around table tags moved, which nobody sees. [The report of the package update](https://github.com/opscanopy/opscanopy.com/blob/main/docs/qa/package-update-2026-12.md) explains it; the link works once that branch is on `main`.
- Four more guides and `llms-full.txt` differ in line endings, see below.

**Against the package update alone (`candidate-packages`):** 694 of 708 pages are identical byte for byte. The other 14:
- the five validator pages, as planned;
- the five expression-tester pages, only in script names, because the two tools now share a file;
- four guides, only in line endings.

**The line endings:** the separate builds were made from CRLF files, this one from LF. So the invisible CR character is gone from four guides (Docker, IAM trust policy, Kubernetes, networking) and from `llms-full.txt`. With CRLF turned into LF, `llms-full.txt` is the same as in `candidate-gha-4`. The deploy also builds from LF, so this build is closer to the live site than the separate ones.

## Not tested

- **Linux.** Everything ran on Windows. The first run of the deploy workflow is the real test.
- **The live site,** and a deploy.
- **Dates after the commit.** "Updated" dates and sitemap dates come from commits, and nothing is committed. They will change then; `docs/release.md` lists the addresses.
- **The merge in git itself.** I put both edits into the copy as a patch, without a commit.
- The container image, Firefox, Safari and phones.

## Where the build is

`%TEMP%\opscanopy-seo\candidate-combined\dist`, 2,011 files, with `READY.txt` and the report of the search guard. The copy `combined-src` is removed.
