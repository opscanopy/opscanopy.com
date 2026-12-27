# Package update for the security advisories, December 2026

By Sofia Lindqvist (DevOps), 2026-12-27. Branch `chore/security-updates-2026-12`, made from `main` 9925d96, uncommitted.
This update has nothing to do with the GitHub Actions validator change and can be committed on its own.

## Result: PASS

- **The audit gate passes again.** `node scripts/audit-gate.mjs` ended with exit 1 and 9 blocking advisories. It now ends with exit 0: 7 are repaired, and 2 in `domutils` are listed as exceptions until 2027-02-10.
- **The site stays the same for visitors and search engines.** The search guard finds no difference on 708 pages. The bytes do differ; see "What differs in the built pages".
- **Type check, unit tests, build and browser tests** show only the failures already known on `main`.

## Moved packages

The lockfile changes in 31 places: 27 packages move and 4 optional entries are new. Astro (7.3.6), TypeScript (6.0.3), `jq-wasm`, `gpt-tokenizer` and `@fontsource/ibm-plex-mono` do not move.

| Package | Old | New | Why |
|---|---|---|---|
| `vite` | 8.3.3 | 8.3.7 | Repairs GHSA-p4f5-76q4-ffq7 (critical) |
| `undici`, only the copy under `unifont` | 8.11.2 | 8.12.2 | Repairs GHSA-xjj6-f33q-929c, GHSA-4w7w-5xrc-9h26, GHSA-2m5v-pch6-74hx, GHSA-qrxm-fqhp-jwvm |
| `zod` | 4.6.5 | 4.6.6 | Repairs GHSA-mrhx-c7xc-m3w5 |
| `parse5` | 7.3.0 | 8.1.1 | Repairs GHSA-wp8c-jm64-5g84. **A new major version**, because no repaired 7.x exists |
| `hast-util-raw` | 9.1.0 | 9.2.2 | Accepts `parse5` 8 |
| `hast-util-from-html` | 2.0.3 | 2.1.0 | Accepts `parse5` 8 |
| `entities` | 6.0.1 | 9.0.0 | `parse5` 8.1.1 needs `^9.0.0` |
| `rolldown` and its 15 platform packages | 1.2.12 | 1.2.19 | `vite` 8.3.7 needs `~1.2.18` |
| `@oxc-project/types` | 0.152.0 | 0.156.0 | Pinned by `rolldown` |
| `postcss` | 8.5.29 | 8.5.35 | `vite` 8.3.7 needs `^8.5.32` |
| `source-map-js` | 1.2.2 | 1.3.0 | `postcss` 8.5.35 needs `^1.3.0` |
| `@napi-rs/wasm-runtime`, optional | 1.2.5 | 1.2.6 | Pinned by the entry below |
| `@rolldown/binding-wasm32-wasi` 1.2.19 and three `@emnapi/*` packages below it, optional | – | new | npm 10 lists them for `rolldown` 1.2.19. They were not installed for Windows or Linux x64 |

I first pinned the exact repaired versions, so that npm moved as little as possible, and then widened them to floors. The floors are in `overrides` in `package.json`, next to the one for `http-cache-semantics`, because none of these packages is a direct dependency. The `undici` floor applies under `unifont` only: `miniflare` (part of `wrangler`, development only) pins its own 7.29.1.

## The exception: `domutils` 3.2.2

| | |
|---|---|
| Advisories | GHSA-42h4-gpjh-8xhf and GHSA-67qx-9g9r-35qr, both high |
| Why no update | `astro` → `svgo` 4.1.0 (the newest) → `css-select` ^6 → `domutils` ^3.2.2. The last 3.x is 3.2.2; the repair starts at 4.1.0 |
| Why no visitor is affected | The site is static files, and no built script holds this code. It runs only on the build computer, inside `svgo`, and `astro.config.mjs` does not switch SVG optimisation on |
| Expiry | 2027-02-10, 45 days after today. **From 11 February (UTC) the gate is red again** and blocks deploys until somebody checks it |
| Remove both entries when | `svgo` accepts `css-select` 7, or `css-select` 6 accepts `domutils` 4.1.0. `css-select` 7.0.0 already takes `domutils` 4, so the wait is for `svgo` |

When the advisories disappear from the audit, the gate also fails and asks for the entries to be removed.

## Checks

All with Node 22.24.0 and npm 10.9.11 on Windows, unless a line says otherwise. The deploy uses Node 22 on Linux.

| Check | Result |
|---|---|
| Gate on the untouched branch (Node 24.16.0) | Exit 1, 9 blocking, the same nine as in the security report |
| `npm ci` with npm 10, new lockfile | Exit 0 |
| `npm ci` for Linux x64, in a copy, without install scripts | Exit 0; the Linux files of `rolldown` were installed |
| `node scripts/audit-gate.mjs` | Exit 0: 0 blocking, 2 allowed |
| The same with `--self-test` | Exit 0, 9 of 9 cases |
| `npm run check` | Exit 0: 988 files, 0 errors, 0 warnings, 523 hints |
| Unit tests, part 1 of 2 | 2,795 tests: 2,794 pass, 1 fails (known: sitemap filter); one more file cannot load (known: cheatsheets, "docker.md: no frontmatter") |
| Unit tests, part 2 of 2 | 7,764 tests: 7,763 pass, 1 skipped. The cron test that sometimes times out passed |
| Search guard with an empty rule list, cold build, all post-build checks | Exit 0: 0 to explain, 0 allowed, 0 informational, 0 new dates, 708 → 708 pages |
| Browser tests, once, Chromium 1255, two workers | 149 tests: 140 pass, 9 fail. These are the nine that also fail on `main` |
| Script policy in `_headers` | Covers all 3,539 inline scripts of the build |

Part 1 of the unit tests ran twice. Before the build, 3 tests skipped themselves; with `dist/` present none did. The numbers are from the second run.

### Size of the build

| | `main` | New | Difference |
|---|---|---|---|
| Scripts, 214 files | 5,088,457 bytes | 5,085,469 | −2,988 |
| Scripts, gzip | 2,155,789 bytes | 2,155,158 | −631 |
| Styles, 49 files | 481,214 bytes | 481,214 | 0, byte for byte the same |

These totals leave out the site search files.

## What differs in the built pages

Compared file by file with the kept build of `main`; 2,005 files in both.

| Difference | Where | Effect |
|---|---|---|
| Inline scripts are shortened differently | All 708 pages; three different scripts (menu, language switcher, quiz) | None: I read the three pairs, and the logic is the same |
| 120 script files have new names and slightly different code | `_astro/` | They come from the new `rolldown`. No new host name in any script |
| Vite's preload helper is 232 bytes larger | `_astro/preload-helper` | If two parts of a page need the same style file at once, the second now waits until it has loaded |
| **Line breaks around table tags** | 72 pages: 54 blog, 15 guides, 3 cheat sheets, translations included | Not visible. The old version moved the line breaks inside a table to a place before it; the new one leaves them. With them taken out, all 72 pages are identical. The same small table through the old and the new `hast-util-raw` shows the same effect |
| Search index of these 72 pages | `pagefind/` | Slightly better: table headings used to run together ("BlockBereichAdressen") and are now separate words |
| Script policy, `sw.js`, search index names | `_headers`, `sw.js`, `pagefind/` | Follow from the lines above |

Outside inline scripts, script file names and the table line breaks, all 708 pages are identical.

## Together with the validator change

- **Both branches change `CLAUDE.md`, in different places.** The validator's part applies cleanly on top of this branch. No other file is changed by both.
- **Commit and merge this branch first.** Until it is on `main`, the gate stops every deploy.
- **After the merge, run `npx -y npm@10 ci` in the main folder.** Its `node_modules` still holds the old versions.
- **Weights:** with this update and `main`'s validator, the validator's script gets 21 bytes smaller (gzip, 4,187 → 4,166) and its engine 5 bytes. The limits left little room, so this helps slightly. Measure again with both changes together.
- **Build a new record of `main` for the search guard** after the merge: `npm run seo:baseline -- main`.

## How to undo it

- **Before a commit:** `git worktree remove --force D:/my-projects/opscanopy-packages`, then `git branch -D chore/security-updates-2026-12`. This deletes the update.
- **After a commit:** `git revert <commit>`, then `npx -y npm@10 ci`. The old lockfile installs; I ran that before the update. The gate is then red again, so a revert alone cannot be deployed through the workflow.
- **Live site:** if a deploy with these packages goes wrong, first go back to the previous version in Cloudflare, then revert. I did not test this.

## Not checked

- **Build and tests on Linux.** I only proved that the lockfile installs for Linux x64. The first run of the workflow is the real test.
- The container image (`node:22-alpine`) and the development server.
- Firefox, Safari, phones and the live site.
- The advisories below high, which the gate allows: moderate or low ones remain in `astro`, `css-what`, `domutils` and `semver`.
- This update together with the validator change; that is the next round.

## Changed files

`package.json`, `package-lock.json`, `scripts/audit-allowlist.json`, `CLAUDE.md` (the note on the allowlist) and this report.

The build is kept in `%TEMP%\opscanopy-seo\candidate-packages\dist`, with the report of the search guard next to it.
