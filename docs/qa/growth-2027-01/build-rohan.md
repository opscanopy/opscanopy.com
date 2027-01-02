# Build proof: shared code (Rohan Deshmukh), first wave, 2027-01-01

Branch `growth/2027-01`, base `3dfb4af`, nothing committed. Every figure here is measured [M] unless it says otherwise.

## Package 0

44 new tests in three files. 35 failed before, 20 of them because their module did not exist yet. All 44 pass now. The other 9 are controls that pass before and after.

## Package 5a: address types, `src/lib/ip-core.ts`

Tests in `src/lib/ip-core.test.ts`. Before: **32 failed**, 76 passed. Now: 108 passed.

| Number | Test | Before | Now |
|---|---|---|---|
| SHARED-2 | `3fff::1`, `3fff:fff:ffff::1` | Global unicast (2000::/3) | Documentation (3fff::/20, RFC 9637) |
| SHARED-2 | `2001::1` | Global unicast (2000::/3) | Teredo (2001::/32, RFC 4380) |
| SHARED-2 | `64:ff9b:1::1` | NAT64 well-known prefix | Local-use IPv4/IPv6 translation (64:ff9b:1::/48, RFC 8215) |
| SHARED-2 | `64:ff9b:0:1::1`, `64:ff9b:2::1` | NAT64 well-known prefix | Reserved / special-purpose |
| SHARED-2 | `192.0.0.1` | Public / global unicast | IETF protocol assignments (192.0.0.0/24, RFC 6890) |
| SHARED-2 | `100::1` | Reserved / special-purpose | Discard-only (100::/64, RFC 6666) |
| SHARED-1 | `10.0.0.0/7`, `192.168.0.0/15`, `172.16.0.0/11`, `0.0.0.0/0`, `128.0.0.0/1`, `192.0.0.0/16`, `::/0`, `fc00::/6`, `::/127`, `::/8` | no function for a block | Mixed: more than one address type |
| SHARED-1 | 14 whole blocks, such as `10.0.0.0/8`, `192.168.1.77/24`, `fc00::/7`, `2000::/3` | no function for a block | keep their label |

- **For the subnet calculator and the CIDR checker (wave 2):** `classifyCidr(c: Cidr): string` and the text `MIXED_ADDRESS_TYPES`, both from `src/lib/ip-core.ts`. Until they call it, both tools show the old answer for a wide block.
- Old and new labels were compared on 400,000 random IPv4 addresses and 196,608 IPv6 addresses. Only the rows above differ.

## Package 6: snapshots, `src/lib/tool-state/` and `SnapshotBar.astro`

Tests in `src/lib/tool-state/wire.test.ts`, new, 15 tests. Before: **10 failed**. Now: 15 passed.

| Number | Test | Before | Now |
|---|---|---|---|
| phone S1 | leaves the typed text alone when the first entry is chosen | The first snapshot was loaded over the text | The text stays |
| phone S1 | deletes nothing when the first entry is chosen | The first snapshot was deleted | Nothing happens |
| phone S2 | says "Snapshot saved." and never disables the button | Button disabled, no status line | `aria-disabled` for 1.5 s, status line |
| phone S2 | says "Snapshot deleted." and moves the focus to the save button | No text, focus lost | Both |
| phone S2 | a delete during "Saved" does not lose its own announcement | No text | The text stays its full time |
| phone S2 | leaves a button alone that the tool itself has disabled | Enabled again after 1.5 s | Stays disabled |
| ALL1 | refuses 24,577 bytes; refuses 8,193 three-byte characters | "Saved", nothing stored | "Too large to save (limit 24 KB)" for 3 s |
| ALL1 | says "Not saved" when the browser does not keep it (2 tests) | "Saved", nothing stored | "Not saved" for 3 s |

Five more tests passed before and after: 24,576 bytes are saved, a chosen snapshot loads, a second press is ignored, an empty value says nothing, the oldest snapshot makes room for the new one.

**In the browser** (regex tester, 1280 and 360 pixels wide, keyboard): save, load, first entry, delete, too large, refused by the browser. All six as in the table, at both widths, no script error, no sideways scrolling.

## Allowed search differences

`scripts/seo-allow/growth-2027-01.json`: 10 rules, accepted by `validateAllowlist`. `npm run seo:diff` was **not** run, because it builds the site. The file ends on 2027-02-15.

- The two new descriptions are allowed only word for word.
- Headings `h2`, links, dates and the `llms` files have no rule. The guard reports them without failing.

## Old tests that changed

None. Three test files got new tests and new imports: `ip-core.test.ts`, `last-input.test.ts`, `handoff.test.ts`.

## Checks

- My folders and their users, 23 test files: 539 passed, 0 failed.
- TypeScript on `eval-worker`, `tool-state`, `ip-core` and the scripts of the four testers: 0 errors. The full `npm run check` and the build belong to one person at the end.
- The four testers, all 18 examples by keyboard: same result at 1280 and 360 pixels as with the evaluation on the page, no sideways scrolling.

## Sentences that are no longer true

None found in the English tool pages and FAQ for these repairs. Two sentences can now say more. This is an offer, not a fault:

- `src/data/tool-faqs/en.ts:82` (regex tester, backtracking) is right as it stands. It could name the limit of two seconds.
- No page tells visitors that a snapshot may hold 24 KB at most. The button says it now.

# Wave 2

2027-01-01. Measured [M] unless marked. Nothing is committed.

## Result

| Part | Before the repair | After |
|---|---|---|
| Tests of `gha-validator` and `tool-state` | 59 failed, 1,019 passed, one file could not load (the new `share.ts` did not exist) | All pass, see "Checks" |
| Engine, gzip level 9, bundled with esbuild, YAML library left out | 16,374 bytes | **17,105 bytes** (limit 17,200) |
| `messages/en.ts` · `render.ts` | 1,631 · 1,971 | 1,784 · 2,049 |

## 1. Rank 12: runner names with an end date

New: `RUNNER_ENDS` in `github-names.ts` (12 rows, 22 names), the check in `name-checks.ts`, three texts and the changed `verdict.checked` in `messages/en.ts`, `runner-ends.test.ts`.

| Test | Failing result | Now |
|---|---|---|
| `runner-ends.test.ts`, one test for each of the 22 names | `expected [] to deeply equal [ …(1) ]` | Pass |
| The same file: capitals, list, labels, matrix, include, alias, once per job | The same | Pass |
| The same file: 12 cases in which nothing may appear | Passed before, as they should | Pass |
| The same file: table complete, replacements exist, an ended name has left `HOSTED_RUNNERS` | `RUNNER_ENDS` is undefined | Pass |
| `cases.test.ts`: `r01`, `r02`, `r12` | `expected [] to deeply equal [ …(4) ]`, `(2)`, `(6)` | Pass |
| `messages.test.ts`: four languages have every text of English | 44 keys there, 41 in English | Pass. Julien Moreau's texts were there first, and no key or text changed |

- **No clock:** a test reads every file of the engine and finds no `new Date`, `Date.now` or `performance.now`.
- **Real workflows:** 108 files, old engine against new. 8 new findings in 4 files, each read by eye and right. No old finding is lost or changed. (The prototype's note in the spec said 5 files; that was a wrong count.)
- **Two rules I added:** a matrix that aliases put into several jobs is reported once, like the other checks do it; and at most 1,000 values of a matrix list are read, because GitHub runs at most 256 jobs from one.

## 2. Backticks on the validator page

`render.ts`: titles and details go through the same function as the fix. It escapes first, then draws code.

| | Before | After |
|---|---|---|
| Example 1, signs `` ` `` in the result | 18 | **0** |
| Example 3 | 12 | **0** |
| A trigger named `` `<img src=x onerror=…>` `` | 26 | 2: the visitor's own, shown as typed |
| Images or scripts from that text | 0 | 0 |

- **Tests:** `draws backticks as code in the title and the detail`, `escapes first: markup between backticks stays text`, and examples 1 and 3, all red before.
- **What a finding quotes from the file** (“…”, „…“, «…») stays as typed. An older test asked for this: without it, two backticks of the visitor became a code mark and disappeared.
- Seen at 360 pixels (German page, light) and 1280 pixels (English page, dark), no sideways scrolling.

## 3. Address bar

New: `share.ts` with `share.test.ts`. The playground itself writes no address any more; a test checks its source for that.

Browser: Chromium, dev server, fresh profile, analytics blocked. Same result at 1280 and 360 pixels, no script error.

| Step | Address before the repair | After |
|---|---|---|
| Open, type | Empty | Empty |
| Choose an example | **The whole workflow** | Empty |
| Run, Ctrl+Enter, Enter | **The whole workflow** | Empty |
| Copy link | Link on the clipboard, workflow also in the address | Link on the clipboard, address empty |
| Open the copied link | Same text | Same text, umlaut included |
| Opened from a link, Run without a change | Link stays | Link stays |
| Opened from a link, then type, example or snapshot | **Old or new workflow stays in the address** | Part after `#` gone, `?from=test` kept |

## 4. `looksSecret()`: a password without a user name

`last-input.ts`: the user name in front of `:password@` may be empty.

- **Failed before, pass now:** 5 values, such as `redis://:hunter2@cache.internal:6379/0`, in an environment line, in YAML, in a `docker run` line and in JSON.
- **Must not match, and do not:** 12 neighbours, such as `redis://host:6379/0`, `redis://:6379`, `redis://:6379/users/@me`, `redis://:@host`, `redis://default@host`, `http://[::1]:8080/a@b`, `git@github.com:org/repo.git`.

## 5. Allowed search differences

`scripts/seo-allow/growth-2027-01.json`: 34 rules, accepted by `validateAllowlist`. `seo:diff` was **not** run.

I changed a copy of the stored baseline by hand in the way the decisions plan it, and compared. Every planned difference is allowed. Five neighbours still fail, as they should: another tag page that loses `noindex`, a wrong number of posts, how-to data of another tool, a new hidden line on a category page, a new title of a tag page.

Found on the way, not in the decisions, but a direct result of them:

- **Seven tag pages** name their number of posts in the description: `tls` and `certificates` 4, `yaml` 3, `developer-experience` 5, `debugging` 7, `devops` 8, `security` 10. Each number is fixed in the rule. If a post gets another tag, the comparison fails.
- **The pages for one value** (`/chmod-calculator/755/`, `/subnet-calculator/16/` and others) carry the snapshot bar too. Wave 1's rule missed them.
- **The three tag pages** also enter the site search and get the site's own structured data.

## 6. `spec.md`

Corrected: 2.5, 2.7, 3, 4.1, 4.3, 4.7, 5.1, 5.2, 6.1, 6.2, 8 and 9. A script found no file with two owners, no changed file without an owner and no broken file link.

## Old tests that changed

| Test | Change | Reason |
|---|---|---|
| `fixtures/cases-steps/expected.json`: `r01`, `r02`, `r12` | 4, 2 and 6 findings instead of none | They use names with an end date (spec, section 3) |
| `baseline.test.ts` and `render.test.ts`, lists of new ids | `runner-label-retired` added | A new check |
| `messages.test.ts` | One comment | `render.ts` now draws code in every text. The rule of the test stays |

No other old test changed.

## Sentences that are no longer true

I changed none of them.

| Place | Sentence | Now |
|---|---|---|
| `src/data/tool-faqs/en.ts:40` · `:34` in de, es, fr, pt-br | "But “Copy link”, and the page address after a run, contain the whole workflow" | **False.** Only "Copy link" does. Suggestion: `But “Copy link” puts the whole workflow into the link: anyone with that link can read it.` |

True, but they leave the new check out:

- `src/data/tool-faqs/en.ts:39` · `:33` in the others: "misspelled GitHub runner names". Text F2 of the spec already has the new words.
- `src/pages/github-actions-validator.astro:54` and `:80`, `:53` and `:79` in the four translations: the same words in the feature list and in the steps. Both are structured data. Whoever changes them needs a rule in the allowlist: tell Rohan Deshmukh.

## Checks

- `npx vitest run src/lib/gha-validator src/lib/tool-state src/lib/playground-kit.test.ts src/lib/seo-surface-diff.test.ts`: **1,212 passed, 0 failed**, 15 files.
- TypeScript on the script of the playground and the changed files of the validator, `tool-state` included: 0 errors. A deliberate mistake beside them was reported, so the check works.
- `git diff --check` on my files: clean.
- Not run, as agreed: the full tests, `npm run check`, the build, `seo:diff`. The sizes come from single bundles; the build has to confirm them.

# Wave 3

Entered by Daniel Brooks on 2 January 2027, because the connection broke before Rohan Deshmukh could write it. Measured by Daniel Brooks on the finished state.

- **Package 0:** 9 new tests. They failed before and pass now.
- **Engine size in the real build:** 15,881 bytes gzip, limit 17,200.
- **Regex tester:** the functions for the share link stand in `src/lib/regex-tester/share.ts`, with tests in `share.test.ts`. The page works in the built site at 360 pixels, and the worker starts.
- **Comparison of old and new findings (package 0)** [M]. The engine as it was at the end of the second wave, and the finished one, give the same findings in the same order, with the same lines and texts: on 261 stored case files, 12 stored baseline inputs, 108 real workflows, 6,000 random files and 11 special files. 0 differences. All 1,008 tests in `src/lib/gha-validator` pass. The engine is 17,195 bytes in my own bundle.
- **Regex tester, test first** [M]. `share.test.ts` (9 tests) failed with "Cannot find module './share'". After the change 87 tests in `regex-tester`, `eval-worker` and `playground-kit.test.ts` pass. The four tests of `encodeState()` moved from `engine.test.ts` to `share.test.ts`, because the function moved.
- **Regex tester in the browser, 360 and 1280 pixels:**

| | Before | After, in the finished build [M] |
|---|---|---|
| Engine loaded by the page, beside the worker | Yes: the start of the page imported it, 1,923 bytes gzip. Read in the code; the size is measured, the request is not | No. The page loads its own script and `regex.worker`, no engine |
| Browser without workers | "2 matches" [M, 1280] | "2 matches"; only now the page loads the engine [1280] |
| An old link opens | "2 matches" at both widths [M] | "2 matches" at both widths |
| "Copy link" gives the same link again | Yes, checked without workers at 1280 [M] | Yes, in all three runs |
| Script errors | 0 [M] | 0 |

The share file is 472 bytes gzip in my bundle. 297 of them are a part the page has anyway.

---

# Leftovers of the build stage, 2 January 2027

Rohan Deshmukh. Only the tests of my own folders, no full run, no build.

## 1. Expression tester: the address bar

"Copy link" makes the link and writes nothing into the address. When the page was opened from a link, the part after `#` goes with the first change of a text, the example, the event form or the context. Opening, Run, a look at the other tab and "Copy link" of the unchanged text leave it. No new entry in the browser history, other anchors stay.

43 checks at each width, among them old links in both formats, script errors and sideways scrolling [M]:

| Width | Before | After |
|---|---|---|
| 1280 pixels | 34 pass, 9 fail | 43 pass |
| 360 pixels, dark | 34 pass, 9 fail | 43 pass |

The nine: the address is written by "Copy link" (both tabs), and the old part stays after a letter, an example (both tabs), the context, the workflow text, the form and in a link of the oldest format.

- "After", and "before" at 1280, ran on the dev server. Its stored packages were out of date (answer 504 for CodeMirror), so I gave the browser the same packages from a bundle of my own. "Before" at 360 ran on the finished build of 00:14, which did not have the change yet.
- A type check of the script of this page and of the files in points 2 and 3 gives 0 errors. A file with a planted error, checked beside them, is reported.

## 2. Certificate without a SAN

`src/lib/cert-chain/chain.ts`. Old: "a certificate without a SAN cannot match any hostname at all". New: "This certificate has no subjectAltName. Browsers, Go and curl 8.24 ignore commonName, so for them it matches no hostname. Node.js and Java still compare the hostname with commonName, but "…" does not match … either." Without a commonName it ends "but this certificate has none." The words are those of the row in the decoder.

Test first: 1 failed, 46 passed. Now all pass.

## 3. The slow cron test

Its own limit of 30 seconds, nothing else. It took 2.6 seconds here.

Points 2 and 3 together: 389 tests in 9 files pass. With the expression tester, the kit and the search comparison: 724 tests in 15 files pass.

## 4. The list of allowed differences

`scripts/seo-allow/growth-2027-01.json`: 61 rules (34 before), valid until 2027-02-15. Tested with the functions of the search comparison, without `seo:diff` [M]:

| Comparison with commit `3dfb4af` | Not explained |
|---|---|
| The finished build of 00:14 | 0 |
| The same with the planned content: the FAQ texts as they stand in `src/data/tool-faqs/` now, 20 new pages, the how-to data, the headings, the tag pages, the new dates, the privacy page | 0, and no rule is unused |
| 39 changes nobody planned, one at a time on top: title, description, canonical address, `h1`, a page gone or added, `noindex`, language links, FAQ and how-to data, lost words, link text | Each one is stopped |

- **FAQ:** 17 tools in five languages, 85 texts, all changed and all accepted. Each rule asks for something only the new text has, or that the false sentence is gone. The old FAQ with another change is stopped for all 17.
- **Two planned changes had no rule:** the link text on `/learn/` and a heading on `/mission-90/` (both P6). They have one now. The rule for links on `/tools/` was never needed and is gone.
- **Limit of the tool:** a changed `h2` never stops the comparison; it is only listed under "Informational". All planned ones have a rule, so **every `h2` in that list is a change nobody planned**. Who runs `seo:diff` has to read that list.
- **Limit of my check:** the 20 new pages and the translated headings were stand-ins. If a translation of heading 2 in `github-actions-if-condition-always-true` does not name `success()`, it appears in that list.

## 5. Spec

Section 8: rank 16 has 3,072 bytes, rank 20 has 4,608 bytes, the engine has its last size. Section 9 has no open point left. Sections 5.2, 6.1 and 6.2 follow the decisions.

# After the checks

2 January 2027. All figures are measured [M] unless marked otherwise. For every point the tests were written first and failed first: 69 failing tests in the first run (4 of them only through a mistake in my own AlertLint tests; corrected, that tool had 13 failing ones), then 4 and 2 more for what I found while reading the repair again.

## 1. AlertLint: a template the tool does not know

`src/lib/alertlint/engine.ts`. Rule: Loki expression with a label `v`; the test expects only `{app: api}`.

| Input | Before | After | promtool 3.17.0 |
|---|---|---|---|
| `v: '{{ $labels.app \| toUpper }}'` | `1 passed` | Error: `Rule "A": the label “v” holds the template {{ $labels.app \| toUpper }}, which this preview cannot fill in. It knows only {{ $value }} and {{ $labels.name }}.` | fails |
| `v: '{{ printf "%.0f" $value }}'` | `1 passed` | The same error, names `{{ printf "%.0f" $value }}` | fails |
| `v: '{{ humanize $value }}'` | `1 passed` | The same error | fails |
| `v: '{{ $externalLabels.cluster }}'` | `1 passed` | The same error | fails |
| `v: '{{ $value }}'`, value 0.00001 | Failed, the tool wrote `0.00001` | Passes with `1e-05` | passes |
| An annotation with `humanize` that the test compares | `1 passed` against cut text | The same error, for the annotation | fails |

Failing output before the repair: `AssertionError: [{exp_labels: {app: api}}]: expected true to be false`.

Compared with promtool in 36 cases (labels, annotations, `$value`, humanize, external labels, broken templates, an alert that does not fire):

| | Before | After |
|---|---|---|
| Tool says passed, promtool does not | 13 | **0** |
| Tool says failed, promtool says passed | 7 | **0** |
| Same verdict | 16 | 10 |
| Tool names the template and gives no verdict | 0 | 26 |

- The error also comes when the alert does not fire. promtool refuses a broken template at that point too, and the tool cannot tell a broken template from one it does not know.
- An annotation that no test names is not judged, as before. Its template now stays visible in the text instead of turning into nothing.
- The three examples of the page give the same result as the code of `main`.

Source: promtool 3.17.0, the binary Kwame Mensah used.

## 2. LogQL helper, PromQL to LogQL

`src/lib/logql-promql/engine.ts`

| Input | Before | After | Loki's parser (`logcli fmt` 3.7.11) |
|---|---|---|---|
| `rate(m{a="b"}[5m]) + Inf` | Unchanged, "same meaning in both languages" | Error: `LogQL has no “Inf”, only numbers such as 0.5 or 1e9.` | `unexpected IDENTIFIER` |
| `… * NaN`, `… > 0x1F` | The same | The same error, with the word | `unexpected IDENTIFIER`; `unable to parse literal as a float` |
| `sum_over_time(m{a="b"}[5m])` | Converted, without a word | The same output and a note: `Loki refuses sum_over_time() without unwrap and the label that holds the number, e.g. {…} \| logfmt \| unwrap duration [5m].` | `invalid aggregation sum_over_time without unwrap` |
| `avg_`, `min_`, `max_`, `stddev_`, `stdvar_`, `quantile_`, `last_over_time` | The same | The same note | The same |
| `first_over_time(m{a="b"}[5m])` | Error: not supported | Converted, with the note | Accepted with `unwrap` |
| LogQL to PromQL: `first_over_time(…)` | `min_over_time(…)`, "PromQL has no first_over_time" | `first_over_time(…)`, `first_over_time needs Prometheus 3.14.` | promtool 3.17.0 accepts it without a flag |

Failing output before the repair: `expected 'rate({__name__="m", a="b"} [5m]) + Inf' to be ''`.

- Loki's parser accepts the advice for all nine functions.
- 60 random calculations: 30 were converted and Loki's parser accepts all 30; 30 were refused, each because of `Inf`, `NaN` or a hexadecimal number.
- **The last row is more than the order.** The old note was false: [the Prometheus documentation](https://prometheus.io/docs/prometheus/latest/querying/functions/) lists the function among those that need no flag.
- **Size:** + 1,500 bytes gzip against `main`, the limit is 1,500. Nothing more fits.
- Julien Moreau tried the FAQ again: all answers are still true.

## 3. Docker converter: sudo, podman and other commands

`src/lib/docker-run-to-compose/engine.ts`

| Input | Before | After |
|---|---|---|
| `sudo docker run -d nginx` | Image `sudo` | Image `nginx`, the same file as `docker run -d nginx` |
| `podman run -d nginx` | Image `podman` | The same |
| `sudo -u root docker run …`, `sudo -g docker docker run …`, `DOCKER_BUILDKIT=1 docker run …` | A wrong image | The same |
| `docker --context prod run -d nginx` | A wrong image | The same |
| `podman run --replace --name web nginx` | Image `podman` | Image `nginx`, name `web` |
| `docker run quay.io/podman/stable podman info` | Right | Unchanged: image `quay.io/podman/stable`, command `podman info` |
| `docker run podman`, `docker run sudo` | Right | Unchanged |
| `sudo docker compose up -d` | A wrong file | Error: `` `docker compose` is not a run command. Paste a `docker run …` command. `` |
| `kubectl run web --image=nginx`, `cd /srv && docker run nginx` | A wrong file | The same error, names `kubectl` and `cd` |

Failing output before the repair: `expected { ok: true, …(2) } to deeply equal { ok: true, …(2) }`, with `image: sudo` in the file.

- Pieces without `docker` still work: `run -d nginx`, `-d nginx`, `nginx`. An image with a command but without `docker run` in front (`nginx echo hi`) is refused now.
- The five examples of the page give the same result in both directions as the code of `main`.
- **Size:** the engine grew by 150 bytes gzip since the last measurement of the page (4,451). That makes about 4,601 of 4,608 bytes [E]; Devika Menon measures the built page.
- **Known limit:** `docker -D ps -a` says "No arguments found after `docker run`" instead of naming `ps`.

A word behind an option counts as its value unless it is the command itself, so no list of the options of sudo or Docker is needed. Source for the Podman options without a value: Podman's source (`cmd/podman/common/create.go`, `netflags.go`, `containers/run.go`).

## 4. JSON to YAML: a single backslash

`src/lib/json-yaml-converter/diagnose.ts`

| Input | Before | After |
|---|---|---|
| `{"p":"C:\xampp\new"}` | `"xampp" is not valid JSON … Text needs double quotes.` | `The backslash in "\x" at line 1, column 9 has to be doubled. JSON text needs \\ for every backslash, also before b, f, n, r and t.` |
| `{"re": "a\,b"}` | `Unexpected "," … JSON does not allow trailing or repeated commas.` | The same message, for `\,` in column 10 |
| `{"p":"it\'s"}` | `Single quotes are not valid in JSON …` | `The backslash in "\'" at line 1, column 9 has to go. JSON does not escape a single quote.` |
| `{"p":"C:\users"}` | `"sers" is not valid JSON …` | `… has to be doubled, unless \u starts a character code: then four hex digits must follow.` |

The last sentence of the first message is there because `\n` in `C:\new` is valid JSON and would become a line break without any error. Source: RFC 8259, section 7. The texts the Grafana validator shares are unchanged.

## 5. Renewal check: Certbot 4.0.0 still uses 30 days

| Place | Before | After |
|---|---|---|
| The two choices | `Certbot 4.0 or newer`, `older than 4.0` | `Certbot 4.1 or newer`, `Certbot 4.0 or older` |
| "Copy all" | `certbot renew, Certbot 4.0 or newer`, `…, older than 4.0` | `certbot renew, Certbot 4.1 or newer`, `…, Certbot 4.0 or older` |
| What the page cannot know | "since 4.0" | "since 4.1" |

The values in the link (`third`, `30d`) did not change, so old links open as before. Size with the cron code: 10,134 bytes, the limit is 10,240. The spec says the same in seven places. Sources: Certbot pull request 10306, the changelog of 4.1.0, and Daniel Okafor's test in Debian 13 (`content-daniel-okafor.md`).

## 6. The list of allowed differences

`scripts/seo-allow/growth-2027-01.json`: 75 rules (61 before). Tested without `seo:diff`:

| Comparison with commit `3dfb4af` | Not explained |
|---|---|
| The finished build of 01:37 with the old list | 14 |
| The same with the new list | **0** |
| The same with the planned translations on top | **0**, and no rule is unused |
| 59 changes nobody planned, one at a time | Each one is stopped |

- **New:** the description of the IPv6 post (three places), the how-to step of P20 by its exact text in five languages, the dates of the privacy and security pages, the words of the `if:` post (207 fewer, false passages are gone), the author link that comes with every new post, and four older posts that the new ones push out of lists of the newest posts.
- P21 to P23 and P25 need no rule of their own: they change text and add links.
- My repairs change one thing on a server-rendered page, the two Certbot labels. That is text only.
- **Limit of my check:** the translated posts are not in a build yet. Their lost links are calculated from the English pages [E]. If one differs by a single link, the comparison stops there, and somebody has to look.

## Old tests that changed

| Test | Change | Reason |
|---|---|---|
| `renewal-render.test.ts`, "the limits name what the page cannot know" | "since 4.0" becomes "since 4.1" | Point 5 |

## Checks

- js-yaml 4.4.0 is installed. All tools that use it, the certificate tools, the LogQL helper and the search comparison: 2,955 tests in 49 files pass.
- Type check of the ten changed files: 0 errors. It found two mistakes the tests had not shown; both are repaired.
- Not run, as agreed: full test run, full type check, build. Not looked at in the browser: no layout changed.
