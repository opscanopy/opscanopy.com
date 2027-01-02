# Ten tools for CI and Linux: what goes wrong, and the repairs

Tunde Bakare, 1 January 2027. Code: branch `growth/2027-01` (3dfb4af). Live site: build `bf74ec6`.

## Summary

1. All ten tools were tried with real and awkward input. There are 54 findings: 9 High, 27 Medium, 18 Low. 46 are small repairs (S), 8 are medium (M).
2. **Worst:** cron-to-systemd turns everyday lines such as `*/60 * * * *`, `0 */24 * * *` and `0 0 1 */12 *` into timers that systemd refuses. Our unit validator calls those timers clean.
3. **Also serious:** the expression tester says a broken `if:` is "ALWAYS true". GitHub refuses the whole file.
4. The GitLab validator reports errors on two patterns from GitLab's own documentation: lists of commands under a hidden key, and `needs` with `optional: true`.
5. The env checker tells Django, Laravel and NestJS users that the keys they do use are "Safe to remove if truly unused".
6. 27 repairs are clear and small. Each has a test case below.
7. Links and snapshots lose the time zone and run count (cron tester) and the unit name (cron-to-systemd). The other tools checked restore the same state.
8. Of the December points on these tools, all are still there except the GitHub validator's B1 and B2, which were repaired.
9. No workflow or unit was run for real: this computer had no working Linux. Those results rest on documentation and source code.

## How this was checked

- **[M]** measured: run today on our code, and where marked "live", also on https://opscanopy.com in a headless browser with a fresh profile and the analytics hosts blocked. **[E]** estimate. **[O]** opinion.
- **Programs run:** actionlint 1.7.12, and GitHub's own published parser (`@actions/languageservice` 0.3.62), called "GitHub's parser" below.
- **Documentation and source read, not run:** systemd, cronie, GNU coreutils, GitLab, Docker Compose, Vite, the UUID and ULID specifications. All read on 2027-01-01; links are under [Sources](#sources), named in brackets in the tables.
- **Sizes** are estimates [E]: S under half a day, M one to two days, L more.
- **"Clear and small"** is marked ✔ with the number of its test case. It means: size S, no doubt about the right behaviour, no right result changes, and a unit test can show it.

| Tool | Inputs tried | Real programs or documentation |
|---|---|---|
| cron-expression-tester | about 60 | Documentation and source (cronie) |
| cron-to-systemd | about 60 | Source (systemd) |
| systemd-unit-validator | about 90 | Documentation and source (systemd) |
| chmod-calculator | over 20 | Documentation (coreutils) |
| github-actions-validator | 44 | actionlint and GitHub's parser |
| github-actions-expression-tester | about 90, and 8 workflows in the trigger tab | GitHub's parser and documentation |
| gitlab-ci-validator | about 65 | Documentation, schema and source (GitLab) |
| env-example-checker | about 60 | Documentation of each framework |
| uuid-ulid-generator | over 20 | RFC 9562, ULID specification |
| slugify | over 20 | Our own page text; no outside standard |

## The December points, checked on today's code

Numbers refer to `docs/research/site-audit.md` on `research/2026-12`. Nothing is described again here.

| Row | Still there? |
|---|---|
| 3 (B1, B2) | Repaired in December. The two false errors on a composite `action.yml` are still there, and now come with "unknown key" errors too: see GV1 |
| 4 (B9) | Yes: pasted crontab line, 50 runs give 20 (`CronTesterPlayground.astro:704`), no clock-change note, no Quartz hint |
| 5 (B7) | Yes: two lines become one, `cd …` is not wrapped, `MAILTO=` is a "bad minute" |
| 7 (B10) | Yes: nonsense in both boxes still passes (live: "No drift detected"), C# and Rust are not found, "Coming Soon" is still on the page (`env-example-checker.astro:256`) |
| 21 (B11, rank 9) | Yes. EX1 is a second fault behind it and should be repaired together with rank 9 |
| 23 (B3, rank 8) | Yes: `retry: 5`, `parallel: 500`, `stagee:` and `tag:` pass as "passed every YAML and structural check" (live) |
| 26 | Yes: no v7 generator |
| 28 | Yes: two lines become one slug |
| 29 | Yes: no `u+x,go-w`, no umask |
| 38 (B10) | Yes: the clear verdict now reads "looks like it was written on purpose" (live, with `MemoryMax=512X`). Quadlet files still get a warning |

## The three cron sentences

`src/data/variants/cron.ts` says in three places that GitHub schedules run only in UTC. GitHub's page says: "By default, scheduled workflows run in UTC. You can optionally specify a timezone using an IANA timezone string" [gh-events].

| Line | Today | Replace with |
|---|---|---|
| 66 | "GitHub Actions accepts the expression but runs scheduled workflows at most every 5 minutes, and only in UTC." | "GitHub Actions accepts the expression but runs scheduled workflows at most every 5 minutes, in UTC unless you set a `timezone` next to `cron`." |
| 218 | "GitHub Actions runs it in UTC only." | "GitHub Actions runs it in UTC unless the schedule also has a `timezone`, such as `timezone: \"Europe/Berlin\"`." |
| 303 | "GitHub Actions schedules are always UTC, and Kubernetes CronJobs use the controller's zone unless the `timeZone` field is set (stable since Kubernetes 1.27)." | "GitHub Actions schedules run in UTC unless you set a `timezone` next to `cron`, and Kubernetes CronJobs use the controller's zone unless the `timeZone` field is set (stable since Kubernetes 1.27)." |

Lines 170, 267, 364, 412, 461, 509, 607 and 656 say "in UTC" without "only". That is true by default and can stay. The Kubernetes part of line 303 is right [k8s].

## 1. cron-expression-tester

**Works well:** tabs, Windows line ends and a byte order mark are harmless, and 31 February says there is no run in five years.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Repair | Clear and small |
|---|---|---|---|---|---|---|---|---|---|
| CR1 | `- cron: '0 9 * * *'`, `"0 9 * * *"` | "found 7" fields; "“\"0” is not a valid minute value" | The expression is read, or the message names the quotes | [M] live. People copy it from a workflow file [O] | `src/lib/cron-tester/engine.ts:340` | Medium | S | Strip a leading `- cron:` or `cron:` and one pair of matching quotes | ✔ T1 |
| CR2 | `0 0 * * fri-sun`, `5-0` | "is backwards in the day of week field" | Friday to Sunday | [cronie], in `get_range`: a range that ends in 0 is read as ending in 7. Kubernetes may differ, not tested | `engine.ts:244`, and `src/lib/cron-systemd/engine.ts:184` | Medium | S | Read an end of 0 in the weekday field as 7 when the start is higher, in both tools | ✔ T2 |
| CR3 | `0 9 * * 1–5` with a long dash from a chat | "“1–5” is not a valid day of week value" | "Use a plain hyphen (-)" | [M] live | `engine.ts:291` | Medium | S | Name the character when the value holds a typographic dash or quote | ✔ T3 |
| CR4 | `5/15 * * * *` | Accepted as 5, 20, 35, 50 | The same, with a note that Linux cron refuses it | [cronie]: after a single number only a range or a separator is allowed. Kubernetes accepts it [O] | No note exists in `engine.ts` | Medium | S | Add a note: "Write `5-59/15` for Linux cron" | No: a new kind of note |
| CR5 | Any expression, zone and run count changed, then Copy link or Save snapshot | The link opens with the visitor's own zone and 5 runs. The snapshot restores the expression only | The same zone and count | [M] live: `Asia/Tokyo` and 6 runs became `Asia/Kolkata` and 5 | `src/components/CronTesterPlayground.astro:894` and `:1225` | Medium | M | Add zone and count to the link and the snapshot; old links must still work | No: a page change |
| CR6 | `@every 5m`, `CRON_TZ=UTC 0 9 * * *`, `H * * * *`, `cron(0 12 * * ? *)` | A message about a bad minute or second | Say which system the form belongs to | [M] | `engine.ts:340` | Low | S | One message for each known form | No: wording to agree |
| CR7 | `* * * * *` when the next run is 20 seconds away | "now" | "in less than a minute" | [M] | `engine.ts:712` | Low | S | Use "now" only for 0 seconds | ✔ T4 |
| CR8 | `-5 * * * *` | "“” is not a valid minute value" | Quote `-5` | [M] | `engine.ts:291` | Low | S | Quote the whole field when a part is empty | ✔ T5 |
| CR9 | `*/10 * * * * *` | Five run times, one a minute, no seconds | Say that the list shows minutes only | [M] live. The sentence above it does say "every 10 seconds" | Run list in `engine.ts` | Low | S | One line under the list | No |

## 2. cron-to-systemd

**Works well:** weekday ranges, `%` signs and a root column before an absolute path come out right, each with a clear note.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Repair | Clear and small |
|---|---|---|---|---|---|---|---|---|---|
| CS1 | `*/60 * * * *`, `0 */24 * * *`, `0 0 1 */12 *`, `0 0 */31 * *`, `1-5/10 * * * *` | `*:00/60:00`, `00/24:00:00`, `*-01/12-01`, `*-*-01/31`, `*:01..05/10:00` | `*:00:00`, `00:00:00`, `*-01-01`, `*-*-01`, `*:01:00` | [systemd-cal], `chain_valid`: a step that cannot repeat inside its range makes the expression invalid. Cron accepts all five. `*/90` checked live | `src/lib/cron-systemd/engine.ts:259` | High | S | When start plus step is past the end, write the start alone | ✔ T6 |
| CS2 | `17 * * * * root cd / && run-parts --report /etc/cron.hourly` (the form used in `/etc/crontab`) | `ExecStart=root cd / && …`, no word about the user | `User=root`, and `root` gone from the command | [M] live. Our own comment says no program is called `root` | `engine.ts:620` | High | S | Move `root` whatever follows it | ✔ T7 |
| CS3 | `0 3 * * * FOO=bar /opt/x` | `ExecStart=FOO=bar /opt/x`, no warning | `Environment=FOO=bar` and `ExecStart=/opt/x` | [M] live. systemd takes the first word as the program [service] | `engine.ts:662` skips the warning on purpose | High | S | Move leading assignments without quotes to `Environment=` | ✔ T8 |
| CS4 | `0 3 * * * /opt/x # nightly` | `ExecStart=/opt/x # nightly`, no note | A note that a shell would drop this, systemd passes it on | [M] live. Our own unit validator warns about it | `engine.ts:637` | Medium | S | Count a `#` after a space as shell syntax | ✔ T9 |
| CS5 | Any line with a unit name, then Copy link or Save snapshot | The name is lost: the link gives `cron-job`, the snapshot keeps the name of the moment | The same name | [M] live | `src/components/CronToSystemdPlayground.astro:616` and `:920` | Medium | S | Save the name with the line; old links must still work | No: a page change |
| CS6 | `0 3 * * * echo "a   b"` | `echo "a b"` | Spaces inside quotes stay | [M] | `engine.ts:517` | Low | S | Take the rest of the original line instead of joining words | ✔ T10 |
| CS7 | Unit name `backup.timer` | `Unit=backup.timer.service` | `Unit=backup.service` | [M] | `engine.ts:365` | Low | S | Drop a final `.timer` or `.service` | ✔ T11 |
| CS8 | `5/15 * * * *` | "a close approximation" | No such note, `05..59/15` is exact | [systemd-time], repetition values | `engine.ts:268` | Low | S | Drop the note when the minutes are the same | No: see CR4 |
| CS9 | `CRON_TZ=Europe/Berlin 0 9 * * * /x` | "Invalid step “/Berlin” in the minute field." | The zone at the end of `OnCalendar=` | [systemd-time]: a time zone may follow the expression | `engine.ts:439` and below | Low | M | Read the prefix; take it together with B7 | No |

## 3. systemd-unit-validator

**Works well:** misspelled directives, shell syntax and a cron line in `OnCalendar=` are caught with the right line and a usable repair. I ran all 777 directive entries from systemd's own list: only four are called a mistake: one wrongly (SU2), one with a wrong reason (SU8), and two old names.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Repair | Clear and small |
|---|---|---|---|---|---|---|---|---|---|
| SU1 | `OnCalendar=*:00/60:00`, `00/24:00:00`, `*-*-01/31` | No finding; the verdict is clean | Error `oncalendar-invalid` | [systemd-cal], as CS1. `*:00/90:00` checked live | `src/lib/systemd-lint/calendar.ts:201` | High | S | Refuse a step that cannot repeat inside its range | ✔ T12 |
| SU2 | `PrivateBPF=yes` | Error: "is not a systemd directive — did you mean PrivateIPC=?" | No error | [systemd-exec] documents `PrivateBPF=` | Missing in `src/lib/systemd-lint/directives.ts` (near 255) | High | S | Add it as a boolean | ✔ T13 |
| SU3 | `[Service]` with only `Environment=A=1`, as written by `systemctl edit` | Error: no `ExecStart=`; warning: no `[Install]` | No error when it is a drop-in | [unit]: drop-in files are merged after the main unit. [M] live | `rules.ts:655` and `:829` | Medium | M | Add a "drop-in" choice, or soften both texts when no `Exec…` line stands in the file | No: needs a decision |
| SU4 | `ExecStart=node a` | Warning: "the command is not looked up in $PATH" | Say that systemd looks in its own fixed list of folders, not in yours | [service]: a bare name is safe for programs in a standard folder. [M] live | `rules.ts:549` | Medium | S | Correct the sentence; keep the warning. `engine.test.ts:1299` holds the old sentence and changes with it | ✔ T14 |
| SU5 | `ExecStart=/bin/date +%Y` | No finding | Warning: `%Y` is a systemd placeholder, write `%%Y` | [unit]: `%Y` is the directory of the unit file | No rule in `rules.ts` | Medium | S | New rule for `%` with a letter in `Exec…` lines of `date` | No: a new rule |
| SU6 | `PrivateTmp=ture`, `ProtectSystem=strct` | No finding, while `NoNewPrivileges=ja` is an error | Error for both | [systemd-exec] lists the values. systemd then runs the service without that protection [O] | `directives.ts:238` and `:251`, typed as free text | Medium | S | Give both a list of values, all spellings of yes and no included | No: the lists need checking against every version |
| SU7 | `Environment=A=b c` | No finding | Warning: `c` is not part of `A` | [systemd-exec]: put quotes around the whole assignment | No rule in `rules.ts` | Low | S | New rule for a word without `=` | No: a new rule |
| SU8 | `OnCalendar=*-02-30`, `@1700000000`; `StartLimitInterval=` in `[Unit]` | Errors: "systemd refuses to load", "belongs in [Service]" | The first loads but never fires; the other two are accepted | [systemd-cal] and [systemd-list] | `calendar.ts:291`, `directives.ts` | Low | S | Correct the three texts | No: old tests may hold them |

`BindTo=` and `PropagateReloadTo=` are old names that systemd still takes; advice to use the new name is right, so they are not counted.

## 4. chmod-calculator

**Works well:** octal, symbolic and the tick boxes always agree, special bits included, and "Copy all" can be used as it is.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Repair | Clear and small |
|---|---|---|---|---|---|---|---|---|---|
| CH1 | `-rw-r--r--.` from `ls -l` on Fedora or RHEL, and `-rw-r--r--+` | "Symbolic mode must be 9 characters" | 644 | [core]: `.` means a security context, `+` an access list. [M] live | `src/lib/chmod-calculator/engine.ts:237` | Medium | S | Drop one final `.`, `+` or `@` after ten characters | ✔ T15 |
| CH2 | A whole `ls -l` line, or `chmod 755 a.sh` | Same message, or "must be 3 or 4 digits" | The mode is taken from the line | [M] live | `engine.ts:161` and `:237` | Medium | S | Take the first word of an `ls` line, and the number after `chmod` | No: which forms to accept |
| CH3 | `zrwxr-xr-x` | 755 | An error: `z` is not a file type | [core] lists the types. [M] live | `engine.ts:233` | Low | S | Accept only `-bcCdDlMnpPs?` in first place | ✔ T16 |
| CH4 | `5`, `75` | "must be 3 or 4 digits" | `0005`, `0075`, with a note | [chmod]: omitted digits are leading zeros | `engine.ts:161` | Low | S | Accept one and two digits after Enter, not while typing | No: disturbs typing |
| CH5 | `02775`, `00755` | "must be 3 or 4 digits" | The value, and a note that five digits also clear the special bits of a directory | [perm] | `engine.ts:161` | Low | S | Accept a fifth digit if the first is 0 | No: needs a text |

## 5. github-actions-validator

**Works well:** wrong keys, unknown `needs`, loops and script injection are found with the right line, and the verdict says what was not checked. Broken expressions and unknown functions are known gaps (spec.md, section 11) and not counted here.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Repair | Clear and small |
|---|---|---|---|---|---|---|---|---|---|
| GV1 | An `action.yml`, a `dependabot.yml` or a GitLab file | 4 to 5 errors and warnings such as "unknown key “runs”" | One sentence: this is an action, a Dependabot file, a GitLab file | [M]; row 3 of December knows the first | `src/lib/gha-validator/engine.ts`, before the rules | Medium | M | Recognise the three files by their top keys; text in five languages | No |
| GV2 | `cron: '0 25 * * *'`, `'0 0 9 * * *'`, `'@daily'` | "No issues found", and cron is not named under "Not checked" | An error | actionlint and GitHub's parser refuse all three [M]; first one live | No check: `github-names.ts:119` holds names only | Medium | M | Check five fields and their ranges; until then name cron under "Not checked" | No: five languages |
| GV3 | `if: !cancelled()` | "unknown tag !<!cancelled()> (line 10, column 1)"; it stands in line 9 | "A value cannot start with `!`. Write `if: ${{ !cancelled() }}`", line 9 | [gh-syntax] says exactly this. [M] live | `engine.ts:117` | Medium | S | Own text for this parser message, and the line before when the column is 1 | ✔ T17 |
| GV4 | Two steps with the same `id` | "No issues found" | An error | GitHub's parser: "may not be used more than once"; actionlint too [M] | No rule in `engine.ts` | Medium | S | New rule; upper and lower case count as the same | No: a new rule in five languages |
| GV5 | `branches:` and `branches-ignore:` under one event; `env:` as a list; `timeout-minutes: ten` | "No issues found" | An error | [gh-syntax]: "You cannot use both". actionlint refuses all three, GitHub's parser the last two [M] | No rules in `engine.ts` | Low | M | Three rules, after GV2 and GV4 | No |

## 6. github-actions-expression-tester

**Works well:** comparison, truth values and the trigger filters were right in every case tried. Link and snapshot bring back the expression and the context.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Repair | Clear and small |
|---|---|---|---|---|---|---|---|---|---|
| EX1 | `github.ref = 'x'`, `github.ref == "x"`, `merge me`, without `${{ }}` | "TRUE … GitHub treats it as a non-empty string — it is ALWAYS true" | "GitHub refuses the workflow", with the place of the fault | GitHub's parser: "Unexpected symbol: '='", "Unrecognized named-value: 'merge'" [M]. [gh-syntax]: an `if` is evaluated as an expression. Live | `src/lib/github-actions-expression-tester/if-footgun.ts:36` | High | S | Return an error when there is no `${{ }}`. Mixed text such as `${{ a }} && ${{ b }}` stays "always true", which is right. Do it with rank 9 | No: `conformance.ts:128` holds the wrong result for `merge me` and must change too |
| EX2 | `-1 < 0`, `${{ -9.2 }}` | "ALWAYS true", or "could not be parsed" | `true`; `-9.2` | [gh-expr] shows `${{ -9.2 }}`. GitHub's parser accepts both [M]. Live | `expr-lexer.ts:95` | Medium | S | Read a minus before a digit as part of the number | ✔ T18 |
| EX3 | `case(github.ref == 'refs/heads/main', 'prod', 'dev')` | "not a GitHub Actions expression function", result empty | `prod` | [gh-expr] documents `case`. GitHub's parser and actionlint accept it [M]. Live | `functions.ts:185` | Medium | S | Add `case`, and its name to the list in the message | ✔ T19 |
| EX4 | `!cancelled()` | TRUE, no word about YAML | The same, with a note: in a file this needs `${{ }}` | [gh-syntax] | `if-footgun.ts:36` | Medium | S | A note when the text starts with `!` | No: a new note |

## 7. gitlab-ci-validator

**Works well:** unknown stages, `needs` on a later stage and broken `rules:if` are caught with the right line. Link, snapshot and Copy give the same text back.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Repair | Clear and small |
|---|---|---|---|---|---|---|---|---|---|
| GL1 | `.s: &s` with a list of commands, used as `script: *s` | Error: "Job “.s” is not a mapping." | No finding | [gl-yaml], "YAML anchors for scripts", is this example. [M] live | `src/lib/gitlab-ci-validator/engine.ts:617` | High | S | Skip the check for names that start with a dot | ✔ T20 |
| GL2 | `needs: [{job: lint, optional: true}]` without a job `lint` | Error: "needs “lint”, which is not defined" | No finding | [gl-src], `validate_job_dependency!`: returns when `optional`. [gl-ref], `needs:optional`. [M] live | `engine.ts:814` | High | S | Skip an undefined job when `optional` is true | ✔ T21 |
| GL3 | A file with a `spec:` header and `---` | "expected a single document in the stream, but found more" | The pipeline after `---` is checked | [gl-inputs]. [M] live | `engine.ts:369` and below | Medium | M | Read two documents when the first has `spec:`; treat `$[[ … ]]` as unknown text | No |
| GL4 | `needs: [build]` inside `build`, or two jobs that need each other | "No issues found" | An error | [gl-src], `check_circular_dependencies` | No rule in `engine.ts` | Medium | S | New rule, as the GitHub validator has | No: a new rule |
| GL5 | `- if: !$A` | "unknown tag !<!$A>" | "A value cannot start with `!`; put quotes around it" | [M] | `engine.ts:266` | Low | S | As GV3 | No: wording to agree |

## 8. env-example-checker

**Works well:** Node, Python, Ruby, Go and Java in their plain forms, destructuring and comments are read right. The snapshot restores both boxes.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Repair | Clear and small |
|---|---|---|---|---|---|---|---|---|---|
| EN1 | `env("SECRET_KEY")`, `env.bool("DEBUG")`, Laravel `env('X')`, NestJS `configService.get('X')`, `from os import environ` | The keys are listed under "Safe to remove if truly unused" | The keys count as used | [django]. [M] live for Django; that the other forms are common is [O]. It tells people to delete what they need | `src/lib/env-checker/engine.ts:69` to `:111`; text in `render.ts:116` | High | M | Add these forms one by one with tests. Until then, change the text to "Not found in this code. Check other files before you remove them" | No: the text is small, the forms are not |
| EN2 | `.env.example` saved with a byte order mark | The first key is reported as missing | It is found | [M] live | `engine.ts:148` | Medium | S | Remove the mark from the start of both boxes | ✔ T22 |
| EN3 | `import.meta.env.DEV`, `MODE`, `PROD`, `SSR`, `BASE_URL` | "Missing from .env.example" | Not listed | [vite]: built-in, always there. [M] live | `engine.ts:59` | Medium | S | Leave out these five names, for `import.meta.env` only | ✔ T23 |
| EN4 | `$${NOT_ME}` in a Compose file | Counted as used | Ignored | [compose]: `$$` is a literal dollar sign | `engine.ts:111` | Medium | S | Skip a `$` that follows a `$` and stands before a name | ✔ T24 |
| EN5 | `const { A, C = "x,y" } = process.env` | `y` is reported as missing | `A` and `C` only | [M] | `engine.ts:213` | Low | S | Do not split at a comma inside quotes | ✔ T25 |

## 9. uuid-ulid-generator

**Works well:** braces, `urn:uuid:`, plain hex and the times of versions 1, 6 and 7 are read right. "Copy all" gives one identifier a line.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Repair | Clear and small |
|---|---|---|---|---|---|---|---|---|---|
| UU1 | `ffffffff-ffff-ffff-ffff-ffffffffffff` | "Version 15 UUID." | "Max UUID" | [rfc9562], section 5.10. [M] live | `src/lib/uuid-ulid-generator/engine.ts:384` | Medium | S | Treat it like the Nil UUID; also name RFC 9562, section 5.9, for Nil instead of the replaced RFC 4122 | No: changes the result type and seeded page text |
| UU2 | `"019f0000-…",` from JSON, curly quotes, long dashes; a ULID that starts with 8 | "Not a UUID … or a 26-character ULID" | Quotes and comma removed; for the ULID: "larger than the largest ULID" | [ulid]: the largest is `7ZZZ…`. [M] live | `engine.ts:60` | Low | S | Strip quotes and a comma; two own messages | No: several small choices |

## 10. slugify

**Works well:** accents, `ß`, `Łódź`, curly quotes and emoji come out right, and a title without Latin letters gets a clear note. Link and snapshot restore all options.

| No. | Input | What happens | What should happen | Proof | Cause | Severity | Size | Repair | Clear and small |
|---|---|---|---|---|---|---|---|---|---|
| SL1 | `The quick brown`, maximum 9; `hello-world-foo`, maximum 11 | `the`; `hello` | `the-quick`; `hello-world` | [M] live. Both fit exactly | `src/lib/slugify/engine.ts:100` | Medium | S | Keep the cut when the next character is the separator | ✔ T26 |
| SL2 | `co­operate` with a soft hyphen, or a zero-width space, as copied from a web page | `co-operate` | `cooperate` | [M] live | `engine.ts:75` | Low | S | Remove U+00AD, U+200B to U+200D, U+2060 and U+FEFF first | ✔ T27 |

## Test cases for the 27 clear and small repairs

"Today" was recorded from today's code [M]. Calls use the exported functions of each `engine.ts`; `\u…` is one character. T14 changes a sentence, so its old test changes too; the others add tests.

| Test | Call | Today | Expected |
|---|---|---|---|
| T1 | `explain("- cron: '0 9 * * *'")` and `explain('"0 9 * * *"')` | `valid: false` twice | `valid: true`, `description: "At 09:00."` twice |
| T2 | `explain('0 0 * * fri-sun').valid`; `convert('0 0 * * fri-sun /x').valid` | `false`; `false` | `true`, runs on Friday, Saturday and Sunday; `true` |
| T3 | `explain('0 9 * * 1\u20135').error` | "“1–5” is not a valid day of week value (expected a number or a 3-letter name)." | Still `valid: false`; the error contains "hyphen" |
| T4 | `explain('* * * * *').nextRuns[0]`, with the clock set 20 seconds before a full minute | ends in "now" | ends in "in less than a minute" |
| T5 | `explain('-5 * * * *').error` | "“” is not a valid minute value (expected a number)." | contains "“-5”" |
| T6 | `convert('*/60 * * * * /x').onCalendar`; the same for `0 */24 * * *`, `0 0 1 */12 *`, `0 0 */31 * *`, `1-5/10 * * * *`; and `*/30 * * * *` as a control | `*-*-* *:00/60:00`; `*-*-* 00/24:00:00`; `*-01/12-01 00:00:00`; `*-*-01/31 00:00:00`; `*-*-* *:01..05/10:00`; `*-*-* *:00/30:00` | `*-*-* *:00:00`; `*-*-* 00:00:00`; `*-01-01 00:00:00`; `*-*-01 00:00:00`; `*-*-* *:01:00`; control unchanged |
| T7 | `convert('17 * * * * root cd / && run-parts --report /etc/cron.hourly').serviceUnit` | contains `ExecStart=root cd /` | contains `User=root` and `ExecStart=cd /`, and still the shell note |
| T8 | `convert('0 3 * * * FOO=bar /opt/x').serviceUnit` | contains `ExecStart=FOO=bar /opt/x` | contains `Environment=FOO=bar` and `ExecStart=/opt/x` |
| T9 | `convert('0 3 * * * /opt/x # nightly').notes` | only "Command parsed from the cron line and placed in ExecStart." | one note names shell syntax |
| T10 | `convert('0 3 * * * echo "a   b"').serviceUnit` | contains `echo "a b"` | contains `echo "a   b"` |
| T11 | `convert('0 3 * * * /x', { unitName: 'backup.timer' }).timerUnit` | contains `Unit=backup.timer.service` | contains `Unit=backup.service` |
| T12 | `lint('[Timer]\nOnCalendar=*:00/60:00\n')`; the same with `*-*-01/31` and, as a control, `*:00/30:00` | no `oncalendar-invalid` in any | `oncalendar-invalid`, line 2; the same; none |
| T13 | `lint('[Service]\nExecStart=/a\nPrivateBPF=yes\n')` | `typo-directive`, line 3 | no finding on line 3 |
| T14 | `lint('[Service]\nExecStart=node a\n')`, `detail` of `exec-not-absolute` | contains "not looked up in $PATH" | same id, severity and line; the detail says that systemd searches its own fixed folders |
| T15 | `parseSymbolic('-rw-r--r--.')`, and with `+` and `@` | "Symbolic mode must be 9 characters like rwxr-xr-x." | `octal: '644'` |
| T16 | `parseSymbolic('zrwxr-xr-x').valid`; control `'drwxr-xr-x'` | `true`; `true` | `false`; `true` |
| T17 | `validate()` on a workflow with `if: !cancelled()` in line 9, `error` | "Could not parse YAML: unknown tag !<!cancelled()> (line 10, column 1)." | contains `${{ !cancelled() }}` and "line 9" |
| T18 | `evaluateExpression('-9.2').rendered`; `evaluateIfCondition('-1 < 0')` | `""`; `rendered: "-1 < 0"` with `literal-if-always-true` | `"-9.2"`; `rendered: "true"`, no warning |
| T19 | `evaluateExpression("case(github.ref == 'refs/heads/main', 'prod', 'dev')").rendered` | `""` with `unknown-function` | `"prod"`, no warning |
| T20 | `validate('.s: &s\n  - echo 1\na:\n  script: *s\n').findings` | `job-not-mapping` | empty. Control: `a: [1]` still gives `job-not-mapping` |
| T21 | `validate('a:\n  script: x\n  needs: [{job: lint, optional: true}]\n').findings` | `needs-unknown-job` | empty. Control: without `optional` the finding stays |
| T22 | `check('process.env.A', '\uFEFFA=1')` | `missingInExample: ['A']` | `missingInExample: []`, `exampleVars: ['A']` |
| T23 | `check('import.meta.env.DEV; import.meta.env.VITE_A', 'VITE_A=')` | `missingInExample: ['DEV']` | `[]`. Control: `process.env.DEV` is still reported |
| T24 | `check('echo $${NOT_ME} ${YES_ME}', 'YES_ME=')` | `missingInExample: ['NOT_ME']` | `[]` |
| T25 | `check('const { A, C = "x,y" } = process.env', 'A=\nC=')` | `missingInExample: ['y']` | `[]` |
| T26 | `slugify('The quick brown', { separator: '-', lowercase: true, maxLength: 9 }).slug`; `'hello-world-foo'` with 11; control `'Hello World Again'` with 12 | `the`; `hello`; `hello-world` | `the-quick`; `hello-world`; `hello-world` |
| T27 | `slugify('co\u00ADoperate', { separator: '-', lowercase: true, maxLength: 0 }).slug`; `'zero\u200Bwidth'` | `co-operate`; `zero-width` | `cooperate`; `zerowidth` |

## Ten best small repairs

CS1 with SU1 (one rule for both tools), CS2, CS3, GL1, GL2, EX1 (with rank 9), SU2, SL1, EX3, EN2. Order [O]: wrong results in common tasks first.

## Larger work

Estimates [E], in working days for a person: EN1 two days; GV1 one; GV2 one to two; CR5 one to two, together with CS5; SU3 one; GL3 one to two; GV5 one; CS9 one, together with B7.

## Not checked

- No unit, crontab or workflow was run for real. Docker and WSL gave no working Linux here. One run of `systemd-analyze calendar '*:00/60:00'` on any Linux computer would confirm CS1 and SU1.
- Kubernetes, Laravel and NestJS were not run.
- The screen on a phone and use by keyboard are Devika's part. Only Chromium was used.
- The links of the trigger tab and of the UUID generator were not opened again. The UUID generator has no snapshot, by design.

## Sources

All opened on 2027-01-01.

- [gh-events] https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows
- [gh-syntax] https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax
- [gh-expr] https://docs.github.com/en/actions/reference/workflows-and-actions/expressions
- [gl-ref] https://docs.gitlab.com/ci/yaml/
- [gl-yaml] https://docs.gitlab.com/ci/yaml/yaml_optimization/
- [gl-inputs] https://docs.gitlab.com/ci/inputs/
- [gl-src] https://gitlab.com/gitlab-org/gitlab/-/blob/master/lib/gitlab/ci/yaml_processor.rb
- [systemd-cal] https://github.com/systemd/systemd/blob/main/src/shared/calendarspec.c
- [systemd-time] https://man7.org/linux/man-pages/man7/systemd.time.7.html
- [systemd-exec] https://github.com/systemd/systemd/blob/main/man/systemd.exec.xml
- [systemd-list] https://github.com/systemd/systemd/blob/main/src/core/load-fragment-gperf.gperf.in
- [service] https://man7.org/linux/man-pages/man5/systemd.service.5.html
- [unit] https://man7.org/linux/man-pages/man5/systemd.unit.5.html
- [cronie] https://github.com/cronie-crond/cronie/blob/master/src/entry.c
- [k8s] https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/
- [chmod] https://man7.org/linux/man-pages/man1/chmod.1.html
- [core] https://raw.githubusercontent.com/coreutils/coreutils/master/doc/coreutils.texi
- [perm] https://raw.githubusercontent.com/coreutils/coreutils/master/doc/perm.texi
- [compose] https://docs.docker.com/reference/compose-file/interpolation/
- [vite] https://vite.dev/guide/env-and-mode
- [django] https://django-environ.readthedocs.io/en/latest/quickstart.html
- [rfc9562] https://www.rfc-editor.org/rfc/rfc9562
- [ulid] https://github.com/ulid/spec
