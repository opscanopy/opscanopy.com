# Build proof: search, menus and shared texts

Mia Torres (Frontend), 2027-01-01. Branch `growth/2027-01`, nothing committed. Spec: [sections 4.1, 4.2 and 5](../../plans/growth-2027-01/spec.md).

Browser checks ran in headless Chrome against the dev server with fresh profiles. Google's and Cloudflare's measuring hosts were blocked. "Four views" means 360 and 1280 pixels, each in light and dark.

## Result

| Point | Before | Now | Proof |
|---|---|---|---|
| K1 | Shift+Tab hid 1 to 7 focused controls per page under the header | 0 hidden in all 24 runs | [K1](#k1-focus-under-the-header) |
| `.check-row` | No such class | Line is 44 px high with touch, unchanged with a mouse | [check-row](#check-row) |
| P3 | No match was a dead end in three places | All three offer the search of the whole site, and Enter opens it | [P3](#p3-search-the-whole-site) |
| P1 step 1 | `password` found 1 tool, `csr` 34, `tls` 38 | 0 each | [P1](#p1-step-1-no-nonsense-matches) |
| P12 | "or press ⌘K to search", no link | "or search the whole site", linked to `/search/` | [P12](#p12-404-page) |
| R1 | Layout shift 0.187 to 0.348 | 0.004 to 0.024 (target 0.1) | [R1](#r1-footer-jump-on-search) |
| P9 | No way to report a wrong result | One line with two fixed addresses | [P9](#p9-wrong-result-tell-us) |
| P11, P25 | Names without links; "every tool page lists…" | Links; "many tool pages list…" | [P11, P25](#p11-and-p25-security-and-terms) |

Unit tests: `npx vitest run src/lib/palette src/i18n src/lib/contrast.test.ts src/lib/type-scale.test.ts src/lib/rail.test.ts src/lib/ga-redact.test.ts` gives 8 files and 383 of 383 passed. `git diff --check` on my files is clean.

Type check: one run of `astro check` over 1,029 files gave 2 errors, both in my new test file. They are repaired; `tsc` on my two test files and the two text files then gives 0. I did not repeat `astro check`; that belongs to the end of the wave.

## K1: focus under the header

`src/styles/global.css`: `:focus-visible { scroll-margin-top: 72px }`. I focused the last FAQ question and pressed Shift+Tab up to the header, at most 70 times. "Before" is the same page with the rule switched off. Light and dark gave the same numbers.

| Window | Page | Hidden before | Hidden now |
|---|---|---|---|
| 360 × 740 | subnet / chmod / URL | 3 / 5 / 1 | 0 / 0 / 0 |
| 375 × 740 | subnet / chmod / URL | 4 / 5 / 1 | 0 / 0 / 0 |
| 1280 × 500 | subnet / chmod / URL | 3 / 7 / 3 | 0 / 0 / 0 |
| 1280 × 800 | subnet / chmod / URL | 2 / 1 / 6 | 0 / 0 / 0 |

On the URL tool the header still covers the top edge of one or two stops. On a phone these are a table taller than the window and the input field. WCAG 2.4.11 (AA) allows a partly covered control.

## check-row

Class for the `<label>` around a check box and its text. A plain label measured 20 px and 44 px with the class at 360 pixels (touch). At 1280 pixels with a mouse it stayed 20 px and `inline`. The three labels in the chmod tool, which already use it, measure 44 px.

## P3: search the whole site

- `/tools/`: a link under "No tools match". Ctrl+K: the last line of the list, shown as soon as something is typed. Tools menu: a link under its "no match" sentence.
- With Enter the search opens with the typed words filled in. In Ctrl+K the first tool stays selected, and Arrow Up goes to the new line.
- Small repair on the way: the selected line in Ctrl+K is now always announced to screen readers.
- Browser run, English and German, six views: 117 checks passed, 3 failed. All three failures are one old fault, listed under [Open](#open).
- Typed HTML stays text. Nothing is sent while typing. The words go only to our own `/search/?q=`, after Enter.
- New `src/lib/palette/site-search.test.ts`: odd characters arrive unchanged, in all five languages.

## P1 step 1: no nonsense matches

`src/lib/palette/match.ts`: letters in order with gaps between them now count only in a tool's name, and only from four typed letters. On the old code 8 of the 21 tests in `match.test.ts` failed; now all 21 pass.

| Typed | Tools before | Tools now |
|---|---|---|
| `password`, `csr`, `tls` | 1, 34, 38 | 0, 0, 0 |
| `podman`, `helm`, `dotenv` | 8, 10, 7 | 0, 0, 0 |
| `ghact` | 6 | 2, both for GitHub Actions |
| `jwt`, `subnet`, `crontab` | 3, 7, 7 | 1, 3, 2, same first tool |

**One old test changed.** The test of the order of matches used `cal`, which now has too few letters for loose matching. It uses `calc` instead, and the rule it checks is the same.

**Side effect.** `gha` (18 before) and `decode certificate` (1 before) now find no tool. They need the everyday words of step 2. Until then the last line offers the search of the whole site.

## P12: 404 page

Four views on a wrong address: Tab reaches the link with a visible ring, Enter opens `/search/`, no ⌘K, no sideways scrolling, no axe fault.

## R1: footer jump on /search/

With `?q=` in the address the result area now keeps the height of the window from the start, so the footer waits below. Typing removes that height. Each number was the same in two runs.

| Address | Window | Before | Now |
|---|---|---|---|
| `?q=subnet` | 360 × 740 | 0.260 | 0.024 |
| | 1280 × 720 | 0.187 | 0.005 |
| | 1280 × 900 | 0.343 | 0.004 |
| `?q=dockerfile` | 360 × 740 | 0.260 | 0.024 |
| | 1280 × 720 | 0.189 | 0.005 |
| | 1280 × 900 | 0.348 | 0.004 |

"Before" is the same dev server with the new height switched off; the old build gave practically the same. `?q=zzzzqqq` (no result) went from at most 0.055 to 0.000. The search index came from the existing `dist/`.

## P9: Wrong result? Tell us

Last line of `ToolCrossLinks.astro`. GitHub opens the bug form in a new tab, without a referrer. The other link is `mailto:hello@opscanopy.com`.

I typed a marker word into the regex, slugify, Dockerfile and chmod tools and put it in the address after `#`. Seven views, two German pages among them. Both addresses stayed exactly the fixed text, and the marker was in no request. Keyboard, separate tap areas, width and axe passed.

The line also shows on the variant pages (chmod, cron, subnet, VRAM), because they use the same component.

## P11 and P25: security and terms

Security links to the privacy policy, `SECURITY.md` on GitHub and `/.well-known/security.txt`; terms link to the contact page. Four views each: keyboard, 44 px with touch, width and axe passed. `security.txt` answers, and `SECURITY.md` exists on `origin/main`. The "last updated" dates are unchanged.

## New English texts for Julien Moreau

`src/i18n/ui/en.ts`. A language without the key shows English; tested in all five.

| Key | English |
|---|---|
| `search.wholeSite` | Search the whole site for “{query}” |
| `crosslinks.report` | Wrong result? Tell us {github} or {email}. |
| `crosslinks.reportGithub` | on GitHub |
| `crosslinks.reportEmail` | by email |

Keep `{query}`, `{github}` and `{email}`; their order is free.

`src/i18n/pages/en.ts`. Here the fallback works only for a whole page, not for one field. **The translated security and terms pages show no links until each language file has its own `links`.**

| Place | English | Address |
|---|---|---|
| `security.links` | Privacy Policy | `/privacy/`, in a translation `/de/privacy/` and so on |
| | SECURITY.md on GitHub | same in every language, `external: true` |
| | security.txt | `/.well-known/security.txt`, same in every language |
| `terms.links` | Contact | `/contact/`, in a translation `/de/contact/` and so on |
| `security`, changed sentence | …many tool pages list what they deliberately do not look at. | |

## Weight

Estimated +546 bytes gzip per tool page for P3 and P9: 329 script, 217 HTML. The limit of 1,024 is shared with phone S2. This is an estimate without a build; the build has to confirm it.

## Sentences that are no longer true

None found for these points.

## Open

1. Translations, see above.
2. `.check-row` still has to go on the labels in the Env, UUID, slugify, JWT (2) and Base64 tools.
3. Solved in wave 2: the button that clears the Tools menu search was a 14 px icon.
4. P1 step 2: everyday words for `gha`, `decode certificate` and others. `guid` still gives the GitHub Actions validator.
5. The guard for search appearance (`seo:diff`) will see one more line on every tool page and the new links. Its list of allowed changes needs entries for P9, P11, P12 and P25.
6. Not checked: a built site, Firefox, Safari, real phones, a screen reader.

# Wave 2: renewal check, client messages, clear button

Files: `src/components/CertificateDecoderPlayground.astro` and `src/components/MegaMenu.astro`. `src/i18n/ui/en.ts` and `src/styles/global.css` needed no change in this wave.

## Result of wave 2

Chrome 1255 against the dev server on port 4321, fresh profile for each run, measuring scripts blocked. "Four views" are 1280 and 360 px, light and dark. Everything in the first six rows was done by keyboard only.

| Part | What was tried | Passed |
|---|---|---|
| Renewal, typed cases | R1–R21, R23–R25, all A and B cases, in four views | 440 of 440 |
| Renewal, errors | 21 wrong inputs, calm while typing, job read from the line, in four views | 220 of 220 |
| Renewal, pasted certificates | C1–C11, S3, R22, R26, in four views | 144 of 144 |
| Client messages | H1–H12, odd wildcard, empty and non-ASCII names, in four views | 248 of 248 |
| Keyboard order, axe, width | four views and 320 px | 53 of 53, see note |
| Copy buttons and links | good link, broken links, address stays as it is | 60 of 60 |
| Privacy | every button pressed, marker in the cron command and the host name, 1280 and 360 px | 24 of 24 |
| Loading | nothing new before first use | 6 of 6 |
| Decoder as before | 17 situations against the old `dist/`: summary, HTML, report, field state | 70 of 70 |
| Clear button | mouse light and dark, touch | 9 of 9 |
| Translated pages | de, es, fr, pt-br at 360 px, dark: one cron line, one wrong host name | both answer, no sideways scrolling, no script error |

Unit tests of these parts: 607 passed in 16 files (`cert-chain`, `playground-kit`, `type-scale`, `contrast`, `rail`).

**Note on the keyboard row.** The script also reported the calendar button inside the date field five times as "no focus ring". It looks only at the field. Chrome draws its own ring on the button; seen on a screenshot in the light theme.

**The script fails on the old page.** Against the old `dist/`: renewal and link stop at once because the panel is missing, hosts 10 of 16 fail, loading 2 of 5 fail. The clear button failed 3 of 9 on the page before the change.

**Not typed:** S1 (160 hours), because the field takes whole days; the unit test covers it. S2 was checked through C5, the same certificate pasted.

## Rank 14: renewal check

A second card under the decoder, `#renewal-check`. Example R1 is rendered by the server. A line under the decoder's input leads to it without changing the address.

- **First use loads the code:** focus inside the card, or opening a `#renew=` link.
- **The link** holds the day, the lifetime and the rule. In the privacy run no link held the marker, the issuer, a name or the time of issue.
- **The address is never written.** After a link is opened and the form changed, the old link stays in the address bar, as the spec asks.
- **Nothing of the panel is stored.**
- **If the code does not load,** the card says so and hides its copy buttons. The decoder goes on working.
- **Phone:** the day and the lifetime stand below each other under 480 px. Side by side, the year touched the calendar button.
- **Without a pasted certificate,** `From the certificate above` is switched off and says `Paste a certificate above first.` So a visitor cannot reach the "No certificate found" text of C10 with the chip.

## Rank 17: what each client prints

The block stands under the result of the host name check, with a copy button for each message, and is part of `Copy report`. It loads only when the name is not covered by a subjectAltName. If the file does not load, the block is missing and the rest stays.

## Clear button in the Tools menu

| | Before | Now |
|---|---|---|
| Mouse | 14 × 14 px | 24 × 24 px |
| Touch | 14 × 14 px | 44 × 44 px |

The icon stands where it stood, 12 px from the edge.

## Sizes of wave 2

Gzip, measured with esbuild **without a build**. The build has to confirm them.

| | Bytes | Limit |
|---|---|---|
| Renewal check, with the cron code it shares with the cron tool | 9,952 | 10,240 |
| of it without the shared cron code | 5,979 | |
| Client messages | 1,728 | 3,072 |
| the same with `chain.ts`, which the decoder loads anyway | 3,403 | |
| Page script of the decoder | 19,838 → 22,425 (+2,587) | |
| Styles of the decoder, about | 1,670 → 2,399 (+730) | |
| HTML of the page, about | 35,265 → 37,860 (+2,600) | |

**To check in the build:** `chain.ts` must not be copied into the client messages file. Then it would be over its limit.

## New English texts of wave 2

The texts inside a tool are English in every language by the rule in CLAUDE.md. So **nothing has to be translated**, unless Julien Moreau and Daniel Brooks decide otherwise. No key was added to `en.ts`.

In the component:

- Will your renewal rule replace it in time? Check the rule below.
- The certificate is never put into a link. (was: No share links on this tool …)
- Renewal check: will your rule replace the certificate in time?
- Enter when the certificate was issued and how it is renewed. You see whether that is in time at 90, 64 and 45 days.
- Start of the certificate / From a date / From the certificate above / Paste a certificate above first.
- Issued on / Lifetime in days
- Renewal rule / Cron line / Days before the end / Days after issue
- Time zone / UTC / Browser ({zone})
- What the job does, with its three options
- Not checked: {field}
- The renewal check failed to load. Reload the page to try again.
- What each client prints / Accepts this certificate.

From the engine, in `renewal.ts`, `renewal-render.ts`, `renewal-examples.ts` and `client-messages.ts`: the tiles, notes, errors, example names, `The link holds the dates and the rule, never the certificate.`, `This assumes that your client looks at least once a day.` and the lines above and below the client messages.

## Sentences that are no longer true after wave 2

Node.js and Java accept a certificate that has only a common name, and the new block says so. These sentences say otherwise. Listed, not changed:

1. `src/data/tool-faqs/en.ts:431`: "every current client requires the hostname to appear in the subjectAltName extension instead". The same answer stands in `de.ts`, `es.ts`, `fr.ts` and `pt-br.ts`, line 425. "Every current browser" would be right.
2. `CertificateDecoderPlayground.astro`, row for a certificate without subjectAltName: "Browsers ignore commonName, so this certificate matches no hostname at all." The first half is right, the second is not for Node.js and Java. I left it because the decoder had to stay as it was.
3. The same file, hint under the host name: "commonName is only consulted when the certificate has no SAN at all." curl 8.24, Go and Chrome never consult it. Node.js and Java also consult it when there are only IP entries (H9).

## Open after wave 2

1. Sentences 2 and 3 above were corrected in wave 3. Sentence 1 belongs to the content stage.
2. The sizes need the build.
3. The page text and FAQ do not mention the renewal check yet, in any language.
4. Not checked: a built site, Firefox, Safari, real phones, a screen reader.

# Wave 3: type errors and small open points

Chrome 1255 against the restarted dev server on port 4321, fresh profile for each page, measuring scripts blocked. Each tool was used by keyboard at 1280 px (light) and 360 px (dark).

| # | Point | Before | Now | Proof |
|---|---|---|---|---|
| 1 | Certificate decoder, type errors | 2 | guard repeated inside `run()`, no `!` left in it | type check, below |
| 2 | Certificate decoder, two sentences | wrong for Node.js and Java | agree with the client messages | certificate H7: 2 clients accept, the old sentence is gone |
| 3 | JSON/YAML: old link after a change | stayed in the address in 10 of 10 tries | goes | browser script, 74 of 74 |
| 4 | Docker tool: snapshot with a secret | stored, password included | nothing stored, and the reason is shown | browser script, see below |
| 5 | Subnet calculator, hint | wrong for a mask | names the mask | `255.255.255.0` gives /24, `10.1.2.3` /32, `2001:db8::1` /128 |
| 6 | Cron tester, repeated hour | two equal rows `01:00 AM` | `01:00 AM EDT` and `01:00 AM EST` | 9 new unit tests, failed first; browser |
| 7 | Cron tester, sentence on clock changes | "runs on its first occurrence" | Tunde Bakare's sentence | browser |
| 8 | Test "jumping never skips a run" | limit 5 s | its own limit of 30 s | passes |

The browser script for the Docker tool and the cron tester together: 16 failures before, 43 of 43 now. Subnet calculator and certificate decoder: 20 of 20. No script error, no sideways scrolling.

**The dev server** was restarted at the start; after that the jq tool answers with jq 1.8.2 and no script error. Around midnight it had stopped without an error message, probably because memory was short. It was started again and answers.

## Notes on single points

- **2, new texts.** Row: "No subjectAltName. Browsers, Go and curl 8.24 ignore commonName, so for them this certificate matches no hostname. Node.js and Java still compare the hostname with commonName." Hint: "Browsers, Go and curl 8.24 never read commonName; Node.js and Java do when the SANs hold no DNS name." Apart from that row, the decoder gives the same as before: 9 of 70 comparisons differ, by exactly the 81 characters of the longer sentence for each row.
- **3.** The old part also goes after an example, another direction, another indent, sorted keys or an emptied editor. Opening the link, or Ctrl+Enter without a change, keeps it. Other anchors such as `#playground` stay. No entry is added to the browser history.
- **4.** The button is off and the line "Text with a secret is not saved." stands below it, as in the Base64 tool. The check is the one behind the note beside "Copy link", but it acts at once, also while the command is still incomplete. Older snapshots stay.
- **5, new text:** "A bare address means one host (/32 or /128); a mask alone, like 255.255.255.0, shows its prefix."
- **6.** The name also stands on a job that runs only once, such as `30 1 * * *`, because the clock shows 01:30 twice and the name says which one. Zones without an English short name show the offset: `GMT+2` and `GMT+1` for Berlin. The server-rendered HTML holds no run, as before.
- **6, size.** The renewal check shares the cron code and grew to 10,048 bytes gzip, estimated without a build. The limit is 10,240.

## Type check

`npm run check`, run once for the whole project on 2027-01-02 at 00:04, after Rohan Deshmukh and Lena Park had said that their files are finished. Exit code 0.

```
Result (1061 files):
- 0 errors
- 0 warnings
- 522 hints
```

## Sentences that are no longer true after wave 3

1. `src/lib/cert-chain/chain.ts:624`, reason for a name that does not match: "a certificate without a SAN cannot match any hostname at all". Node.js and Java can. The file belongs to Soo-ah Han.
2. `src/data/tool-faqs/en.ts:431` and the same answer in the four other languages: "every current client requires the hostname to appear in the subjectAltName extension". Known since wave 2.
3. `src/data/tool-faqs/en.ts:53` with its translations, and `src/content/blog/en/github-actions-cron-timezone-utc.md:33`: the repeated hour. New texts are in `build-tunde.md`.

## Open after wave 3

1. **A slow test that was not in the task:** `src/lib/cron-tester/verify.test.ts`, "resolves a never-firing expression to "never"", has a limit of 5 seconds and needed 6.4 and 11.7 seconds on the busy computer. It passes with 30. Nothing it runs was changed in this wave. I left the limit alone.
2. **Old fault, seen in passing:** in the cron tester, "Times shown in …" and the note on clock changes touch the left edge of their box.
3. Not checked: a built site, Firefox, Safari, real phones, a screen reader.

# After the checks: js-yaml 4.4.0 and the example secret

Done on 2027-01-02. Nothing is committed. No build, type check or full test run was made here.

| Point | Before | Now |
|---|---|---|
| 1. js-yaml | 4.3.2, `node scripts/audit-gate.mjs` ends with exit 1 | 4.4.0 in `package.json` (`^4.4.0`), the lockfile and `node_modules`; exit 0 |
| 2. Lockfile | | `npx -y npm@10 ci` (npm 10.9.11) in a copy outside the repository: 492 packages, exit 0; the audit passes there too |
| 3. JWT decoder, own token without a key | "Signature invalid ✗" | "Decoded — signature not verified.", mark "NO KEY", secret field empty |

## 1. js-yaml

The lockfile was written by `npx -y npm@10 install --package-lock-only`. `git diff` shows only js-yaml: the floor in `package.json` and in the lockfile's first block, and in the entry `node_modules/js-yaml` the version, address, checksum and a new `license` line.

In `node_modules` only the folder `js-yaml` and its entry in `.package-lock.json` changed. The package was fetched with `npm pack`; its checksum equals the one in the lockfile. 4.4.0 has the same file names as 4.3.2.

Audit before and after:

```
audit-gate: BLOCKING high GHSA-2xrw-5p2q-h55j in js-yaml — js-yaml: Uncontrolled Resource Consumption
audit-gate: FAIL — 1 blocking, 2 allowlisted, 0 allowlist problem(s)      exit 1

audit-gate: PASS — 0 blocking, 2 allowlisted, 0 allowlist problem(s)      exit 0
```

The two allowed entries are the known ones for `domutils`.

The dev server on port 4321 was restarted with `--force`. jq, the JSON/YAML converter and the Docker tool, at 1280 and 360 px: 22 of 22 checks pass. The editor starts, the plain text copy is gone, there is no script error, and the YAML and Docker tools answer a typed input.

## 2. Tests and size

- All tests of gha-validator, gitlab-ci-validator, json-yaml-converter, docker-run-to-compose, alertmanager-route-tester, prometheus-relabel-tester, alertlint and base64-codec, and also cve-ignore and jwt-decoder: 32 files, 2,038 tests, all pass.
- An earlier run had 4 failures in json-yaml-converter and docker-run-to-compose. They were the new tests for `sudo`, `podman` and the JSON backslash, whose code was being changed at that moment. Both pass now.

| js-yaml alone, minified with esbuild | 4.3.2 | 4.4.0 | Difference |
|---|---|---|---|
| bytes | 43,807 | 44,970 | +1,163 |
| bytes gzip | 14,797 | 15,147 | +350 |

The file in `dist/_astro` from 01:36 still holds 4.3.2 (42,895 bytes, 14,116 gzip). The real size of the new one shows after the next build.

**What 4.4.0 does differently.** Both versions were compared on ten inputs, among them a YAML file of 4.7 MB, aliases and 2,000 merge keys. Two results differ:

- JSON nested more than 100 levels deep no longer becomes YAML. The converter says: "This value could not be written as YAML: nesting exceeded maxDepth (100)." There is no script error. YAML to JSON had this limit before.
- A list of more than 20 entries used as a mapping key is shortened in the key's name.

New is also a limit of 20 million characters for written YAML.

## 3. The example secret goes with the example

The page remembers for which token it filled in the secret. If the token becomes another one, the secret goes at once. As soon as the visitor types in the secret field, the secret is theirs and stays. The rule is `secretStillFits()` in `src/lib/jwt-decoder/engine.ts`.

The same fault was in more places than the task names, and the one rule repairs them all:

| Case | Before | Now |
|---|---|---|
| Own token typed over any example with a key | "Signature invalid", or an error for ES256 | no key |
| Token handed over by the Base64 tool | "Signature invalid" | no key |
| Saved token loaded from a snapshot | "Signature invalid" | no key |
| ES256 token opened from the encoder | "not supported for this algorithm / key" | no key |
| Visitor types a secret, then pastes a token over the example | the secret was deleted | the secret stays, "Signature verified ✓" |

Unchanged: the example starts with "Signature verified ✓"; choosing it again brings its secret back; a line break or `Bearer` around the example token keeps the secret.

- Unit tests: 4 new ones. They failed without the function and pass now.
- Browser, by keyboard, 1280 px light and 360 px dark: 28 failures before, 80 of 80 checks pass now.
- Privacy: a marker secret and the token were in no request, not in the address, localStorage, sessionStorage or cookies. A snapshot holds only the token.
- Page script: 8,201 bytes gzip, 79 more than before (estimated without a build).

## Open

1. Whoever changes one character of the example to see the signature fail now reads "no key". This follows from the task. Typing the secret brings the check back.
2. After typing over the example, Ctrl+Z brings the example token back but not its secret, so "no key" shows; the example button brings both. After pasting over it, Ctrl+Z does not bring the token back. That was so before.
3. `dist/` needs a new build, because it still holds js-yaml 4.3.2.
4. Not checked: Firefox, Safari, real phones, a screen reader.
5. No sentence on the JWT page or in its English questions and answers became untrue.
