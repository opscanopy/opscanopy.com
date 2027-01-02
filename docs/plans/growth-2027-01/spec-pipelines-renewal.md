# Spec: pipeline repairs, umask, renewal check, 64-day facts

Tunde Bakare, 2027-01-01. Every source was read on that day.

- **Package 4:** exact cases for the five repairs that had none. Ten others are ready in the research.
- **umask:** one new field in the chmod calculator. Existing results and `#m=` links stay as they are.
- **Renewal check:** a new panel in the certificate decoder. It says for 90, 64 and 45 days whether a rule renews in time.
- **The main example:** `0 3 1 */2 *` is in time at 90 days, leaves 2 to 5 days at 64, and is up to 17 days late at 45.
- **Day counts:** calculated on our cron code and again in separate Python. 114 results, no difference [M].
- **Post:** most people with Certbot 4.1 or newer and a daily job need to change nothing. The risk is a job that forces a renewal on fixed dates, or an old client that counts 60 days.
- **Not measured:** anything that needs systemd or a real Linux file system. This computer has neither.

**[M]** measured here, **[E]** estimate, **[O]** opinion or my decision. Sources are short names in `code`, listed in section 5.

---

## 1. Package 4: the missing cases

### Already ready, use as they are

In [tools-ci-linux.md](../../research/2027-01/tools-ci-linux.md): CS1 = T6, CS2 = T7, CS3 = T8, SU1 = T12, SU2 = T13, GL1 = T20, GL2 = T21, EX3 = T19. SU4 is T14, with its exact text below. Rank 12 belongs to Rohan Deshmukh.

### SU4: the reason in the `ExecStart=` warning

File `src/lib/systemd-lint/rules.ts:543`. The id `exec-not-absolute`, the severity `warning`, the line and the title stay (decision 10). `engine.test.ts` stores the old sentence and changes with it.

| Case | Input | Expected `detail` |
|---|---|---|
| SU4-a | `[Service]\nExecStart=node a\n` | `systemd does not use your $PATH here. It looks for a bare name in its own fixed list of folders, such as /usr/local/bin and /usr/bin. A program in any other folder, for example in /opt, is not found.` |
| SU4-b | `[Service]\nExecStart=./run.sh\n` | `systemd accepts a full path or a bare file name here, nothing in between. A path with a slash must start with “/”. It is not resolved against WorkingDirectory=.` |
| SU4-c | `[Service]\nExecStart=/usr/bin/node a\n` | No finding, as today |

- **Remediation, a and b:** `` Write the absolute path, e.g. `/usr/local/bin/backup.sh`. ``
- **Also for a:** `` To see systemd's list, run `systemd-path search-binaries-default`. ``
- **Source:** `sd-service`, "Command lines": "an absolute path to an executable or a simple file name without any slashes", resolved "using a fixed search path determined at compilation time".

### EX1 and Dec B11: a broken condition is refused

**What GitHub does:** it reports an error in the file and starts nothing. I ran each input through GitHub's own parser, `gh-parser` [M].

| Case | Input for `evaluateIfCondition` | GitHub's message [M] | Today [M] | Expected |
|---|---|---|---|---|
| EX1-a | `github.ref = 'x'` | Unexpected symbol: '='. Located at position 12 | `truthy: true`, warning "always true" | Refused. Message contains `=` and `character 12` |
| EX1-b | `merge me` | Unrecognized named-value: 'merge' | `truthy: true`, warning "always true" | Refused |
| EX1-c | `always-deploy` | Unrecognized named-value: 'always-deploy' | `truthy: false`, warning `unknown-context` | Refused. The FAQ answer at `en.ts:262` depends on this case |
| EX1-d | `nope()` | Unrecognized function: 'nope' | `truthy: false`, warning `unknown-function` | Refused |
| EX1-e | `github.actor == 'x` | Unexpected symbol: ''x'. Located at position 17 | `truthy: false`, no error | Refused. Message says that the quote is not closed |
| B11-a | `${{ github.ref == "refs/heads/main" }}` | Unexpected symbol: '"refs/heads/main"'. Located at position 15 | `truthy: false`, shown as "would SKIP" | Refused. Message contains `single quotes` and `character 15` |
| B11-b | `github.ref == "refs/heads/main"` | The same, position 15 | `truthy: true`, warning "always true" | The same as B11-a |
| B11-c | `github.ref == ‘main’` (curly quotes) | Unexpected symbol: '‘main’'. Located at position 15 | `truthy: true`, warning "always true" | Refused. Message contains `straight single quotes` |
| Keep-1 | `${{ github.event_name }} == 'push'` | None | `truthy: true`, warning "always true" | Unchanged |
| Keep-2 | `${{ github.actor }} is me` | None | `truthy: true`, warning "always true" | Unchanged |
| Keep-3 | `github.ref == 'refs/heads/main'` | None | `truthy: true`, no warning | Unchanged |

**"Refused" means, in the result object:** `error` is set, `value: null`, `rendered: ''`, `truthy: false`, `warnings: []`, `breakdown: []`.

**Texts**

| Place | Text |
|---|---|
| Verdict badge | `ERROR` (the error style, not TRUE or FALSE) |
| Verdict text | `GitHub refuses this workflow. The condition is not a valid expression, so no job starts.` |
| Double quotes | `Use single quotes: GitHub expressions do not accept ". Problem at character 15.` |
| Curly quotes | `Use straight single quotes ('). Problem at character 15.` |
| One `=` | `Unexpected "=" at character 12. To compare two values, write ==.` |
| Open quote | `The text that starts at character 17 has no closing single quote.` |
| Unknown name or function | `GitHub does not know "always-deploy". To write text, put it in single quotes.` |
| Anything else | `Unexpected "me" at character 7.` |
| Status line (`exprSummaryText`) | `error` |

- Count characters from 1 inside the expression, without `${{ `. Our parser counts from 0 today, so add one.
- `render.ts` `exprResultHtml` ignores `result.error` today. That is the second half of this repair.
- **Cause:** `if-footgun.ts`, "Case A" in `analyzeIfCondition`. It returns `null` after the repair, and the parser reports the error. "Case B" stays.

**The stored result, `conformance.ts:128`** (decision 9)

```ts
// before
{ id: 'footgun-bare-literal', input: 'merge me', footgun: true, truthy: true, rendered: 'merge me' },
// after: add `refused?: boolean` to IfVector
{ id: 'refused-bare-literal', input: 'merge me', footgun: false, refused: true, truthy: false, rendered: '' },
{ id: 'refused-single-equals', input: "github.ref = 'x'", footgun: false, refused: true, truthy: false, rendered: '' },
{ id: 'refused-double-quotes', input: '${{ github.ref == "refs/heads/main" }}', footgun: false, refused: true, truthy: false, rendered: '' },
```

The loop at `engine.test.ts:31` gets one line: `expect(Boolean(res.error)).toBe(Boolean(v.refused))`. Raise `GHA_SEMANTICS_VERSION`, because stored behaviour changes.

### Blog N1: `?` in a branch, tag or path filter

File `src/lib/github-actions-expression-tester/glob.ts:45` and its comment on line 7. Function `testGlob(name, pattern)`.

`gh-syntax`, "Filter pattern cheat sheet": "`?`: Matches zero or one of the preceding character."

| Case | Pattern | Name | Today [M] | Expected | Source |
|---|---|---|---|---|---|
| N1-a | `*.ya?ml` | `foo.yml` | no | **match** | the rule |
| N1-b | `*.ya?ml` | `foo.yaml` | no | **match** | the rule |
| N1-c | `*.ya?ml` | `foo.yaaml` | match | **no** | the rule |
| N1-d | `*.jsx?` | `page.js` | no | **match** | GitHub's own example |
| N1-e | `*.jsx?` | `page.jsx` | no | **match** | GitHub's own example |
| N1-f | `*.jsx?` | `page.jsxx` | match | **no** | the rule |
| N1-g | `v1?` | `v12` | match | **no** | the rule |
| N1-h | `v?` | `v1` | match | **no** | the rule |
| N1-i | `a[0-9]?b` | `ab` | no | **match** | the rule, after a range |
| N1-j | `a[0-9]?b` | `a77b` | match | **no** | the rule |
| N1-k | `a\?b` | `a?b` | match | match | unchanged, escaped |
| N1-l | `*?` | `a/b` | no | no | [O], see below |
| N1-m | `?what` | `what` | no | match, and no exception | [O], see below |

- **Whole simulator:** `on: push: paths: ['*.ya?ml']` with the changed file `foo.yml` and the branch `main` gives `workflowTriggered: true`. Today it gives `false` [M].
- **[O]:** GitHub does not say what `?` does after `*`, `+` or at the start. It changes nothing there, and never throws.
- **Tried:** I put this rule in a copy of `glob.ts` outside the repository. All 13 stored cases and 31 examples from GitHub's table give the right answer [M].

### Blog N2: GitHub adds `success()` by itself

`gh-expr`: "A default status check of `success()` is applied unless you include one of these functions" (`success`, `always`, `cancelled`, `failure`).

GitHub's parser shows the exact rule: it reads the condition, looks for a **call** of one of the four, and otherwise writes `success() && (…)` around it [M].

**Design:** `truthy` keeps its meaning, the condition alone. Two fields are new: `impliedSuccess: boolean` and `stepRuns: boolean` (`success() && truthy` when `impliedSuccess`). The verdict on the page uses `stepRuns`. No stored `truthy` changes.

`jobStatus` is the value of `job.status` in the mock context. `github.ref` is `refs/heads/main`.

| Case | Input | `jobStatus` | What GitHub evaluates [M] | `truthy` | `stepRuns` | Page today |
|---|---|---|---|---|---|---|
| N2-a | `github.ref == 'refs/heads/main'` | failure | `success() && (github.ref == 'refs/heads/main')` | true | **false** | RUN |
| N2-b | the same | success | the same | true | true | RUN |
| N2-c | the same | cancelled | the same | true | **false** | RUN |
| N2-d | `${{ github.ref == 'refs/heads/main' }}` | failure | the same | true | **false** | RUN |
| N2-e | `always()` | failure | `always()` | true | true | RUN |
| N2-f | `ALWAYS()` | failure | `ALWAYS()` | true | true | RUN |
| N2-g | `failure()` | failure | `failure()` | true | true | RUN |
| N2-h | `!cancelled()` | failure | `!cancelled()` | true | true | RUN |
| N2-i | `always() && github.ref == 'refs/heads/main'` | failure | unchanged | true | true | RUN |
| N2-j | `success() \|\| github.ref == 'x'` | failure | unchanged | false | false | SKIP |
| N2-k | `contains('success()', 's')` | failure | `success() && (contains('success()', 's'))` | true | **false** | RUN |
| N2-l | `true` | failure | `success() && (true)` | true | **false** | RUN |
| N2-m | `${{ github.event_name }} == 'push'` | failure | `success() && (format('{0} == ''push''', github.event_name))` | true | **false** | RUN |
| N2-n | `${{ failure() }} x` | failure | `format('{0} x', failure())` | true | true | RUN |

N2-k shows why a search for the word is not enough: the name stands in a text. N2-n shows that a call inside mixed text does count.

| Place | Text |
|---|---|
| Verdict when `truthy` and not `stepRuns` | `An if: using this would SKIP the step. The condition itself is true, but an earlier step failed or the run was cancelled, and GitHub adds success() by itself.` |
| Extra line whenever `impliedSuccess` and the status is not success | `To run after a failure, call a status function, such as failure() or always().` |
| Explanation for N2-m, in place of "The step runs on every event." | `The condition is always true, so it filters nothing. GitHub still adds success(), so the step is skipped after a failure.` |

- **Keep** the sentence "The step runs on every event." when the status is `success`. `render.test.ts` stores that example.
- **Empty field:** unchanged. GitHub reads an empty `if:` as `success()` [M], but an empty box on the page means "nothing typed".
- **Not in this repair:** the job-level `if:` in the second tab.

### Blog N4: the FAQ answer

`src/data/tool-faqs/en.ts:264`, and line 258 in de, es, fr and pt-br. Owner: Julien Moreau.

- **Replace** from "The catch is that writing any custom if: removes …" up to "… && success()." with:
  > A custom if: keeps the implicit success() guard, so if: env.DEPLOY == 'true' is still skipped after a failed step. Only a status function in the condition, such as always() or failure(), replaces it.
- **Keep** the first sentences and the last one ("The evaluator lets you toggle the mock status …"). With N2 that last one becomes true.
- **Same rule in three places:** this answer, lines 60–66 of the `if:` post in [blog-facts.md](../../research/2027-01/blog-facts.md), and N2. They agree.
- **Two lines in posts change once the code is in:** post 1, line 197 ("judges the condition alone") and post 12, line 168. Both are in section 3 of the brief.

---

## 2. umask in the chmod calculator (rank 16)

### What the visitor types and sees

A new block under the two value fields, before the result. Its heading is `New files and folders (umask)`.

| Element | Text or behaviour |
|---|---|
| Label, `#chmod-umask` | `umask` |
| Value at the start | `022`, rendered by the server |
| Caption | `The permissions your shell or service takes away from everything it creates.` |
| Row 1 | `New files` → `644 · rw-r--r--` |
| Row 2 | `New directories` → `755 · rwxr-xr-x` |
| Row 3 | `Symbolic` → `u=rwx,g=rx,o=rx` |
| Row 4 | `Command` → `umask 022` |
| Below the rows | `New files never get the execute bit from a umask. Programs create files with at most 666, and a umask can only take permissions away. Run chmod +x afterwards.` |
| Fine print | `Some programs set their own umask: ssh-keygen creates a private key with 600. A default ACL on the folder replaces the umask.` |
| Status line after a umask edit | `umask 027 · new files 640 · new directories 750` |

- Each row has its copy button. `Copy all` keeps its four lines.
- Same rules as the other fields: result while typing, Enter runs it, an error only after a pause, 44px touch height.
- **Sources:** `umask2` (`mask & 0777`; `0666 & ~022 = 0644`; the default ACL), `posix-umask` (symbolic form).
- **ssh-keygen:** `openssh` sets `umask(077)` before it writes the private key.

### Calculation

`files = 0666 & ~umask`, `directories = 0777 & ~umask`. New functions in `src/lib/chmod-calculator/umask.ts`: `parseUmask(raw)`, `fromUmask(mask)`, `umaskForMode(mode)`.

| Case | Input | New files | New directories | Symbolic |
|---|---|---|---|---|
| U1 | `022` | 644 `rw-r--r--` | 755 `rwxr-xr-x` | `u=rwx,g=rx,o=rx` |
| U2 | `002` | 664 `rw-rw-r--` | 775 `rwxrwxr-x` | `u=rwx,g=rwx,o=rx` |
| U3 | `027` | 640 `rw-r-----` | 750 `rwxr-x---` | `u=rwx,g=rx,o=` |
| U4 | `077` | 600 `rw-------` | 700 `rwx------` | `u=rwx,g=,o=` |
| U5 | `007` | 660 `rw-rw----` | 770 `rwxrwx---` | `u=rwx,g=rwx,o=` |
| U6 | `023` | 644 `rw-r--r--` | 754 `rwxr-xr--` | `u=rwx,g=rx,o=r` |
| U7 | `000` | 666 `rw-rw-rw-` | 777 `rwxrwxrwx` | `u=rwx,g=rwx,o=rwx` |
| U8 | `777` | 000 `---------` | 000 `---------` | `u=,g=,o=` |

U6 is the trap: subtracting 023 from 666 gives 643, and the right answer is 644.

**Three and four digits, and the symbolic form**

| Case | Input | Expected | bash 5.2 [M] |
|---|---|---|---|
| U9 | `0027` | as `027` | `0027` |
| U10 | `22` | as `022` | `0022` |
| U11 | `2` | as `002` | `0002` |
| U12 | `1022` | as `022`, with the note `Linux uses only the last three digits: 022.` | `0022` |
| U13 | `u=rwx,g=rx,o=` | as `027` | `0027` |
| U14 | `u=rwx,go=rx` | as `022` | `0022` |
| U15 | `a=rx,ug+w` | as `002` | `0002`, also the example in `posix-umask` |
| U16 | `=rx` | as `222` | `0222` |
| U17 | `umask 027`, `umask -S u=rwx,g=rx,o=`, `UMask=0027` | as `027`; the word in front is dropped | not a shell case |

**Wrong input**

| Case | Input | Error text | bash 5.2 [M] |
|---|---|---|---|
| U18 | empty | No error. The rows show `Enter a umask such as 022 or u=rwx,g=rx,o=rx.` | – |
| U19 | `028` | `8 is not an octal digit. A umask uses the digits 0 to 7.` | refused |
| U20 | `10000` | `A umask has three digits, or four with a leading zero.` | refused |
| U21 | `0o22` | `Write 022, without the o.` | refused |
| U22 | `g-w` | `g-w changes the umask your shell has now, and this page cannot know it. Write all three parts, for example u=rwx,g=rx,o=rx.` | accepted, depends on the old value |
| U23 | `go=` or `u=rwx,g=rx` | The same text with that input in front | accepted, depends on the old value |
| U24 | `g=u`, `go=X`, `u=rwxs,go=` | `After the sign, a umask takes only r, w and x.` | refused |
| U25 | `u=rwx, g=rx,o=` | Spaces after a comma are ignored: as `027` | refused |
| U26 | `rwxr-x---` | `That is a mode, not a umask. Use the Symbolic field above, or write u=rwx,g=rx,o=.` | refused |

**Rule for U22 and U23:** `+` and `-` are fine once every class they name has been set by `=`. Otherwise the result depends on a value we do not have.

### The way back

No second input. The line uses the mode that is already in the matrix, and stands under the rows.

- **A mode with an execute bit** is read as a directory: `umask = 0777 & ~mode`.
- **A mode without one** is read as a file. For each digit: `6 XOR digit`, plus 1 if the digit has no read permission. The plus 1 keeps the directories sensible: 640 gives 027, not 026.

| Case | Mode in the matrix | Line |
|---|---|---|
| W1 | 755 | `To get 755 on new directories: umask 022. New files then get 644.` |
| W2 | 750 | `To get 750 on new directories: umask 027. New files then get 640.` |
| W3 | 700 | `To get 700 on new directories: umask 077. New files then get 600.` |
| W4 | 775 | `To get 775 on new directories: umask 002. New files then get 664.` |
| W5 | 711 | `To get 711 on new directories: umask 066. New files then get 600.` |
| W6 | 644 | `To get 644 on new files: umask 022. New directories then get 755.` |
| W7 | 640 | `To get 640 on new files: umask 027. New directories then get 750.` |
| W8 | 600 | `To get 600 on new files: umask 077. New directories then get 700.` |
| W9 | 660 | `To get 660 on new files: umask 007. New directories then get 770.` |
| W10 | 444 | `To get 444 on new files: umask 222. New directories then get 555.` |
| W11 | 2775 | W4 with `775`, then `A umask cannot set setuid, setgid or sticky. Use chmod for those.` |
| W12 | 777, 666 or 1777 | `A umask for this would let everybody write to every new file. Set this mode with chmod on the one folder that needs it.` |

W12 applies whenever "other" has write permission [O]. Both directions were calculated for all 512 modes, none wrong [M].

### Compared with a real shell

- **Measured:** how bash 5.2.21 (Git Bash) reads each value, and its `umask -S`. All match U1 to U16 [M].
- **Not measured:** the permissions of files that were really created. Git Bash on Windows does not store them. That part rests on `umask2`. On any Linux computer, this confirms it in a second:
  `(umask 027; cd "$(mktemp -d)"; touch f; mkdir d; stat -c '%a %n' f d)` → expected `640 f` and `750 d`.

### What stays the same

- The matrix, both value fields, the six examples, the four result rows, `Copy all`, snapshots and the title.
- `#m=` links: same format, same meaning. The umask is not part of a link or a snapshot, and editing it does not touch the address.
- The pages `/chmod-calculator/<octal>/` use the same component, so each gets this block and its own line from the table above. That is more text on those pages: Marta Kowalczyk should expect it in the search comparison.

---

## 3. The renewal check (rank 14)

### What it answers

"Will my rule replace the certificate before it ends, now and with the shorter lifetimes?" It tests the **rule**. It cannot see the server.

New files in `src/lib/cert-chain/` (Soo-ah Han): `renewal.ts`, `renewal-render.ts`, `renewal-examples.ts`, `renewal.test.ts`. The page is Mia Torres's. Prefix for ids and classes: `cdr`.

### Inputs

**Start of the certificate**, two chips:

| Chip | Fields |
|---|---|
| `From a date` (at the start) | `Issued on` (date field), `Lifetime in days` (number, 1 to 398, start value 64) |
| `From the certificate above` | None. Uses the certificate in the decoder's own field. Disabled with `Paste a certificate above first.` while there is none |

**Rule**, three chips:

| Chip | Fields |
|---|---|
| `Cron line` | `Cron line` (text), `Time zone` (chips `UTC` and the browser's zone, plus a text field as in the cron tester; start value `UTC`), `What the job does` |
| `Days before the end` | `Days before the end` (whole number, 1 to 397) |
| `Days after issue` | `Days after issue` (whole number, 1 to 397) |

**`What the job does`** is needed. The same cron line means different things:

| Option | Value | A run renews when |
|---|---|---|
| `Requests a new certificate at every run` | `always` | always |
| `Runs certbot renew (Certbot 4.1 or newer)` | `third` | less than a third of the lifetime is left, or less than half below 10 days |
| `Runs certbot renew (Certbot 4.0 or older)` | `30d` | less than 30 days are left |

Source: `certbot-doc`, "Renewing certificates", and `_default_renewal_time` in `certbot-src`.

**Choice by itself from a pasted line:** `--force-renewal`, `--force-renew` or `--renew-by-default` → `always`. Otherwise `certbot` with `renew` → `third`. Otherwise `always`, the strictest reading. The visitor can change it, and a later edit of the cron line does not undo that choice.

### Reading the cron line

1. Trim. Take the first five fields, or one field that starts with `@`.
2. The rest is the command. Use it only for the choice above, then drop it. It is never shown, stored or shared.
3. Give the five fields to our cron code.

| Input | Result |
|---|---|
| `0 0,12 * * * root certbot renew -q` | Fields `0 0,12 * * *`, job `third` |
| `0 3 1 */2 * certbot renew --force-renewal` | Fields `0 3 1 */2 *`, job `always` |
| `@monthly /opt/renew.sh` | `@monthly`, job `always` |
| `0 0 3 1 * *` (six fields, the sixth also looks like a cron field) | Error: `This line has six time fields. A crontab uses five, without seconds.` |

Show the description from `explain(expr).description` under the field. It exposes two traps without a word from us: `*/60` in the day field reads "on the 1st of the month", and `1 */2 1` reads "on the 1st of the month, or on Monday".

### How it calculates

Constants: `DAY` = 86,400 s, `BACKDATE` = 3,600 s, `HORIZON` = 5 × 366 days, `TOLERANCE` = 10,800 s.

1. **Start.** From a date: 00:00 on that day in the rule's zone. Runs on the issue day itself do not count. From a certificate: `notBefore`. Runs in the first hour do not count.
2. **End** = start + lifetime.
3. **Renewal** = the first run that counts, is after the moment "the job renews when", and is later than the last renewal.
4. **Next certificate:** starts one hour before its renewal. Repeat from 2 until `HORIZON` after the first start.
5. **Days left** = `floor((end − renewal + TOLERANCE) / DAY)`.
6. **Too late** if the renewal is at or after the end, compared in exact seconds.

- **Why one hour:** Let's Encrypt dates a certificate back. Two live certificates began 58.5 minutes before the time in their public log stamps [M]. Without this, runs that fall exactly on a limit are judged wrongly.
- **Why a tolerance:** the same hour, a clock change of one hour and the missing second together must not turn "3 days" into "2".
- **Rules in days** do not need cron. Renewal = end − N or start + N, on the exact moment. The page says: `This assumes that your client looks at least once a day.`

**Time zone and clock changes.** Cron runs in the zone of the server. Real cron runs a job right after the change when its time is skipped in spring, and does not repeat a job with a fixed time in autumn (`cronie`, `debian-cron`). Our `nextRunEpochSeconds` drops a skipped run. For a job that runs every month or two, that would move a renewal by weeks. So:

```text
nextRun(expr, after, zone):
  wall = after, written as local time in zone          zoneOffsetMinutes()
  w    = nextRunEpochSeconds(expr, 1, wall, {timeZone: 'UTC'})
  real = w − offset in force one day before w
  if real does not show w in zone: try the offset in force at real
  if that does not either: the time was skipped; keep real (one hour later on the clock)
  repeat while real ≤ after
```

Do not change `cron-tester/engine.ts` for this. The cron tester's own answer on skipped runs is a different question.

### Which of our code it uses

| Need | Function | File |
|---|---|---|
| Check the fields, error text, description | `explain(expr, { timeZone })` | `src/lib/cron-tester/engine.ts` |
| Next runs as numbers, at most 25 a call | `nextRunEpochSeconds(expr, count, fromIso, { timeZone })` | the same |
| Zone check, offset, local time | `isValidTimeZone`, `zoneOffsetMinutes`, `wallClock` | `src/lib/cron-tester/wall-clock.ts` |
| Certificate, roles, issues | `analyzeChain(pem, now)` | `src/lib/cert-chain/engine.ts` |
| Lifetime | `notBefore`, `notAfter`, `issuer.text` of the parsed certificate | `src/lib/cert-chain/x509.ts` |

- **No second parse:** the page hands the report it already has to the check.
- **Speed:** a search over five years takes 12 to 34 ms [M]. For `always`, collect the runs once, 25 at a time, and use them for all lifetimes. My draft, which asked for one run at a time and repeated the work, took up to 0.6 s [M].
- **Load** the cron code only when a cron rule is evaluated.

### The real lifetime of a pasted certificate

`lifetime = notAfter − notBefore + 1 second`. The last second belongs to the lifetime, so a 90-day certificate from Let's Encrypt is 90 days minus one second on paper [M, two live certificates]. Within two seconds of a whole number of days, show whole days. Under 10 days, show hours if the number is not whole.

**Which certificate of a chain:** the first with the role `leaf` or `self-signed`. Order in the file does not matter, `analyzeChain` sorts it.

### Output

Order in the panel: summary, tiles, notes, runs, limits.

**Three tiles, always 90, 64 and 45 days.** A pasted certificate with another lifetime gets a fourth tile in front, `This certificate (199 days)`.

| State | When | Word | Line below |
|---|---|---|---|
| `ok` | None of the others | `In time` | `{min} to {max} days left at each renewal` or `{n} days left at each renewal` |
| `tight` | Least days left < 7, or < lifetime ÷ 6 when that is smaller | `Tight` | `Only {min} days left at the closest renewal` |
| `tight` | In time, but with another issue date it can fail (`dateDependent`) | `Tight` | `In time for this issue date, but not for every date` |
| `late` | One renewal or more at or after the end | `Too late` | `The certificate ends {n} days before the renewal on {date}` (the first such renewal; with 0: `… ends before the renewal on {date}, by a few hours`) |
| `often` | Six renewals within 7 days, or a rule in days with fewer than 1.4 days between renewals | `Too often` | `Let's Encrypt allows 5 certificates for the same names in 7 days` |
| `never` | No run in five years | `Never runs` | `This schedule has no run in the next 5 years` |

Check in the order `never`, `often`, `late`, `tight`, `ok`. Seven days is also where the decoder's own expiry colour turns [O]. Limit of five: `le-limits`.

- **`dateDependent`:** only for `third` and `30d`. True if the gap from a renewal to the run after it is longer than the time in which the job renews.
- **Colour is never alone.** The word carries the state. Use only the slab inks.

**Summary**, the one `role="status"` line:

`90 days: in time; 64 days: tight (2 days left); 45 days: too late.`

Words: `in time`, `tight (2 days left)`, `tight (depends on the issue date)`, `too late`, `too often`. When it never runs: `This rule never runs, so nothing is renewed.`

**Runs:** a table with the first six renewals for the entered lifetime. Columns `Renewal`, `Certificate ends`, `Days left`. Times as `2027-05-01 03:00 UTC`. A late one shows `16 days too late`.

**Notes**, only those that apply:

| Id | When | Text |
|---|---|---|
| `no-retry` | The run after a renewal comes at or after the end | `If one renewal fails, the next try comes after the certificate has ended (at {list} days).` |
| `date` | `dateDependent` | `A certificate issued on another day can miss its renewal with this schedule. Let the job run every day.` |
| `missed` | Pasted certificate, and its first renewal is in the past | `This rule should have replaced this certificate on {date}. If the server still uses it, the job did not run, it failed, or the server was not reloaded.` |
| `ended` | Pasted certificate has ended | `This certificate ended on {date}. The answers show what the rule does from its issue date on.` |
| `not-yet` | `notBefore` is in the future | `This certificate is not valid before {date}.` |
| `other-ca` | Issuer is not `O=Let's Encrypt` | `Let's Encrypt did not issue this certificate. The 64 and 45 days are its plan. For every public authority the limit is 100 days from 2027-03-15 and 47 days from 2029-03-15.` |
| `self-signed` | Role `self-signed` | `This certificate is self-signed. These limits do not apply to it.` (in place of `other-ca`) |
| `acme-sh` | The command contains `acme.sh` and `--cron` | `acme.sh decides itself when to renew. Use "Days after issue": 30 since version 3.1.3, 60 before.` |
| `day-step` | `*/n` with n > 31 in the day field | `*/60 in the day field does not mean every 60 days. It runs on the 1st of each month.` |

**What it cannot know**, always visible under the result, not folded away:

> **This page checks the rule, not your server.**
> - **The version of your client.** Run `certbot --version`. Certbot renews by share of the lifetime since 4.1, before that 30 days before the end.
> - **Renewal information (ARI).** Let's Encrypt can tell a client to renew earlier. Certbot asks since 4.1. Then the real date can be earlier than here.
> - **Whether the job runs at all.** Look at `systemctl list-timers` or the log of cron.
> - **Whether the web server loads the new file.** A renewed certificate on disk changes nothing until a reload. Use `--deploy-hook`.

### Errors

Shown after about 600 ms without typing, on leaving the field or on Enter. They name the field.

| Input | Text |
|---|---|
| No date | `Enter the day the certificate was issued.` |
| `2027-02-30` | `There is no 30 February 2027.` (the browser's date field blocks this; the engine still checks, for links) |
| Lifetime 0, 1.5, 399 or text | `Enter a lifetime between 1 and 398 whole days.` |
| N is 0, negative, 1.5 or text | `Enter a whole number of days, 1 or more.` |
| N > 397 | `Enter at most 397 days.` |
| Empty cron line | `Enter a cron line, for example 0 3 1 * *.` |
| `0 3 1 */2` | The text of `explain().error`: `Expected 5 fields … found 4.` |
| `0 25 * * *` | `explain().error`: `Value out of range in the hour field: allowed 0–23.` |
| `# 0 3 1 * *` | `This line is a comment, so cron ignores it. Remove the #.` |
| `MAILTO=x`, `PATH=…` | `This is a setting, not a schedule. Paste the line with the five time fields.` |
| `@reboot` | `@reboot runs only when the server starts, so there is no date to check.` |
| `*-*-* 03:00:00` | `This looks like a systemd timer. Write the same time as a cron line, for example 0 3 * * *.` |
| Unknown zone | `explain().error` for the zone |
| No certificate in the text | The decoder's own message, and here `Paste a certificate above first.` |
| Only a root or intermediate | `This is the certificate of an authority, not of a server. Paste the first certificate of your fullchain.pem.` |

A private key above the certificate: as today. The decoder ignores it and warns, and the check uses the certificate.

### Reference cases

"Job" is what each run does. Negative numbers are days after the end. Each cell gives the state, then the least and most days left over five years. In brackets: the first late renewal. The last column lists the first renewals at 64 days, in the rule's zone, with the days left.

| Case | Issued | Rule | Job, zone | 90 days | 64 days | 45 days | `no-retry` at | First renewals at 64 |
|---|---|---|---|---|---|---|---|---|
| R1 | 2027-03-01 | `0 3 1 */2 *` | `always`, UTC | in time 28 to 31 | tight 2 to 5 | too late -17 to -14 (2027-05-01: -16) | 90, 64, 45 | 2027-05-01 03:00 (3), 2027-07-01 03:00 (3), 2027-09-01 03:00 (2) |
| R2 | 2027-03-01 | `0 3 1 * *` | `always`, UTC | in time 59 to 62 | in time 33 to 36 | in time 14 to 17 | 45 | 2027-04-01 03:00 (33), 2027-05-01 03:00 (34), 2027-06-01 03:00 (33) |
| R3 | 2027-03-01 | `0 0,12 * * *` | `third`, UTC | in time 29 to 30 | in time 21 | in time 14 to 15 | – | 2027-04-13 00:00 (21), 2027-05-26 00:00 (21), 2027-07-08 00:00 (21) |
| R4 | 2027-03-01 | `0 0,12 * * *` | `30d`, UTC | in time 29 to 30 | in time 29 to 30 | in time 29 to 30 | – | 2027-04-04 12:00 (29), 2027-05-08 12:00 (30), 2027-06-11 12:00 (30) |
| R5 | 2027-03-01 | `0 3 1 * *` | `third`, UTC | too late 0 to 30 (2029-04-01: 0) | tight 2 to 5, date | too late -15 to 15 (2028-04-01: -15) | 90, 64, 45 | 2027-05-01 03:00 (3), 2027-07-01 03:00 (3), 2027-09-01 03:00 (2) |
| R6 | 2027-03-20 | `0 3 1 * *` | `third`, UTC | too late 0 to 30 (2030-04-01: 0) | too late -9 to 5 (2027-06-01: -9) | too late -15 to 15 (2028-04-01: -15) | 90, 64, 45 | 2027-06-01 03:00 (-9), 2027-08-01 03:00 (3), 2027-10-01 03:00 (3) |
| R7 | 2027-03-01 | `0 3 1 */3 *` | `always`, UTC | too late -2 to 59 (2027-07-01: -1) | too late -28 to 33 (2027-07-01: -27) | too late -47 to 14 (2027-07-01: -46) | 90, 64, 45 | 2027-04-01 03:00 (33), 2027-07-01 03:00 (-27), 2027-10-01 03:00 (-28) |
| R8 | 2027-03-01 | `0 3 */60 * *` | `always`, UTC | in time 59 to 62 | in time 33 to 36 | in time 14 to 17 | 45 | 2027-04-01 03:00 (33), 2027-05-01 03:00 (34), 2027-06-01 03:00 (33) |
| R9 | 2027-03-01 | `0 3 31 */2 *` | `always`, UTC | too late -94 to 60 (2028-01-31: -94) | too late -120 to 34 (2028-01-31: -120) | too late -139 to 15 (2027-05-31: -16) | 90, 64, 45 | 2027-03-31 03:00 (34), 2027-05-31 03:00 (3), 2027-07-31 03:00 (3) |
| R10 | 2027-03-01 | `0 3 30 * *` | `always`, UTC | in time 30 to 61 | tight 4 to 35 | too late -15 to 16 (2028-03-30: -15) | 90, 64, 45 | 2027-03-30 03:00 (35), 2027-04-30 03:00 (33), 2027-05-30 03:00 (34) |
| R11 | 2027-03-01 | `0 3 31 2 *` | `always`, UTC | never runs | never runs | never runs | – | none |
| R12 | 2027-03-01 | `0 3 29 2 *` | `always`, UTC | too late -1371 to -275 (2028-02-29: -275) | too late -1397 to -301 (2028-02-29: -301) | too late -1416 to -320 (2028-02-29: -320) | 90, 64, 45 | 2028-02-29 03:00 (-301), 2032-02-29 03:00 (-1397) |
| R13 | 2027-02-28 | `30 2 28 * *` | `always`, Europe/Berlin | in time 59 to 62 | in time 33 to 36 | in time 14 to 17 | 45 | 2027-03-28 03:30 (36), 2027-04-28 02:30 (33), 2027-05-28 02:30 (34) |
| R14 | 2027-09-01 | `0 3 1 */2 *` | `always`, Europe/Berlin | in time 28 to 31 | tight 2 to 5 | too late -17 to -14 (2027-11-01: -17) | 90, 64, 45 | 2027-11-01 03:00 (2), 2028-01-01 03:00 (3), 2028-03-01 03:00 (4) |
| R15 | 2027-02-14 | `30 2 14 * *` | `always`, America/New_York | in time 59 to 62 | in time 33 to 36 | in time 14 to 17 | 45 | 2027-03-14 03:30 (36), 2027-04-14 02:30 (33), 2027-05-14 02:30 (34) |
| R16 | 2027-03-01 | `0 3 * * *` | `always`, UTC | too often | too often | too often | – | 2027-03-02 03:00, 2027-03-03 03:00, 2027-03-04 03:00 |
| R17 | 2027-03-01 | `0 3 1 */2 1` | `always`, UTC | in time 52 to 89 | in time 26 to 63 | in time 7 to 44 | 45 | 2027-03-08 03:00 (57), 2027-03-15 03:00 (57), 2027-03-22 03:00 (57) |
| R18 | 2027-03-01 | `0 3 1 */2 *` | `third`, UTC | too late -30 to 30 (2029-05-01: -30) | tight 2 to 5, date | too late -17 to -14 (2027-05-01: -16) | 90, 64, 45 | 2027-05-01 03:00 (3), 2027-07-01 03:00 (3), 2027-09-01 03:00 (2) |
| R19 | 2027-03-20 | `0 3 1 */2 *` | `third`, UTC | too late -30 to 30 (2027-07-01: -13) | too late -39 to 5 (2027-07-01: -39) | too late -17 to 3 (2027-07-01: -16) | 90, 64, 45 | 2027-07-01 03:00 (-39), 2027-09-01 03:00 (2), 2027-11-01 03:00 (3) |
| R20 | 2027-03-01 | `0 3 1 1 *` | `always`, UTC | too late -276 to -216 (2028-01-01: -216) | too late -302 to -242 (2028-01-01: -242) | too late -321 to -261 (2028-01-01: -261) | 90, 64, 45 | 2028-01-01 03:00 (-242), 2029-01-01 03:00 (-302), 2030-01-01 03:00 (-301) |
| R21 | 2027-03-01 | `0 3 * * 1` | `third`, UTC | in time 27 | in time 15 | in time 10 | – | 2027-04-19 03:00 (15), 2027-06-07 03:00 (15), 2027-07-26 03:00 (15) |
| R22 | `BADSSL_WILDCARD_LEAF` | `0 3 1 */2 *` | `always`, UTC | in time 28 to 55 | tight 2 to 29 | too late -17 to 10 (2026-11-01: -16) | 90, 64, 45 | 2026-09-01 03:00 (29), 2026-11-01 03:00 (3), 2027-01-01 03:00 (3) |
| R23 | 2027-02-10 | `0 3 1 */2 *` | `always`, UTC | in time 28 to 71 | tight 2 to 45 | too late -17 to 26 (2027-05-01: -16) | 90, 64, 45 | 2027-03-01 03:00 (45), 2027-05-01 03:00 (3), 2027-07-01 03:00 (3) |
| R24 | 2027-03-01 | `0 3 1 */2 *` | `30d`, UTC | too late -30 to 30 (2029-05-01: -30) | tight 2 to 5, date | too late -17 to -14 (2027-05-01: -16) | 90, 64, 45 | 2027-05-01 03:00 (3), 2027-07-01 03:00 (3), 2027-09-01 03:00 (2) |
| R25 | 2027-03-01 | `0 3 1,15 * *` | `third`, UTC | in time 14 to 30 | in time 16 to 20 | too late 0 to 15 (2029-04-01: 0) | 90, 45 | 2027-04-15 03:00 (19), 2027-06-01 03:00 (17), 2027-07-15 03:00 (20) |
| R26 | `BADSSL_WILDCARD_LEAF` | `0 0,12 * * *` | `third`, UTC | in time 29 to 30 | in time 20 to 21 | in time 14 to 15 | – | 2026-09-10 00:00 (20), 2026-10-23 00:00 (21), 2026-12-05 00:00 (21) |
| A1 | 2027-03-01 | 1 day after issue | – | too often | too often | too often | – | 2027-03-02 00:00 |
| A30 | 2027-03-01 | 30 days after issue | – | in time 60 | in time 34 | in time 15 | – | 2027-03-31 00:00 (34) |
| A55 | 2027-03-01 | 55 days after issue | – | in time 35 | in time 9 | too late -10 (2027-04-25: -10) | – | 2027-04-25 00:00 (9) |
| A60 | 2027-03-01 | 60 days after issue | – | in time 30 | tight 4 | too late -15 (2027-04-30: -15) | – | 2027-04-30 00:00 (4) |
| A64 | 2027-03-01 | 64 days after issue | – | in time 26 | too late 0 (2027-05-04: 0) | too late -19 (2027-05-04: -19) | – | 2027-05-04 00:00 (0) |
| A83 | 2027-03-01 | 83 days after issue | – | in time 7 | too late -19 (2027-05-23: -19) | too late -38 (2027-05-23: -38) | – | 2027-05-23 00:00 (-19) |
| B5 | 2027-03-01 | 5 days before the end | – | tight 5 | tight 5 | tight 5 | – | 2027-04-29 00:00 (5) |
| B30 | 2027-03-01 | 30 days before the end | – | in time 30 | in time 30 | in time 30 | – | 2027-04-04 00:00 (30) |
| B45 | 2027-03-01 | 45 days before the end | – | in time 45 | in time 45 | too often | – | 2027-03-20 00:00 (45) |
| B60 | 2027-03-01 | 60 days before the end | – | in time 60 | in time 60 | too often | – | 2027-03-05 00:00 (60) |
| B83 | 2027-03-01 | 83 days before the end | – | in time 83 | too often | too often | – | 2027-02-10 00:00 |

- **"date"** after `tight` means `dateDependent`.
- **R8 to R12** are the impossible and misleading dates: `*/60`, day 31, day 30, 31 February, 29 February.
- **R13 and R15** are skipped by the spring clock change, and run at 03:30 that day. R14 crosses the autumn change.
- **Two calculations:** one on our own `nextRunEpochSeconds`, one in Python with its own calendar, cron reader and clock-change rules. They share no code.

**Lifetimes outside the three tiles**

| Case | Start | Lifetime | Rule | Expected |
|---|---|---|---|---|
| S1 | date 2027-03-01 | 160 hours, Let's Encrypt's six-day certificate | `0 0,12 * * *`, `third`, UTC | in time, first renewal 2027-03-04 12:00 with 3 days left |
| S2 | fixture `DEMO_LEAF` | 1,826 days | 30 days before the end | in time, 2031-05-02, 30 days left |
| S3 | fixture `BADSSL_EXPIRED_LEAF` | 4 days | `0 0,12 * * *`, `third`, UTC | in time, 1 to 2 days left, first renewal 2015-04-11 12:00 |

**Pasted certificates** (fixtures in `src/lib/cert-chain/fixtures.ts`; `now` is given to the function)

| Case | Input | `now` (UTC) | Rule | Expected besides the tiles |
|---|---|---|---|---|
| C1 | `BADSSL_WILDCARD_LEAF`, a real Let's Encrypt certificate, 2026-07-28 20:03:02 to 2026-10-26 20:03:01 | 2026-08-15 00:00 | R22 | Lifetime 90 days. Tiles of R22. No `missed` |
| C2 | the same | 2026-10-01 00:00 | R22 | `missed`, 2026-09-01 |
| C3 | the same | 2027-01-01 00:00 | R22 | `ended`, 2026-10-26, and `missed`, 2026-09-01 |
| C4 | the same | 2026-09-20 00:00 | R26 | No `missed`. First renewal 2026-09-27 00:00, 29 days left |
| C5 | `DEMO_CHAIN_ROOT_FIRST` | 2027-01-01 00:00 | 30 days before the end | Uses the leaf, 1,826 days. Result of S2. `other-ca` |
| C6 | `DEMO_ROOT` or `LE_R11_CHAIN` | any | any | Error "certificate of an authority" |
| C7 | `BADSSL_SELF_SIGNED_LEAF` | 2027-01-01 00:00 | 30 days before the end | 730 days, renewal 2028-06-27, `self-signed` |
| C8 | `DEMO_LEAF_NOT_YET_VALID` | 2027-01-01 00:00 | 60 days after issue | 366 days, renewal 2028-03-01, 306 days left, `not-yet`, `other-ca` |
| C9 | `KEY_AND_CERT` | 2027-01-01 00:00 | 30 days before the end | As S2. The key is ignored |
| C10 | `hello` | any | any | Error "No certificate found" |
| C11 | `DEMO_LEAF` + `BADSSL_WILDCARD_LEAF` in one text | 2027-01-01 00:00 | any | Uses the one with the role `leaf` |

**Sources for the expected results:** the calendar for the days; `certbot-doc` and `certbot-src` for `third` and `30d`; `cronie` and `debian-cron` for R13 and R15; `le-limits` for `often`.

**Two cases worth reading:**

- **R5 against R6.** Once a month with `certbot renew` looks fine at 64 days for a certificate of 1 March. One of 20 March is 9 days late. This is why `dateDependent` exists.
- **R25.** Twice a month at 45 days fails twice in five years, on 1 April 2029 and 2031, each time by less than a day. A check over one year would call it safe.

### The example at the start

| Field | Value |
|---|---|
| Start | `From a date`, 2027-03-01, 64 days |
| Rule | `0 3 1 */2 *`, UTC, `Requests a new certificate at every run` |
| Summary | `90 days: in time; 64 days: tight (2 days left); 45 days: too late.` |

This is R1. "From a date" reads **no clock at all**, so the server renders the result into the page and every build is the same. Only "From the certificate above" needs the time of day, and that result is never server-rendered. The decoder's own results stay as they are, not server-rendered.

**Four example chips:** `Every two months` (R1), `certbot renew twice a day` (R3), `60 days after issue` (A60), `30 days before the end` (B30).

### Keyboard and phone

Built from the playground kit, as CLAUDE.md asks.

- **While typing:** 130 to 220 ms after the last key. The hint is the standard line, "Results update as you type — press Enter to run now."
- **Enter** in any field runs at once (`wireRunKeys`, `enter: 'run'`). Ctrl or Cmd with Enter also closes the keyboard on a phone.
- **Tab order:** start chips, their fields, rule chips, their fields, result, copy buttons. Chips are buttons with `aria-pressed`.
- **Fields of the chip that is not chosen** are `hidden`, so Tab skips them.
- **Errors** are tied to the field with `aria-describedby` and `aria-invalid`. Only the summary is a live region.
- **Phone:** tiles stack below 480px. Each table row becomes three lines with its label. Touch targets 44px. No sideways scrolling at 320px. `inputmode="numeric"` for days; no automatic capitals or corrections in the cron field.
- **Copy all** gives the summary, rule, zone, tiles and the six renewals as plain text.

### Privacy and the share link

- **Nothing is sent.** No request carries a field of this panel, at any time.
- **The address bar never changes**, not while typing and not on a click. `Copy link` puts a link on the clipboard and nothing else. That is stricter than our other tools, because this page promises it.
- **Nothing is stored.** No last input and no snapshot of this panel. The decoder's snapshots keep holding only what they hold today.

**A link may contain**, in the part after `#`:

| Key | Value | Example |
|---|---|---|
| `renew` | `1` | `1` |
| `d` | Issue day in the rule's zone | `2027-03-01` |
| `l` | Lifetime in days | `64` |
| `r` | `cron`, `before` or `after` | `cron` |
| `c` | The five fields, never the command | `0 3 1 */2 *` |
| `z`, `j` | Zone and job | `UTC`, `always` |
| `n` | Days | `30` |

**Never in a link:** the certificate, names, issuer, serial number, fingerprint, the time of issue or the command.

- From a pasted certificate, the link holds only the day and the lifetime. Opened elsewhere it works as "From a date", so the first row can differ by a day.
- The button says `Copy link`. Its caption: `The link holds the dates and the rule, never the certificate.`
- The line "No share links on this tool — inputs may be secrets." becomes `The certificate is never put into a link.` The comment at the end of the component changes too.
- **Opening a link:** check every value like typed input. At most 300 characters. If one is wrong, show the example and `This link is not complete.` Text from a link passes `escapeHtml`.

**Test for it:** open the page, paste a certificate with a marker word in the cron command, use every button, and record all requests and the address. No marker and no change of the address. Block the three measuring hosts.

### Size

- **Budget:** under 10 KB compressed for everything new, including texts and styles.
- **Measured:** the calculation alone is 1.2 KB compressed in my draft. The cron code is 4.2 KB compressed [M], and the site already ships it for the cron tester.
- **Estimate for the total:** 6 to 8 KB, plus the cron code on first use [E].

### Order of building

1. `renewal.ts` with all cases above as tests (Soo-ah Han).
2. `renewal-render.ts` and the server-rendered example. Its text must equal R1.
3. The panel, with the kit (Mia Torres).
4. The privacy test and a run at 320px.

---

## 4. Facts for the post on 64-day certificates

All read on 2027-01-01. Short names are in section 5.

### The dates

| # | Statement | Source |
|---|---|---|
| F1 | From 10 February 2027, certificates from Let's Encrypt last 64 days by default. It applies to each certificate issued or renewed from that day on. | `le-64` |
| F2 | Shorter lifetimes of 45 or 6 days can be chosen. The announcement names no way to keep 90. | `le-64` |
| F3 | Let's Encrypt expects the last 90-day certificate to end on 11 May 2027. (10 February plus 90 days is 11 May [M].) | `le-64` |
| F4 | Valid certificates are not revoked for this. A 90-day certificate runs to its end. | `le-64` |
| F5 | The test environment was to switch on 14 October 2026. | `le-64` |
| F6 | Today the default profile, `classic`, still shows 90 days and 30 days of reuse. | `le-profiles` |
| F7 | The `tlsserver` profile has 45 days today; the plan was 13 May 2026. The `shortlived` profile has 160 hours. | `le-profiles`, `le-45` |
| F8 | On 16 February 2028 the default becomes 45 days. The newer announcement says only "in 2028". | `le-45`, `le-64` |
| F9 | Rate limits do not change. Five certificates for the same set of names in 7 days; one more every 34 hours. | `le-64`, `le-limits` |
| F10 | Let's Encrypt stopped its e-mails about ending certificates on 4 June 2025. | `le-mail` |

### When to renew

| # | Statement | Source |
|---|---|---|
| F11 | Let's Encrypt's advice for fixed rules: renew at about two thirds of the lifetime. At 64 days that is after about 42 days, with about 21 left [M]. | `le-64` |
| F12 | It names 83, 80 and 60 as numbers to look for in cron jobs, scripts and runbooks. | `le-64` |
| F13 | As a fallback to ARI: a third of the lifetime left, and half for lifetimes under 10 days. | `le-guide` |
| F14 | ARI is RFC 9773. The server suggests a time window, and the client picks a moment in it. | `rfc9773`, 4.2 |
| F15 | Let's Encrypt advises asking for ARI at least twice a day. | `le-guide` |
| F16 | With automatic renewal and a client that supports ARI you "should be all set". | `le-64` |
| F17 | Renewals through ARI are exempt from the rate limits. | `le-limits` |

### Reuse of checks

| # | Statement | Source |
|---|---|---|
| F18 | A successful check of a domain can be reused for 30 days now, for 10 days from 10 February 2027, and for 7 hours from 16 February 2028. | `le-64`, `le-45` |
| F19 | Only clients built to rely on reuse have to change. | `le-64` |

**What follows [O]:** nearly every renewal will check the domain again. A DNS key or a port 80 that broke weeks ago shows at the next renewal. Say it as our conclusion, not as theirs.

### What the clients do by default

| Client | Without your own setting | Since | At 64 days [M] | At 45 days [M] | Source |
|---|---|---|---|---|---|
| Certbot 4.1+ | A third of the lifetime left; half under 10 days | 4.1.0, 2025-06-10. The changelog names 4.0.0, but that version still used 30 days: pull request 10306, and a test in Debian 13 in `docs/qa/growth-2027-01/content-daniel-okafor.md` [M] | About 21 days left | About 15 left | `certbot-log`, `certbot-src` |
| Certbot 4.1+ | Also asks ARI | 4.1.0, 2025-06-10 | ARI decides | ARI decides | `certbot-log` |
| Certbot 4.0 or older | 30 days before the end | – | 30 left, renews after 34 days | 30 left, renews after 15 days | `certbot-doc` |
| acme.sh 3.1.4+ | ARI first, otherwise 30 days | 3.1.4, 2026-07-17 | ARI decides | ARI decides | `acmesh-rel` |
| acme.sh 3.1.3 | 30 days after issue, minus one day | 3.1.3, 2026-04-28 | 35 left | 16 left | `acmesh-src` |
| acme.sh up to 3.1.2 | 60 days after issue, minus one day | – | **5 left** | **14 days too late** | `acmesh-src` |
| lego 5 | A third left; half for short ones | 5.0.0, 2026-05-11 | About 21 left | About 15 left | `lego-src` |
| lego 4 | 30 days before the end; `--dynamic` from 4.25.0 | – | 30 left | 30 left | `lego-src`, `lego-log` |
| Caddy (CertMagic) | ARI, otherwise a third left | ARI: CertMagic 0.21.0, 2024-05-07 | About 21 left | About 15 left | `certmagic` |
| cert-manager | Two thirds of the lifetime | not found | About 21 left | About 15 left | `cert-manager` |
| Traefik | 30 days before the end (`certificatesDuration` 2160) | not found | 30 left | 30 left | `traefik` |
| win-acme | 55 days after issue; ARI can make it earlier; always when under 7 days are left | not found | 9 left | Renews through the 7-day rule | `win-acme` |
| dehydrated | 32 days before the end | not found | 32 left | 32 left | `dehydrated` |

- **Certbot in distributions [M]:** Debian 13 has 4.0.0, Debian 12 has 2.1.0. Ubuntu 22.04 has 1.21.0, 24.04 has 2.9.0, 26.04 has 4.0.0. None of these five asks ARI. (`debian`, `ubuntu`)
- **How often:** Debian's package runs Certbot twice a day, by timer or cron. Certbot's manual gives a cron line for 00:00 and 12:00. (`debian`, `certbot-doc`)
- **A fixed `renew_before_expiry`** overrides Certbot's own rule, but an earlier ARI answer wins. (`certbot-log`, 4.1.0)

### The industry limits

| # | Statement | Source |
|---|---|---|
| F20 | For every public authority: at most 200 days from 15 March 2026, 100 from 15 March 2027, 47 from 15 March 2029. | `cabf-br`, 6.3.2 |
| F21 | Reuse of domain checks: 200, 100 and 10 days from the same three dates. | `cabf-br`, 4.2.1 |
| F22 | The steps come from ballot SC-081v3. | `cabf-081` |
| F23 | DigiCert issues at most 199 days since 24 February 2026, and plans 99 days from early 2027 and 46 from early 2029. | `digicert` |

### Numbers ready for the post

| Rule | 90 | 64 | 45 | Case |
|---|---|---|---|---|
| `0 3 1 */2 *`, forced | 28 to 31 days left | 2 to 5 left | 14 to 17 too late | R1 |
| `0 3 1 * *`, forced | 59 to 62 | 33 to 36 | 14 to 17 left | R2 |
| `certbot renew` twice a day | 29 to 30 | 21 | 14 to 15 | R3 |
| 60 days after issue | 30 | 4 | 15 too late | A60 |
| 83 days after issue | 7 | 19 too late | 38 too late | A83 |
| `0 3 1 */3 *`, forced | up to 2 too late | up to 28 too late | up to 47 too late | R7 |

**For the forum question** (`forum`): a job that runs `certbot renew` twice a day needs no new time. Check the version instead.

### Often repeated, not confirmed

Do not print these as facts.

1. **"Everybody must change something before 10 February."** The announcement says the opposite for automatic renewal with ARI.
2. **"You need ARI."** It is advised. A rule by share of the lifetime works too (`le-45`).
3. **"The industry rules force 64 days."** The limit from March 2027 is 100. 64 is Let's Encrypt's own step.
4. **"64 was chosen so that renewal after 60 days still works."** One forum member says so. I found nothing from Let's Encrypt.
5. **"Certbot renews 30 days before the end."** True only up to 4.0.0.
6. **"Certbot users are safe."** Not with `--force-renewal` on fixed dates, a job that runs rarely, or no job.
7. **"You can keep 90 days with a profile."** I found no such profile, and no sentence that rules one out.
8. **"The new DNS-PERSIST-01 check is available at Let's Encrypt."** Expected for 2026 in `le-45`. I found no start notice.
9. **The switch of the test environment on 14 October 2026.** Announced. I did not request a test certificate.
10. **The article on xenospectrum.com** named in the research. The site refused the request (403), so nothing here rests on it.

---

## 5. Sources

| Name | Address |
|---|---|
| `le-64` | https://letsencrypt.org/2026/10/07/64-day-certs |
| `le-45` | https://letsencrypt.org/2025/12/02/from-90-to-45 |
| `le-profiles` | https://letsencrypt.org/docs/profiles/ |
| `le-guide` | https://letsencrypt.org/docs/integration-guide/ |
| `le-limits` | https://letsencrypt.org/docs/rate-limits/ |
| `le-mail` | https://letsencrypt.org/2025/01/22/ending-expiration-emails/ |
| `rfc9773` | https://www.rfc-editor.org/rfc/rfc9773.txt |
| `cabf-br` | https://cabforum.org/working-groups/server/baseline-requirements/requirements/ |
| `cabf-081` | https://cabforum.org/2025/04/11/ballot-sc081v3-introduce-schedule-of-reducing-validity-and-data-reuse-periods/ |
| `digicert` | https://knowledge.digicert.com/alerts/public-tls-certificates-199-day-validity |
| `certbot-doc` | https://eff-certbot.readthedocs.io/en/stable/using.html |
| `certbot-log` | https://raw.githubusercontent.com/certbot/certbot/main/certbot/CHANGELOG.md |
| `certbot-src` | https://raw.githubusercontent.com/certbot/certbot/main/certbot/src/certbot/_internal/renewal.py |
| `acmesh-rel` | https://github.com/acmesh-official/acme.sh/releases |
| `acmesh-src` | https://raw.githubusercontent.com/acmesh-official/acme.sh/3.1.3/acme.sh and https://raw.githubusercontent.com/acmesh-official/acme.sh/3.1.2/acme.sh |
| `lego-src` | https://raw.githubusercontent.com/go-acme/lego/v5.0.0/cmd/internal/flags/flags.go and https://raw.githubusercontent.com/go-acme/lego/v4.35.2/cmd/cmd_renew.go |
| `lego-log` | https://raw.githubusercontent.com/go-acme/lego/main/CHANGELOG.md |
| `certmagic` | https://raw.githubusercontent.com/caddyserver/certmagic/master/maintain.go and https://github.com/caddyserver/certmagic/releases |
| `cert-manager` | https://cert-manager.io/docs/usage/certificate/ |
| `traefik` | https://doc.traefik.io/traefik/reference/install-configuration/tls/certificate-resolvers/acme/ |
| `win-acme` | https://www.win-acme.com/reference/settings |
| `dehydrated` | https://raw.githubusercontent.com/dehydrated-io/dehydrated/master/docs/examples/config |
| `debian` | https://deb.debian.org/debian/pool/main/p/python-certbot/ |
| `ubuntu` | https://packages.ubuntu.com/search?keywords=certbot&searchon=names&exact=1&suite=all&section=all |
| `forum` | https://community.letsencrypt.org/t/when-certificates-expire-in-64-days-how-and-when-to-change-the-cron-job/252017 |
| `cronie` | https://man7.org/linux/man-pages/man8/cron.8.html |
| `debian-cron` | https://manpages.debian.org/stable/cron/cron.8.en.html |
| `umask2` | https://man7.org/linux/man-pages/man2/umask.2.html |
| `openssh` | https://raw.githubusercontent.com/openssh/openssh-portable/master/authfile.c |
| `posix-umask` | https://pubs.opengroup.org/onlinepubs/9799919799/utilities/umask.html |
| `sd-service` | https://man7.org/linux/man-pages/man5/systemd.service.5.html |
| `gh-expr` | https://docs.github.com/en/actions/reference/workflows-and-actions/expressions |
| `gh-syntax` | https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax |
| `gh-parser` | https://github.com/actions/languageservices/blob/main/workflow-parser/src/model/converter/if-condition.ts (I ran the published package `@actions/workflow-parser` 0.3.62) |

---

## 6. Decisions and open points

**Decided here [O]**

1. The cron rule asks what the job does. Without it, `certbot renew` and a forced renewal get the same wrong answer.
2. An unknown command counts as "renews at every run".
3. "Tight" begins below 7 days.
4. Each new certificate starts one hour before its renewal.
5. A run skipped by a clock change happens an hour later, as on a real server.
6. The check looks five years ahead.
7. The share link never touches the address bar and holds the issue day, not the time.
8. The umask gets no link of its own. The way back uses the matrix.
9. No umask is suggested for a mode that everybody can write to.
10. In the expression tester, `truthy` stays the condition alone, and `stepRuns` is the decision.
11. An unknown name or function in an `if:` is refused too. EX1 speaks only of a broken `if:`, but the planned FAQ text needs it.

**Uncertain**

- **Real file permissions** under a umask, and every systemd statement: from the documentation, not from a run.
- **Other certificate authorities** may not date back by an hour. A result exactly on a limit can then differ by one run.
- **Random delays** in timers (up to 12 hours in Debian's package) are not counted.
- **`secrets` in an `if:`** is refused by GitHub's parser as well [M]. Our tool says nothing about it. Not in this set of repairs.
- **The client table ages fast.** Check it again on the day the post goes out.
