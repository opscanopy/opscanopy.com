# Verify: the GitHub Actions validator, on one page

For the founder. By Priya Nair (QA), 2026-12-27. Branch `fix/github-actions-validator`, nothing committed.

## Result: PASS

**The validator does what the goal asks and has no open fault of its own above low severity, but it cannot be deployed until the audit gate, which is red on `main` too, is dealt with.**

| Check | Result | Report |
|---|---|---|
| Type check | 0 errors in 1,009 files | [Tests](verify-tests.md) |
| Unit tests | 11,398 of 11,400 pass, 1 is skipped, 1 fails; one more file cannot load. Both failures are known. All 926 tests of the validator pass | [Tests](verify-tests.md) |
| Build and its own checks | 708 pages; every check after the build passes | [Tests](verify-tests.md) |
| Browser tests | All 13 of the validator pass. Of all 162, 152 pass; nine failures are the same as on `main`, and the tenth passed 5 of 5 times alone | [Tests](verify-tests.md) |
| Requests while typing | The validator sends 0, in all five languages. The site's own Google and Cloudflare reports go out as on `main`; none held pasted text | [Security](verify-privacy-security.md) |
| Content policy | The same file as on `main`. Not run again on the repaired build; in the first round our code broke no rule | [Security](verify-privacy-security.md) |
| Hostile input | 500 runs: nothing from the pasted file ran. The 8 KB file that froze the page for over 30 s now takes 0.18 s (`main` 0.14 s). A few other files still freeze it, as on `main`: decision 1 | [Security](verify-privacy-security.md) |
| Accessibility | 0 new problems in the automatic check of 60 page states. Keyboard and focus pass. One new low fault (N1) | [Accessibility](verify-accessibility-speed.md) |
| Page weight, compressed | English 382,225 → 390,986 bytes. All five languages: 8.8 to 9.1 KB more, or 2.3 to 2.4% | [Speed](verify-accessibility-speed.md) |
| Speed | "Run now" to result: 31 → 39 ms with seven mistakes. The engine takes 13 to 23% longer on a file of 2,120 lines. Loading, measured on an earlier build: no measurable slowdown | [Speed](verify-accessibility-speed.md) |
| Search | 708 pages and 613 sitemap addresses, before and after. None lost; the 15 differences in structured data are all planned | [Search](search-surface.md), [second check](search-surface-second-check.md) |

The security and accessibility reports used the build just before the final one. The two are the same, except for the order of the entries in one file of the site search.

**Still open, all low and new:** F2 (rest), F9, F10, F11 and N1. They need a hostile or extremely faulty file, and decision 30 in the [brief](../plans/gha-validator-2026-12/brief.md) leaves them for later.

## What fails on `main` too

- **Unit tests:** the cheatsheets file and the sitemap filter. A third known one, a cron test that sometimes takes too long, passed this time.
- **Nine older browser tests** for other tools: six look for a sentence that those tools word differently, three concern the jq page. They always fail, so a real failure is easy to miss.
- **The audit gate:** 9 advisories about packages that the site is built with. None can affect a visitor. The critical one (`vite`) could affect a developer whose development server can be reached from a network.

## Your two decisions

**Both answered on 2026-12-27** (decision 31 in the [brief](../plans/gha-validator-2026-12/brief.md)). 1: no repair now; it is written down in [gha-validator-follow-up](../plans/gha-validator-follow-up/README.md). 2: a separate package update on the branch `chore/security-updates-2026-12`, with a temporary exception for `domutils`. The questions stay below as they were asked.

1. **Should the files that still freeze the page be repaired now?** This is decision 29 in the [brief](../plans/gha-validator-2026-12/brief.md).
   - **The problem:** somebody can build a small file on purpose that hangs the reader's own tab. `main` has the same fault, and no data leaves.
   - **Yes** means that findings of today are shown differently in such files. That touches the security findings, which the goal wants unchanged, so only you can allow it.
   - **Without your yes,** it stays as it is on `main`.
2. **How should the audit gate be cleared?** It runs before the build, so it blocks the release of this change.
   - **An update within the same major versions** removes everything high or critical except two advisories about `domutils`. It also moves about 100 other packages, so it needs its own test.
   - **The last two** need an entry in the list of allowed exceptions, or an override that is not officially supported.

## What nobody checked

- The live site.
- Firefox and Safari.
- Real phones.
- Real screen readers.
