# Release rehearsal: growth, January 2027

**Result: PASS.** Sofia Lindqvist, DevOps, 2 January 2027, 11:21 to 11:50. All figures are measured.

- I committed the files of `docs/growth/release-files.txt` in a separate copy and ran the steps of `deploy.yml` up to the build on Linux. Every step passed.
- **No product file is missing in the list,** and nothing private is in it.
- All 13,123 unit tests pass, also the two files that are red in the project folder.
- Comparison with the old version: **0 unexplained differences, 379 of 613 old addresses with a new date**, as predicted.
- **Way back:** only with the packages kept, as section 6 (b) of [release.md](../../growth/release.md) says. A plain `git revert` is stopped by the audit gate.
- After the way back, texts and addresses are the old ones. 255 addresses carry the day of the way back.
- Live today: `BUILD_ID` `bf74ec6`. Nothing on `origin/main` is newer than 3dfb4af.

**After this rehearsal** one more file of the product changed, `src/lib/tool-state/last-input.ts`, with three test files. Daniel Brooks repeated steps 1 to 6 on Linux with the final 578 files: all pass, 13,167 tests, 0 failed. Details: [verify-tests.md](verify-tests.md), section 10. The comparison with the old version ran again on Windows: 0 unexplained. The way back was not repeated.

## How the copy was made

- Clone of the local repository on 3dfb4af, `core.autocrlf` false, no remote, made-up author.
- Files brought in at 11:22 and committed with the line-ending rule of this computer, as the founder's commit will do it. Result: 573 files, 134 of them new, none with Windows line endings.
- Then a fresh clone in a Linux container: Debian 12, Node 22.24.0, npm 10.9.9, `CI=true`. Tests, type check and builds ran without a network.
- At 11:47 no listed file had changed, except `docs/release.md`. It was still unchanged from `main` at 11:22, so it is not among the 573. That file, `docs/growth/release.md`, `docs/growth/REPORT.md` and this report came later: 577 in all. All four are documents.

## Steps

| # | Step | Command | Time | Result | Last lines |
|---|---|---|---:|---|---|
| 1 | Install | `npm ci` | 110 s | **Passed** | `added 504 packages` |
| 2 | Unit tests | `npx vitest run --shard 1/3`, `2/3`, `3/3`, at the same time, no build beside them | 76 s | **Passed** | 209 files. 2,812 + 7,095 + 3,216 passed, 4 skipped, 0 failed |
| 3 | Type check | `npm run check` | 248 s, two builds beside it | **Passed** | `1062 files: 0 errors, 0 warnings, 522 hints` |
| 4 | Audit gate | `node scripts/audit-gate.mjs` | 4 s | **Passed** | `PASS — 0 blocking, 2 allowlisted`; self-test 9 of 9 |
| 5 | Build, cold, all checks after it | `npm run build`, started by step 7 | 80 s | **Passed** | `728 page(s) built`, `Indexed 624 pages`, `12 CSP script hash(es)` |
| 6 | Placeholder check | `node scripts/check-no-placeholder.mjs` | seconds | **Passed** | `OK: scanned 728 file(s)` |
| 7 | Comparison | `npm run seo:diff` with `scripts/seo-allow/growth-2027-01.json` | 106 s with the build | **Passed**, exit 0 | `0 must-explain, 748 allowed, 879 informational; 379 URL(s) re-dated; pages 708 → 728` |
| 8 | The 4 skipped tests, after the build | `tool-hero-h1.test.ts`, `sitemap-lastmod.test.ts` | 1 s | **Passed** | 21 of 21. They read the finished build, so CI skips them |
| 9 | Short look at the built site | `astro preview`, 11 addresses | seconds | **Passed** | Ten answer 200, among them two new posts; an unknown address answers 404 |

- **Old version for step 7:** 3dfb4af, built cold on the same Linux (226 s). The record kept from Windows gives exactly the same line.
- **Order:** as in CI, except that the audit ran beside the tests.

## New dates: 379

| Group | Number | Group | Number |
|---|---:|---|---:|
| Tools | 185 | Learn | 8 |
| Posts | 106 | Home pages | 5 |
| Info pages | 25 | Blog lists | 5 |
| Tag pages | 13 | Tool lists | 5 |
| Tool categories | 13 | Course pages | 2 |
| Course days | 11 | Changelog | 1 |

All carry 2 January 2027. The groups are those of [search-surface.md](search-surface.md), section 3. No old address is gone; 22 are new, so the sitemap holds 635.

## Different from the run in the project folder

| | Project folder, Windows | Copy, Linux | Why |
|---|---|---|---|
| Red test files | 2 | 0 | Windows line endings. `cheatsheets.test.ts` 80 of 80, `variants.test.ts` 187 of 187 |
| Unit tests | 13,045 of 13,047 | 13,123 of 13,127, 4 skipped | The 80 tests of `cheatsheets.test.ts` now load. Without a build 4 are skipped instead of 1 |
| Files in the type check | 1,064 | 1,062 | Two private scripts that stay out on purpose |
| New dates | 129 | 379 | Most dates come from the commit |
| Informational differences | 629 | 879 | The same 250 dates |
| Version in `sw.js` | 3dfb4af | 31ea192 | The made-up commit |

## The files of the commit

| Check | Result |
|---|---|
| List against `git status` | The same files, apart from the later documents above. Every path exists |
| `src/lib/tool-state/last-input.ts` and `wire.ts` | **Both are in,** with today's repair: same content as in the project folder, different from `main` |
| Secrets (gitleaks 8.30.1) | 8 hits, none real. Five are test values; three are Base64 examples. All tokens in the form of GitHub, GitLab, AWS, Slack and `sk-` keys were on `main` before with the same value |
| Account paths, private e-mail addresses | None in the new lines. Three documents name the project folder on drive D, without an account name |
| Private files | `.nexus/`, `docs/team/`, the two private papers and the crash dump are not in |
| Stray output | None. 4 new images and 8 new drawings, all covers of the new posts |
| Size | 12.6 MB for all 573 files. The largest new one is `docs/plans/growth-2027-01/baseline/addresses.tsv`, 455 KB. It is a record of all old addresses and is not published on the site |

## The way back

| | Plain `git revert` | As in release.md, 6 (b): packages, `docs/` and `reports/` stay |
|---|---|---|
| Conflicts | None | None |
| Files equal to 3dfb4af | All | All outside `docs/`, `reports/` and the two package files |
| Audit gate | **Fails:** `js-yaml` 4.3.2 is back. CI would stop before the build | **Passes** |
| Unit tests | Not run | 11,476 pass, 4 skipped, 0 failed |
| Type check | Not run | 0 errors |
| Build | Passed, 708 pages | Passed, 708 pages, 46 s |
| Comparison with the old version, no allowlist | 0 unexplained, 255 new dates | 0 unexplained, 255 new dates |

**Does the site return to exactly the old state?** To a visitor yes, byte for byte no. What stays different after the documented way back:

- **255 addresses carry the day of the way back,** as sitemap date and in "Updated …". These are the groups above without posts, tag pages and blog lists, whose dates stand in the files. `/changelog/` sorts by these dates, so its order changes.
- **50 pages load scripts with other names:** ten tools that read YAML, in five languages, because `js-yaml` 4.4.0 stays.
- **The stylesheet has one more rule, 52 bytes, which no page uses.** Tailwind also reads the files in `docs/`, which stay.
- `BUILD_ID`, and search index files that hold the dates.
- The 20 new posts are gone and answer 404. `_redirects` is the old one; so was `_headers` after the plain revert.

If the old version must be back at once and exactly, the rollback at Cloudflare is the way: release.md, 6 (a).

## One thing to know before the release

**`npm ci` can leave out a package without an error.** In one of four installs the Linux program of the search indexer (`@pagefind/linux-x64`) was missing, although `npm ci` ended well. The build then stopped with a message from Pagefind. The lockfile is right: the other three installs had it. If "Build" fails on GitHub with that message, nothing has been published. Start the run again.

## Live site, read only, 11:21 and 11:47

- `BUILD_ID`: `bf74ec6`. The one commit after it on `main` changes only a report, which starts no deploy.
- 200: `/`, `/sitemap-index.xml`, `/sitemap-0.xml`, `/github-actions-validator/`, `/subnet-calculator/`.
- `origin/main` is 3dfb4af (`git ls-remote`).
- **On Monday, 4 January, 06:00 UTC** the weekly report starts and may add a commit to `main`. It writes only to `reports/`.

## What the rehearsal cannot show

- **Cloudflare:** upload, limits for `_headers` and `_redirects`, cache, and the rollback there.
- **GitHub's computers:** Ubuntu instead of Debian, its cache for packages, secrets, CodeQL, and whether GitHub's check for secrets objects to a test value.
- The steps after the deploy: IndexNow, Bing, Google, and the crawler check.
- The commit on another day: then `updatedDate` and `pubDate` have to be set first (release.md, section 2).
- **Browser tests:** not part of CI and not repeated here. See [verify-tests.md](verify-tests.md).
- The way back after later commits on the same files.

## Cleaned up

My copy, containers, volumes and image are deleted. In the project this report is the only file I wrote.
