# Texts to change: one list for the writers

2 January 2027, Daniel Brooks. Collected from every `docs/qa/growth-2027-01/build-*.md` and the three spec files, and compared with the files as they are now. Where this list and an older one differ, this one counts.

- **New English text stands in quotation marks or in a block.** Everything around it stays word for word.
- **FAQ:** line N in `src/data/tool-faqs/en.ts` is line N − 6 in `de.ts`, `es.ts`, `fr.ts` and `pt-br.ts`. Answers are plain text without links. A new question stands **last** in the list of its tool, in all five files.
- **No existing question, title, description, heading or address changes.**
- Before you enter a text, try the sentence in the tool (dev server, port 4321). If the tool behaves differently, tell Daniel Brooks.

## 1. FAQ in five languages. Owner: Julien Moreau

| # | Line in `en.ts` | Change | Because of |
|---|---|---|---|
| F1 | 39, Actions validator | Text F2 in [spec.md, 4.8](spec.md#48-rank-8-the-20-phrases). From "The security checks cover" on, today's words stay | rank 8, rank 12 |
| F2 | 40, Actions validator | Last sentence: "But “Copy link” puts the whole workflow into the link: anyone with that link can read it." | Address bar |
| F3 | 53, cron tester | Last sentence: "When the clocks go forward, the tool skips a time that does not exist. When they go back, one hour happens twice: a job whose minute or hour field starts with *, such as 0 * * * *, runs in both hours, and a job with a fixed time, such as 30 1 * * *, runs once. That is the rule of cronie, a common Linux cron. Other cron programs can differ, so the tool warns you when a change is close." | Cron repair |
| F4 | 69, cron to systemd | Full answer below the table | CS3 |
| F5 | 103, LogQL helper | "shapes like rate(), count_over_time(), sum by (…)" becomes "shapes like rate(), sum by (…)", and after that sentence comes: "count_over_time() translates too, but under another name: increase()." | LP2 |
| F6 | 104, LogQL helper | Full answer below the table. `topk` is **not** in it: the helper refuses it | LP2 |
| F7 | 126, subnet calculator | Text F7 in spec.md, 4.8 | rank 7, rank 8 |
| F8 | 156, CIDR checker | "Blank lines, lines starting with # and a comment after an entry (a space, then #) are ignored, so you can paste a commented config block directly." | CIDR-1 |
| F9 | 203, JWT decoder | "is the instant after which the token must be rejected" becomes "is the instant from which on the token must be rejected" | JWT-1 |
| F10 | 207, JWT decoder | Text F6 in spec.md, 4.8 | JWT-1, rank 8 |
| F11 | 221, timestamp converter | "Enter any human-readable or ISO 8601 date string" becomes "Enter an ISO 8601 date or another date with a year" | TS1 |
| F12 | 262, expression tester | " or if: always-deploy" goes | EX1 |
| F13 | 264, expression tester | The text under "Blog N4: the FAQ answer" in [spec-pipelines-renewal.md](spec-pipelines-renewal.md) | N2, N4 |
| F14 | 307, Alertmanager tester | "(or a full alertmanager.yml — only its route block is read)" becomes "(or a full alertmanager.yml: the tester walks its route block and checks that the receivers and time intervals it names exist)" | B8 |
| F15 | 431, certificate decoder | Full answer below the table | rank 17 |
| F16 | new, JSON/YAML converter | Question 1 and text F1 in spec.md, 4.8 | rank 8 |
| F17 | new, chmod calculator | Question 15 and text F3 in spec.md, 4.8 | rank 8 |
| F18 | new, env checker | Question 17 and text F4 in spec.md, 4.8 | rank 8 |
| F19 | new, VRAM calculator | Question 20 and text F5 in spec.md, 4.8 | rank 8 |
| F20 | new, certificate decoder | Below the table | rank 14 |
| F21 | new, Base64 tool | Below the table | rank 20 |

**F4**

> A few cron behaviours have no direct OnCalendar= analogue and surface as migration notes instead — non-standard or vendor cron extensions, MAILTO email-on-output (use journald or an OnFailure= handler), and assignments with quotes or in a line that needs a shell. The converter flags these so nothing silently changes meaning. Simple assignments in front of the command, such as FOO=bar, are moved to Environment= for you.

**F6**

> Label matchers ({app="checkout", env=~"prod|stage"}), the range functions rate, increase, sum_over_time and avg_over_time, the aggregations sum, avg, max, min and count with by/without grouping, and threshold comparisons all share near-identical syntax. The helper maps these directly and leaves your label names and durations untouched. One function changes its name: count_over_time in LogQL counts log lines, so in PromQL it becomes increase().

Try every function of this sentence in both directions first. What the helper refuses goes out of the sentence.

**F15**, from "and every current client" to the end of that sentence:

> and current browsers, Go and curl require the hostname to appear in the subjectAltName extension instead. For them a certificate with a perfect CN and no SAN matches nothing at all, and Chrome shows NET::ERR_CERT_COMMON_NAME_INVALID. Node.js and Java still fall back to the CN, so the same certificate can work in one program and fail in another.

"but it is decoration" becomes "but for browsers it is decoration".

**F20**

> Q: Will my renewal job still be in time with 64-day certificates?
>
> A: Open the renewal check below the decoder and enter your cron line, or the number of days before the end at which your client renews. It shows for lifetimes of 90, 64 and 45 days whether each renewal comes in time, and the first date that is too late. Let's Encrypt moves its default certificates to 64 days on 10 February 2027. The check runs in your browser, and its link holds only the start day, the lifetime and the rule, never the certificate.

**F21**

> Q: Can I decode a whole Kubernetes Secret?
>
> A: Yes. Switch to Decode and paste the manifest, as YAML or JSON. Every key is decoded, values stay hidden until you press Show, and a value that Kubernetes would refuse is named with the byte where the error is. A Secret is never saved and never put into a link.

## 2. English tool pages. Owner: Hannah Weiss. Their translations: one person for each language, see decisions.md

| # | Place | Change |
|---|---|---|
| P1 | `src/pages/json-yaml-converter.astro`, lede | spec.md 4.8, row 3 |
| P2 | `src/pages/jq-playground.astro`, table | spec.md 4.8, rows 4 and 5 |
| P3 | `src/pages/certificate-decoder.astro`, table, `:246`, `:247` | spec.md 4.8, rows 6, 7 and 8. Compare the two messages with `spec-containers-names.md`, 4.1 |
| P4 | The same page | Two or three sentences on the renewal check and on the messages of the five clients, in the page's own voice. Nothing on the page mentions them today |
| P5 | `src/pages/base64-encoder-decoder.astro` | One or two sentences on reading a whole Kubernetes Secret |
| P6 | `src/pages/chmod-calculator.astro` | One or two sentences on the umask part |
| P7 | `src/pages/subnet-splitter.astro` | One sentence on the `cidrsubnet()` line |
| P8 | `src/pages/gitlab-ci-validator.astro:97` | spec.md 4.8, row 12 |
| P9 | `src/pages/gitlab-ci-validator.astro:146` | After the first sentence: "A need with optional: true may be missing." |
| P10 | `src/pages/systemd-unit-validator.astro:76`, the text of "Say what systemd itself would do." | spec.md 4.8, row 13 |
| P11 | `src/pages/systemd-unit-validator.astro:82`, a comment | 439 becomes 440 |
| P12 | `src/pages/systemd-unit-validator.astro:113` | "Absolute path." becomes "Absolute path, or a bare name from systemd’s own folders." |
| P13 | `src/pages/cron-to-systemd.astro:138` | spec.md 4.8, row 14 |
| P14 | `src/pages/cron-to-systemd.astro:68` | "env, MAILTO, working dir" becomes "MAILTO, working dir, assignments that need a shell" |
| P15 | `src/pages/cron-to-systemd.astro:303` | "per-line environment assignments (move to Environment= / EnvironmentFile=)" becomes "assignments with quotes or in a line that needs a shell (move to …)". The code marks stay |
| P16 | `src/pages/ip-address-converter.astro:75` | spec.md 4.8, row 19 |
| P17 | `src/pages/logql-promql-helper.astro:206-210`, `:252` | `count_over_time` becomes `sum_over_time` in both lists |
| P18 | `src/pages/dockerfile-linter.astro:98` | The text in `spec-containers-names.md`, 1.4, "The page text is wrong in five languages" |
| P19 | `src/pages/alertmanager-route-tester.astro:68` | "a full alertmanager.yml uses its route: block" becomes "a full alertmanager.yml uses its route: block and is checked for receivers and time intervals that do not exist" |
| P20 | `cron-to-systemd.astro`, three places: the step "Flag the gaps.", the "why" section, the note before the switch | The tool refuses a `MAILTO` line instead of turning it into a note, and it writes no note on the working directory. The English page says so now. It replaces what P14 and P15 say about `MAILTO` |
| P21 | `logql-promql-helper.astro`, "Maps cleanly" | Only `rate` stays in the list. LogQL has no `increase`, and `sum_over_time` needs `unwrap` there. It replaces P17 for this list |
| P22 | `ip-address-converter.astro`, the IPv6 sample | The short form is `::ffff:192.168.1.10`, as the tool prints it |
| P23 | `json-yaml-converter.astro`, `certificate-decoder.astro` (two places), `cron-expression-tester.astro` | One sentence each with a link to a new post |
| P24 | `src/content/blog/en/ipv6-subnet-calculator-ipcalc-sipcalc.md`, description | "IPv4-only" was wrong: classic ipcalc reads IPv6 since 0.5 but prints little. English only |
| P25 | `src/content/mission90/day-030.md` | jq prints `Cannot index array with string "Config"`. English only |

**The English pages are final since 2 January, 01:40.** For the translations the file itself counts, not this table: `git diff -- src/pages/<page>.astro` shows every changed sentence.

P10, P14 and P19 stand in the step-by-step data for search engines too, so that data changes with them. This is planned.

**Not changed:** the ten sentences in `src/data/variants/cron.ts` that say "in UTC" (right for a schedule without `timezone:`), and "misspelled GitHub runner names" on the Actions validator page (still true).

## 3. Privacy page in five languages. Owner: Julien Moreau

`src/i18n/pages/{en,de,es,fr,pt-br}.ts`, English lines 135 and 136.

- **`oc-last-v1`**, add at the end: "The Docker Run to Compose converter also stores nothing when it warns that a link would contain a secret, and then removes the command it kept before."
- **`oc-snap-v1`**, add at the end: "The Base64 tool does not save a whole Kubernetes Secret, and the Docker Run to Compose converter does not save a command while it shows its note about a secret."

## 4. Posts: what the repairs change in them

The corrections themselves stand in [blog-facts.md](../../research/2027-01/blog-facts.md). These points come on top, or replace what it says.

| Post | Place | Change |
|---|---|---|
| `github-actions-cron-timezone-utc` | `:33` | "one that occurs twice during a fall-back fires once, on its first occurrence" becomes "when an hour occurs twice during a fall-back, a job with a fixed time like this one fires once, on the first occurrence" |
| The same | the same paragraph | `0 9 * * 1-5` in `Europe/Berlin` does not land at 10:00 or 11:00: "you'll see the next several runs land at 09:00 Berlin time on both sides of the clock change" |
| `github-actions-if-condition-always-true` | `:60` to `:106`, `:197` | The default `success()` does not vanish. The tool now applies it, so "It judges the condition alone" must **not** go in |
| `github-actions-workflow-not-triggering-filters` | `:59`, `:162` | `?` is zero or one of the character before it, not "one char" |
| `github-actions-workflow-not-triggering-filters` | `:168` | The softer words that `blog-facts.md` plans for the tool are not needed any more: the filter repair (N1) is in |
| `debug-alertmanager-routing` | `:259` | "of which only the `route` block is read" becomes "the tester walks its `route` block and checks that the receivers and time intervals it names exist" |
| `learn-devops-in-90-days` | two sentences further down, and the diagram | They still tie the missions to weeks |
| Every post | where it says that the address of the page holds the input after typing or Run | Only "Copy link" makes a link now |
