# Content round 1: Daniel Okafor

Branch `growth/2027-01`, nothing committed. Every source below was opened on 2 January 2027, and every example was run that day.

## State

| Part | State |
|---|---|
| New post on 64-day certificates | Written, 1,300 to 2,000 words, all links answer 200 |
| Five corrected posts | Done, `updatedDate: 2027-01-02` |
| Four diagrams | Done, looked at as pictures |
| Mission sentences | Done |
| Covers | All four, looked at as pictures |
| Links into the new post | Sentences ready for the owners, see below |

## The jq cover: a change in `scripts/blog-cover.mjs`

`npm run gen:heroes` stopped before it wrote anything:

```text
blog-cover: jq-cannot-index-array-with-string title: glyph "j" [79.57,356.29 – 95.34,424.4] leaves the safe area
```

The letter "j" reaches 0.43 px left of the margin at 80 px. No other title starts with such a letter. The title is fixed by the brief, and `scripts/blog-cover.mjs` is not one of my files, so I asked first. The founder approved the change on 2 January 2027. When I came back to apply it, it was already in the file (01:32) and the jq cover was generated (01:33), by somebody else. I compared it with this patch: it is the same.

```diff
-  const placed = lines.map((text, i) => ({ text, y: first + i * lh }));
-  const boxes = placed.flatMap((l) => glyphBoxes(sans, l.text, X, l.y, size));
+  const placed = lines.map((text, i) => {
+    const y = first + i * lh;
+    // A first letter such as "j" reaches left of its origin: start it further right.
+    const over = X - Math.min(...glyphBoxes(sans, text, X, y, size).map((b) => b.x1));
+    return { text, y, x: over > 0.01 ? X + over : X };
+  });
+  const boxes = placed.flatMap((l) => glyphBoxes(sans, l.text, l.x, l.y, size));
```

```diff
-  const titleSvg = title.placed.map((l) => textPath(fonts().sans, l.text, X, l.y, title.size, { fill: INK.fg })).join('\n');
+  const titleSvg = title.placed.map((l) => textPath(fonts().sans, l.text, l.x, l.y, title.size, { fill: INK.fg })).join('\n');
```

Tried on a copy outside the repository first: the jq cover is drawn (72 px, 85.8 px from the ring), and all 36 existing covers and thumbnails stay byte for byte the same. In the repository, `git status` lists no changed cover, thumbnail or share image of an older post.

The other three covers, thumbnails and share images were written with the repository's own `renderCover`, `renderThumb` and the image step of `gen-og-images.mjs`. As a control, the same step reproduced the share image of `chown-command-linux` byte for byte.

## 1. New post: `lets-encrypt-64-day-certificates`

Question: does my renewal still work when Let's Encrypt certificates last 64 days?

### Examples in the renewal check (day of issue 2027-04-15, UTC, dev server)

| Rule | Answer of the tool | Details |
|---|---|---|
| `0 3 1,15 */3 * root certbot renew --force-renewal -q` | 90 days: in time; 64 days: too late; 45 days: too late. | 12 to 76 days left at 90. At 64, ends 13 days before the renewal on 2027-07-01. At 45, 32 days before. Note: "If one renewal fails, the next try comes after the certificate has ended (at 90, 64 and 45 days)." |
| Same, table at 64 days | | 2027-07-01 ends 2027-06-18, 13 days too late; 2027-07-15 ends 2027-09-03, 50; 2027-10-01 ends 2027-09-17, 14 days too late |
| `0 0,12 * * *`, `certbot -q renew` | in time at 90, 64 and 45 | 29 to 30, 21, 14 to 15 days left |
| `0 3 1 * *`, forced | in time at 90, 64 and 45 | 59 to 74, 33 to 48, 14 to 29 |
| `0 3 1 */2 *`, forced | 90 days: in time; 64 days: tight (2 days left); 45 days: too late. | 28 to 74; 2 at the closest; 16 days too late |
| 60 days after issue | in time; tight (4 days left); too late | 30; 4; 15 days too late |
| 80 days after issue | in time; too late; too late | 10; 16 too late; 35 too late |

"Copy link" gave `#renew=1&d=2027-04-15&l=64&r=cron&…`. Opening it showed the same answer. The address bar did not change while typing.

Cron tester, `0 3 1,15 */3 *`: "At 03:00, on the 1st and the 15th of the month, in January, April, July, and October." Next runs: 15 January, 1 April, 15 April, 1 July, 15 July 2027.

### Commands (Debian 13.8 container, package `certbot` 4.0.0-2+deb13u1)

| Command | Output |
|---|---|
| `certbot --version` | `certbot 4.0.0` |
| `systemctl list-timers --all certbot.timer` | next run 2027-01-02 07:13:32 UTC, `certbot.timer`, `certbot.service` |
| `grep -rnE 'certbot\|acme\.sh' /etc/cron* /var/spool/cron` | the line of the package, and my test line `/etc/cron.d/renew-certs:1:0 3 1,15 */3 * root certbot renew --force-renewal -q` |
| `grep -rnwE '60\|80\|83' runbooks/` | `runbooks/tls.md:1:Renew the shop certificate 80 days after issue.` (a file I made for the test) |
| `openssl s_client … letsencrypt.org:443 … \| openssl x509 -noout -dates` | notBefore Dec 7 18:53:16 2026, notAfter Mar 7 18:53:15 2027 |
| `openssl x509 … -checkend 1209600` on a 64-day test certificate | `Certificate will not expire`, exit 0. With `-checkend 6048000`: `Certificate will expire`, exit 1 |

Not run: a real renewal. It needs a public domain.

### Facts

| Fact | Source |
|---|---|
| 64 days from 10 February 2027; issued or renewed on or after; old ones not revoked; last 90-day certificate ends about 11 May 2027; reuse 30 to 10 days, 7 hours in 2028; ARI "should be all set"; renew at about two thirds; search for 83, 80 and 60 | [Let's Encrypt, 7 October 2026](https://letsencrypt.org/2026/10/07/64-day-certs) |
| 45 days from 16 February 2028 | [Let's Encrypt, 2 December 2025](https://letsencrypt.org/2025/12/02/from-90-to-45) |
| Expiry e-mails ended on 4 June 2025 | [Let's Encrypt](https://letsencrypt.org/2025/01/22/ending-expiration-emails/) |
| 5 certificates for the same set of names in 7 days | [Rate limits](https://letsencrypt.org/docs/rate-limits/#new-certificates-per-exact-set-of-identifiers) |
| A job that runs at least once a day can stay | [Forum answer](https://community.letsencrypt.org/t/when-certificates-expire-in-64-days-how-and-when-to-change-the-cron-job/252017) |
| A third of the lifetime; random pause; `--deploy-hook` | [Certbot manual](https://eff-certbot.readthedocs.io/en/stable/using.html) |
| Before 4.0 a fixed 30 days; ARI since 4.1.0 | [Certbot changelog](https://github.com/certbot/certbot/blob/main/certbot/CHANGELOG.md) |
| 4.0.0 still used the 30-day default | Measured, below, and [pull request 10306](https://github.com/certbot/certbot/pull/10306) |
| acme.sh: 60 days up to 3.1.2, 30 in 3.1.3, ARI from 3.1.4 | [3.1.2](https://github.com/acmesh-official/acme.sh/blob/3.1.2/acme.sh#L68), [3.1.3](https://github.com/acmesh-official/acme.sh/blob/3.1.3/acme.sh#L68), [releases](https://github.com/acmesh-official/acme.sh/releases) |
| Debian's timer: `OnCalendar=*-*-* 00,12:00:00`, `RandomizedDelaySec=43200` | The unit in the package |

Our own conclusions, marked as such in the post: nearly every renewal will check the domain again; alert at 14 days now and at 10 days with 45-day certificates.

### Certbot 4.0.0 does not do what its manual says

Debian's package on 64-day test certificates: 34 and 31 days left, no renewal; 29, 22 and 21 days left, renewal, with the log line "Should renew, less than 30 days before certificate expiry". The renewal check, its limits text and section 4 of `spec-pipelines-renewal.md` count 4.0.0 with the one-third versions. Debian 13 and Ubuntu 26.04 ship 4.0.0. The error is on the safe side: these servers renew earlier than the tool says. I did not change the tool.

Settled since: see the line on Certbot 4.0.0 in `docs/plans/growth-2027-01/decisions.md`.

## 2. Corrected posts

| Post | Question | What changed | Checked with |
|---|---|---|---|
| `logql-vs-promql` | How do LogQL and PromQL differ? | `quantile` is no LogQL operator; `rate_counter` is the exception for counters; the helper turns `count_over_time` into `increase` and refuses `topk` and `rate_counter` | [Loki](https://grafana.com/docs/loki/latest/query/metric_queries/). Helper: `count_over_time({job="api"}[5m])` gives `increase({job="api"}[5m])`; `topk(5, …)`, `rate_counter` and `quantile(…)` are refused |
| `reading-promql` | How do I read a PromQL query? | `le` only for classic histograms; a bracket; `> bool 0` | [Functions](https://prometheus.io/docs/prometheus/latest/querying/functions/#histogram_quantile), [operators](https://prometheus.io/docs/prometheus/latest/querying/operators/#comparison-binary-operators) |
| `regex-for-log-lines` | Which pattern fits my log line? | JavaScript does not accept `(?im)` at the start | [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Regular_expressions#advanced_searching_with_flags). Read in the tester's source: "JavaScript has no inline (?im) flags; tick the matching flag (i, m, s) instead." |
| `prometheus-relabel-configs-explained` | What does each relabel action do? | The comment said the label is deleted; it stays | Tester engine: `instance="old", tmp_instance=""` gives `instance="old"`; with `tmp_instance="web-1"` it gives `instance="web-1"` |
| `how-alertmanager-routing-works` | Where does my alert go? | The root route may not have matchers; `match` and `match_re` are deprecated | [Alertmanager](https://prometheus.io/docs/alerting/latest/configuration/#route). `amtool check-config`: "root route must not have any matchers" |

None of the five says that the page address holds the input. Titles and descriptions are unchanged.

## 3. Diagrams

| Diagram | Corrected | Source |
|---|---|---|
| `unifying-cve-ignore-files` | `.trivyignore` has `exp:` but no package; Grype has no expiry; Snyk uses its own `SNYK-…` ID | Trivy v0.77.0 `filtering.md`, Grype v0.124.0 `ignore.go`, Snyk's ignore documentation |
| `unit-testing-loki-alert-rules` | `1m10s`, `2m40s`, `eval_time: 5m` | `blog-facts.md`; I did not run the sample again |
| `github-actions-workflow-not-triggering-filters` | Only `paths` or `paths-ignore`; a match past the first 3,000 files gives no run | [GitHub workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) |
| `learn-devops-in-90-days` | Ten missions on days 7, 14, 21, 28, 40, 49, 56, 73, 80 and 90 | `src/data/mission90.ts` |

The descriptions of the first three are unchanged, so no owner has to change a post. The other 19 diagrams are unchanged.

## 4. Sentences for teammates

At 07:15 the three links into the new post were in place: the systemd timer post, the certificate decoder and the cron tester (English pages checked).

### Julien Moreau: `learn-devops-in-90-days`, date 2027-01-02

1. So ten of the 90 days are built around **missions**: story-driven incident simulations that run in a terminal in your browser.
2. The first comes on Day 7, *Server Down!* — a production web server is down at 2 a.m. and you have to find the runaway process, kill it, and bring nginx back.
3. On Day 90 you face *The Midnight Outage*: a SEV-1 where … (the rest is unchanged)
4. Ten missions, each rehearsing the diagnostic loop that the days before it taught.

### Camila Duarte: `cron-to-systemd-timers`, end of the section "Verifying the migration"

> If the job renews certificates, check its dates as well: from 10 February 2027, Let's Encrypt certificates last 64 days instead of 90. [Does your renewal still work?](/blog/lets-encrypt-64-day-certificates/) shows which schedules come too late.

### Hannah Weiss: tool pages, in five languages

`/certificate-decoder/`, after "It checks the rule, not your server.":

> [Let's Encrypt 64-day certificates](/blog/lets-encrypt-64-day-certificates/) explains what changes on 10 February 2027 and which rules come too late.

`/cron-expression-tester/`, in the "why" section:

> Does the line renew a certificate? [Let's Encrypt 64-day certificates](/blog/lets-encrypt-64-day-certificates/) shows which schedules stop working on 10 February 2027.

## 5. Other findings

- **Tables in blog posts have no cell spacing.** `src/styles/global.css` has no rule for the cells, so on a computer neighbouring columns touch ("10 February 202764 days" in my first version). 14 posts on `main` have tables. In the new post I chose headings wide enough to keep the values apart, but the headings themselves still touch. The repair belongs in the stylesheet. Settled since: `global.css` now has a rule for the cells.
- All four new posts show as "note". None has `kind: incident`, so `src/lib/blog-kind.ts` is unchanged.
- `blog-dates.test.ts` compares with the UTC date, so 2027-01-02 counted as a future date until 05:30 Indian time that day. I did not run it.
- Client versions change. Read the acme.sh and Certbot rows once more on the day of publication.

## 6. Checks

| Test | Result |
|---|---|
| `blog-cover`, `blog-diagram`, `blog-kind`, `blog-relatedtool`, `rehype-blog-thumb` | Pass: 5 files, 469 tests, 2 January 2027, 07:15 |
| `node scripts/replate-diagrams.mjs --check` | Pass |
| New post at 1280 and 375 px | No sideways scrolling; cover and code read well; table headings touch, see section 5 |

Not run, as the task says: the full test suite, type check and build.

# Round 2

## 1. Guard for the translations

`src/lib/blog-translations.test.ts` compares every translated post with the English file of the same name: `updatedDate`, tags, code (the words of a comment may be translated), pictures and internal links. Run one language from the repository folder:

| Language | Owner | Command |
|---|---|---|
| German | Hannah Weiss | `npx vitest run src/lib/blog-translations.test.ts -t "de/"` |
| Spanish | Aoife Brennan | `npx vitest run src/lib/blog-translations.test.ts -t "es/"` |
| Brazilian Portuguese | Camila Duarte | `npx vitest run src/lib/blog-translations.test.ts -t "pt-br/"` |
| French | Julien Moreau | `npx vitest run src/lib/blog-translations.test.ts -t "fr/"` |

A failure names language, post and difference, for example `es/lets-encrypt-64-day-certificates.md: code block 1, line 1: "…", English has "…"`.

### Result per language (2 January 2027, 07:29 IST)

| Language | Posts compared | Result |
|---|---|---|
| German | 34 | pass |
| Spanish | 34 | pass |
| French | 34 | pass |
| Brazilian Portuguese | 34 | pass |

The whole file has 140 tests (136 posts, three checks of the comparison itself, one check of the list of exceptions); all pass. Six English posts have no translation in any language, and had none on `origin/main`. The test does not ask for a missing translation: `docker-build-failed-to-solve-exit-code-1`, `github-actions-cron-timezone-utc`, `ipv6-subnet-calculator-ipcalc-sipcalc`, `kubernetes-oomkilled-exit-code-137`, `test-github-actions-locally`, `x509-certificate-signed-by-unknown-authority`.

### Proof that it fails

Run on a copy outside the repository with three mistakes put in. Exactly three tests failed:

| Mistake | Message |
|---|---|
| Date removed | `de/reading-promql.md: updatedDate is none, English has 2027-01-02` |
| Command changed | `es/lets-encrypt-64-day-certificates.md: code block 1, line 1: "0 3 1,15 */3 * root certbot renew --force-renewal", English has "0 3 1,15 */3 * root certbot renew --force-renewal -q"` |
| Link removed | `fr/lets-encrypt-64-day-certificates.md: link to /cron-expression-tester/ is missing` |

### Differences allowed by name

All were already on `origin/main`. Each entry holds the exact message, so a second difference in the same post still fails, and an entry that no longer applies fails too.

| Posts | Difference | Reason |
|---|---|---|
| `chmod-command-linux`, `chown-command-linux` in all four languages | names in the code | placeholder and folder names are translated |
| `de/how-to-read-cidr-notation` | one line in a code block | it is a sentence, not code |
| `es/chmod-command-linux` | one link more, `/chmod-calculator/777/` | extra link |
| `fr/validate-gitlab-ci-yml` | one link more, `/gitlab-ci-validator/` | extra link |
| `logql-vs-promql`, `reading-promql` in French and Portuguese | link to `/blog/grafana-datasource-was-not-found/` missing | the English paragraph is not translated; German and Spanish have it |

## 2. Second look at the other three new posts

**No real mistake found in any of the three.** All cited links answer 200, every anchor exists, and the claims next to them are in the sources.

| Post | What was run | Result |
|---|---|---|
| `jq-cannot-index-array-with-string` | 33 commands with the official jq 1.8.2 in a Debian container; the message with 1.5, 1.6 and 1.7.1; the quoting notes with jq 1.8.2 for Windows in PowerShell 5.1 and cmd | every output, message and exit code as written |
| `yaml-mapping-values-are-not-allowed` | the samples with PyYAML 6.0.3 (Python and C loader), kubectl 1.36.1, Compose 5.3.1 and our converter's engine | every message, line and column as written |
| `certificate-name-mismatch` | own test certificates against curl 8.24.0 and 8.23.0, Go 1.26.4, Node 24.16.0, Java 25, Python 3.13.13, OpenSSL and kubectl 1.36.1; Chrome 159 against the public test page `wrong.host.badssl.com` | every message as written, with Chrome's `ERR_CERT_COMMON_NAME_INVALID`; a certificate with only a common name is refused and accepted by the clients the post names |

Not run: the kubeadm steps of the certificate post (they need a cluster; the post says so itself), and Chrome with a certificate that has only a common name (that needs a trusted test authority in Windows, which I did not install). Chrome's own page is the source for that line.

## 3. The 64-day post in four languages

I compared all four files with the English one by script (numbers, versions, commands in the text, outside links, section by section) and then read them in full. **No date, number, command or version differs.** The code blocks and internal links are covered by the guard.

One sentence in French says something slightly different:

- **For Julien Moreau**, `src/content/blog/fr/lets-encrypt-64-day-certificates.md:131`. English: "it renews early, not late". French: « car il renouvelle trop tôt, pas trop tard » ("too early, not too late"), which sounds like a fault. Proposal: « car il renouvelle plus tôt, pas plus tard ».

### Other notes for the translators

- **Julien Moreau (fr) and Camila Duarte (pt-br):** the Grafana paragraph in `logql-vs-promql` and `reading-promql` is still missing. When it is added, the guard fails until the entry is taken out of `KNOWN`; that is intended.

## 4. Certbot and acme.sh releases

Read on 2 January 2027, about 07:25 IST. Please repeat on the day of publishing.

| Client | Latest release | Page |
|---|---|---|
| Certbot | 5.12.1, 17 December 2026 | https://github.com/certbot/certbot/releases/latest |
| acme.sh | 3.1.8, 10 December 2026 | https://github.com/acmesh-official/acme.sh/releases/latest |

Certbot's latest changelog entries do not change the renewal rule. acme.sh still has `DEFAULT_RENEW` at 30 days on its main branch. The post's table stays right.
