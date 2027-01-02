# Brief: growth, January 2027

Camila Duarte (Growth Marketer), 2027-01-01. Branch `growth/2027-01`. Live build `bf74ec6`. It follows [decisions.md](decisions.md) and [rules.md](rules.md) and does not reopen them. **Widened the same day by Daniel Brooks after the founder's new order: section 5 and the passages marked "founder".** **Brought up to date on 2027-01-02 after the build stage: sections 1, 2, 3, 6, 7 and 9.**

## 1. Summary

- **For whom:** engineers who paste a file, a query or an error message and need an answer they can trust.
- **Tools:** 64 small repairs, most of which end a wrong answer that looks right. Four additions come on top: a renewal check, client messages for a wrong host name, umask, and whole Kubernetes Secrets (founder).
- **Site:** 24 of the 25 small points; SP1 was measured and left out. Finding a tool gets easier, false sentences go, and phones and keyboards work better.
- **Blog:** four new posts in five languages, 8 outdated posts corrected, small corrections in 16 more.
- **New tools:** of the five proposals, the renewal check is built now (founder). Four stay on paper with a full brief.
- **What we expect:** few visitors. The posts, the dated repairs and the additions may bring about 19 visits a month after three months, somewhere between 4 and 97 [E].
- **What we cannot promise:** Google showed the site 12 times in 29 days. No change this size can be proved with such figures.
- **What stays:** every existing address, title, canonical address and redirect.

**Marks:** [M] measured, [E] estimate, [O] opinion. Point and repair numbers are the rows of [repairs.md](../../research/2027-01/repairs.md). Ranks are those of [opportunities.md](../../growth/opportunities.md), unless "Dec" stands in front. `S/2026-12-26:10` is line 10 of [reports/seo/2026-12-26.md](../../../reports/seo/2026-12-26.md), and `G/2026-12-31:28` is line 28 of [reports/gsc/2026-12-31.md](../../../reports/gsc/2026-12-31.md).

**The 19 visits:** the sum of the middle values in the corrected `opportunities.md` for the 22 entries marked "to build". It was 37 before Zanele Dlamini found more rivals. The range is a fifth to five times the middle.

**What must happen first**

| First | Then |
|---|---|
| Package 0 | All other tool work |
| Package 5a (`ip-core.ts`) | Package 5 |
| JY2 (done) | Finish the YAML post |
| blog N2 | blog N4 and the `if:` post |
| blog N1 | Post 12 (workflow not triggering) |
| Dec B8 | Post 15 (Alertmanager routing) |
| The shared touch class in package 8 | phone T2 in package 7 |

## 2. Part 1: the site

25 points. Files and packages are in section 4 of [repairs.md](../../research/2027-01/repairs.md). The full findings are in [site.md](../../research/2027-01/site.md) (P) and [phone-keyboard-speed.md](../../research/2027-01/phone-keyboard-speed.md) (phone, SP1).

"Five languages" means that new or changed text has to be translated.

| # | No. | Page | Reason | What a visitor sees afterwards | Five languages? |
|---|---|---|---|---|---|
| 1 | phone S1 | 41 tools | Choosing the first entry of the snapshot menu wipes what was typed | The typed text stays | No |
| 2 | P3 (with P13, Dec S2) | `/tools/`, Ctrl+K, Tools menu | A search without a match is a dead end | "Search the whole site for …", with a link to `/search/` | **Yes** |
| 3 | P1, step 1 | Ctrl+K on every page | "password" gives a Kubernetes tool | No more nonsense matches. Loose matching works on names only | No |
| 4 | Dec S10 (with search 1, rank 5) | `/cron-expression-tester/every-minute/`, `…/every-30-minutes/`, `…/every-day-at-midnight/` | "GitHub runs only in UTC" is false since March 2026 | UTC is the default, and a time zone can be set | No, English only |
| 5 | P21 | 50 pages: 18 chmod, 13 cron, 6 lessons, 13 others | Raw backticks around commands look broken | Commands shown as code | No new text, but the chmod pages exist in five languages |
| 6 | P22 | `/mission-90/` | "Days that aren't written yet", although all 90 are live | A sentence that is true | No, English only |
| 7 | P6 (with Dec S4, rank 57) | Five home pages, `/learn/`, `/mission-90/` | "A mission every week" is false: 10 missions in 13 weeks | "Ten missions along the way" | **Yes**, home pages |
| 8 | P4, step 1 | Course days 5, 10, 24, 27, 32, 33, 47, 50, 69, 71, 76 | Only 4 of 90 lessons link to a tool | One line "Try it with our tool" | No, English only |
| 9 | P5 (with Dec S3) | `/learn/roadmaps/devops/` | Three steps offer nothing of ours to read | Links to our lessons on Git, CI/CD, observability and Terraform | No, English only |
| 10 | P9 | 42 tools | Nobody can report a wrong result near the result | "Wrong result? Tell us." The link **never** carries the input | **Yes** |
| 11 | SP1 (with Dec S9, rank 53) | Every page | Three font preloads delay the first text by 0.32 to 0.53 s on a slowed line [M] | **Nothing: not done.** See below | No |
| 12 | phone K1 | Every page | Going back with Shift+Tab hides the focused control under the header | The control stays visible | No |
| 13 | phone S2 | 41 tools | After saving a snapshot the focus is lost and nothing is announced | Focus stays, and a status line says "Snapshot saved" | No, tool labels are English everywhere |
| 14 | phone T1 | 6 tools | Buttons are 28 to 32 px high | 44 px on touch screens | No |
| 15 | phone T2 | 6 tools | Check boxes are 18 px high | 44 px on touch screens | No |
| 16 | phone T3 | `/jwt-decoder/` | Copy buttons are 20 px high | 44 px on touch screens | No |
| 17 | phone L1 | `/mac-address-formatter/`, `/timestamp-converter/` | Labels run into their values | Label above the value on narrow screens | No |
| 18 | phone L2 | `/alertmanager-route-tester/` | The summary is cut off | The whole summary | No |
| 19 | phone A4 | 8 practice tests | The progress bar has no name | Nothing new to see. Screen readers say "Questions answered" | No, English only |
| 20 | R1 | `/search/` | The footer jumps when results arrive: 0.27 on a phone, 0.35 on a computer [M] | A page that stays still | No. One component serves all five |
| 21 | P12 | 404 page | It says "press ⌘K", also on a phone | A link to the search | No, the page is English only |
| 22 | P11 | `/security/`, `/terms/` | Both name other pages without a link | Links to those pages | **Yes** |
| 23 | P25 | `/security/` | "Each tool page lists what it does not check" is false | "Many tool pages list …" | **Yes** |
| 24 | P28 | `/github-actions-validator/` | The post "didn't trigger" is never linked | One sentence with the link | **Yes** |
| 25 | P19, step 1 | `/subnet-calculator/` | The size table jumps from /22 to /16 | Rows for /17 to /21 | **Yes** |

- **SP1 is out.** The condition was a layout shift of 0.1 or less. Two phone pages measured 0.213 and 0.136 ([build-lena.md](../../qa/growth-2027-01/build-lena.md)), so `Layout.astro` stays as it was.
- **P6 and the post `learn-devops-in-90-days`:** it makes the same false claim in line 15, in the text of its picture (line 29) and in the diagram, in five languages [M]. It is corrected in this goal; see "Four diagrams to draw again".
- **P21 is larger than listed.** `site.md` counts 5 chmod pages. In the local build of 27 December all 18 English chmod pages show raw backticks in the first paragraph, and so do all 13 cron number pages [M]. I saw the same on four live pages. `src/pages/cron-expression-tester/[slug].astro` is in no package of `repairs.md`, so it needs an owner. Search the finished build for the fault instead of working from the list.

## 3. Part 2: posts

### Four new posts

Each post ships in five languages and follows the format in section 9 of [blog-facts.md](../../research/2027-01/blog-facts.md). The questions to answer, the primary sources and the rival pages are in section A of [keywords.md](../../research/2027-01/keywords.md).

**1. jq "Cannot index array with string"** (rank 1)

| | |
|---|---|
| Question | Why does my jq filter stop with this error, and what do I change? |
| Demand | 10 suggestions for "jq cannot index array with string", and [200,780 views](https://stackoverflow.com/q/34543829) on the question with this message. Read 2027-01-01, `keywords.md`, section A. `opportunities.md` names another question (120,149 views), which does not contain the message |
| Leads to | [jq playground](https://opscanopy.com/jq-playground/) |
| Address | `/blog/jq-cannot-index-array-with-string/` |
| Title (53) | jq: Cannot index array with string, and how to fix it |
| Description (152) | jq says Cannot index array with string when a filter treats a list as an object. How to find the list, when to use .[] or map(), and two related errors. |

**2. Certificate name mismatch** (rank 2)

| | |
|---|---|
| Question | The certificate is valid. Why does my client refuse the name? |
| Demand | 10 suggestions for "x509 certificate is valid for", and [373,525 views](https://stackoverflow.com/q/20842970) on the curl message. Read 2027-01-01, `opportunities.md`, rank 2 |
| Leads to | [Certificate decoder](https://opscanopy.com/certificate-decoder/) |
| Address | `/blog/certificate-name-mismatch/` |
| Title (57) | Certificate name mismatch: one cause, five error messages |
| Description (156) | curl, Go, Node, Java and Chrome word it differently, but the cause is the same: the certificate does not list the name you used. How to check it and fix it. |

Every message in this post must come from a real run, with the version of the program.

**3. YAML "mapping values are not allowed"** (rank 4)

| | |
|---|---|
| Question | What is wrong with my YAML file, and on which line? |
| Demand | 10 suggestions for "mapping values are not allowed in this context", and [407,844 views](https://stackoverflow.com/q/56612042). Read 2027-01-01, `opportunities.md`, rank 4 |
| Leads to | [JSON and YAML converter](https://opscanopy.com/json-yaml-converter/) |
| Address | `/blog/yaml-mapping-values-are-not-allowed/` |
| Title (52) | YAML: mapping values are not allowed in this context |
| Description (159) | Mapping values are not allowed in this context means YAML met a colon where it expected none. The common causes, how to find the line, and how to fix each one. |

**Condition met:** JY2 is repaired. The tool now names a template placeholder and says what to do.

**4. 64-day certificates** (rank 13, founder)

| | |
|---|---|
| Question | Does my renewal still work when Let's Encrypt certificates last 64 days? |
| Demand | 9 suggestions for "certbot renew cron", and a [forum question](https://community.letsencrypt.org/t/when-certificates-expire-in-64-days-how-and-when-to-change-the-cron-job/252017) of 2026-10-09. Read 2027-01-01, rank 13 |
| Leads to | [Certificate decoder](https://opscanopy.com/certificate-decoder/) with the new renewal check, and the [cron tester](https://opscanopy.com/cron-expression-tester/) |
| Address | `/blog/lets-encrypt-64-day-certificates/` |
| Title (58) | Let's Encrypt 64-day certificates: does your renewal work? |
| Description (156) | From 10 February 2027, Let's Encrypt certificates last 64 days, not 90. How to check a cron line, a timer or a fixed renewal date, and what to change today. |

The fact behind it: [Let's Encrypt](https://letsencrypt.org/2026/10/07/64-day-certs) issues 64-day certificates by default from 2027-02-10, expects the last 90-day certificate to end on 2027-05-11, and plans 45 days for 2028. It must be ready before 10 February.

- **Views** are counted over the whole life of a question. They are not searches per month. Nobody here has a source for search volumes.
- **Dates:** two English posts may not share a date, and no date may lie in the future (`src/lib/blog-dates.test.ts`). The test reads the day in UTC.
- **Dates and tags, as decided** ([decisions.md](decisions.md), "Tags of the four posts" and "The content stage"):

| Post | `pubDate` | Tags |
|---|---|---|
| `jq-cannot-index-array-with-string` | 2026-12-30 | debugging, developer-experience |
| `certificate-name-mismatch` | 2026-12-31 | tls, debugging |
| `yaml-mapping-values-are-not-allowed` | 2027-01-01 | yaml, debugging, devops |
| `lets-encrypt-64-day-certificates` | 2027-01-02 | tls, security |

The founder sets the real days when the posts go out.

- **Cover:** each post needs an icon in `scripts/blog-hero-icons.mjs` and a run of `npm run gen:heroes`. Daniel Okafor owns both.

### Eight outdated posts, in this order

The ready text for each line is in section 2 of [blog-facts.md](../../research/2027-01/blog-facts.md). The order is that of `opportunities.md`; it does not score the last two.

| Order | Post | What is wrong | Languages |
|---|---|---|---|
| 1 | `github-actions-if-condition-always-true` | Says that your own `if:` removes the built-in `success()`. GitHub says the opposite | en, de, es, fr, pt-br |
| 2 | `unifying-cve-ignore-files` | Says Trivy has no expiry date, and keys Snyk entries by CVE | en, de, es, fr, pt-br |
| 3 | `x509-certificate-signed-by-unknown-authority` | Swaps Alpine and Debian slim, and asks for a Docker restart that is not needed | en |
| 4 | `github-actions-cron-timezone-utc` | Says schedules are always UTC. A time zone can be set since March 2026 | en |
| 5 | `unit-testing-loki-alert-rules` | The sample test fails in our own tool | en, de, es, fr, pt-br |
| 6 | `kubernetes-oomkilled-exit-code-137` | Calls a pod "Guaranteed" that is "Burstable", and explains eviction wrongly | en |
| 7 | `docker-build-failed-to-solve-exit-code-1` | Shows exit code 1 for `apt-get`, which returns 100, and a way to debug that BuildKit no longer has | en |
| 8 | `ipv6-subnet-calculator-ipcalc-sipcalc` | The main command is wrong: IPv6 needs `-S`, not `-s` | en |

### Small corrections in sixteen posts

Numbers are those of section 3 in `blog-facts.md`. Take 10, 11, 9 and 12 first; `opportunities.md` ranks them by expected visitors.

| No. | Post | What is corrected | Languages |
|---|---|---|---|
| 9 | `github-actions-security-misconfigurations` | Two samples that are not valid YAML, a wrong version label, a wrong year | en, de, es, fr, pt-br |
| 10 | `docker-run-vs-compose` | Two Compose samples that do not start, and a broken health check | en, de, es, fr, pt-br |
| 11 | `convert-docker-run-to-compose` | Missing top-level `networks:` and `volumes:`, and what our tool does with them | en, de, es, fr, pt-br |
| 12 | `github-actions-workflow-not-triggering-filters` | The limit is 3,000 files, not 300, and beyond it the workflow does not run | en, de, es, fr, pt-br |
| 13 | `validate-gitlab-ci-yml` | GitLab refuses a broken file before a runner starts; newer error text | en, de, es, fr, pt-br |
| 14 | `common-gitlab-ci-mistakes` | Which stages always exist; `only` and `except` are deprecated | en, de, es, fr, pt-br |
| 15 | `debug-alertmanager-routing` | A bad matcher stops the whole file, not one route | en, de, es, fr, pt-br |
| 16 | `debug-prometheus-relabeling` | Dropped targets can be read through the API | en, de, es, fr, pt-br |
| 17 | `cron-expressions-explained` | 15 times the load, not 60; what happens when the clocks change | en, de, es, fr, pt-br |
| 18 | `cron-to-systemd-timers` | Sample output that systemd does not print; one crontab line at a time | en, de, es, fr, pt-br |
| 19 | `logql-vs-promql` | LogQL has no `quantile`; `rate_counter` exists | en, de, es, fr, pt-br |
| 20 | `reading-promql` | One bracket too many; `le` is needed only for classic histograms | en, de, es, fr, pt-br |
| 21 | `regex-for-log-lines` | JavaScript does not accept `(?im)` | en, de, es, fr, pt-br |
| 22 | `prometheus-relabel-configs-explained` | A comment that says the opposite of the rule; a guessed figure | en, de, es, fr, pt-br |
| 23 | `how-alertmanager-routing-works` | `match:` is deprecated; the root route may not have matchers | en, de, es, fr, pt-br |
| 24 | `test-github-actions-locally` | Size of act's large image; what our validator finds | en |

The languages come from the folders under `src/content/blog/` [M].

**Three ready texts do not fit now that the tools are repaired.** `texts.md`, section 4, holds the words that replace them:

| Post | Ready text | Why it no longer fits |
|---|---|---|
| 1, line 197 | The tool "judges the condition alone" | blog N2 makes the tool apply `success()` |
| 12, line 168 | Softer words "until N1 is repaired" | blog N1 is in this goal |
| 15, line 259 | "It does not check that the receiver exists" | Dec B8 adds that check |

**Post 18:** the team has no Linux machine, so the sample output is left out. The command stays.

### Four diagrams to draw again

`unifying-cve-ignore-files`, `unit-testing-loki-alert-rules`, `github-actions-workflow-not-triggering-filters` and `learn-devops-in-90-days` ("every week"; its text and the picture's description change too, in five languages). Each repeats a fact that is wrong. Edit the source in `scripts/diagram-src/`, then run `node scripts/replate-diagrams.mjs`. One picture serves all five languages.

## 4. Part 3: tools

64 repairs: the 60 in section 3 of [repairs.md](../../research/2027-01/repairs.md) plus four. **The exact input and the expected result are in the file named under each package, at the same number.** Each repair gets a test that fails first.

**Package 0, first of all:** a few robustness repairs that Daniel Brooks hands to each owner in person. They get a test like the others. No file describes them before the release.

**Package 1. Rules and alerts** (19) · [tools-observability.md](../../research/2027-01/tools-observability.md); Dec B6 and B8 in section 3 of `repairs.md`

| No. | Tool | After the repair |
|---|---|---|
| LK1 | Loki rule tester | Two rules with one name are both tested |
| LK2 | Loki rule tester | A selector that matches everything is refused, as in Loki |
| LK3 | Loki rule tester | `{{ $labels.app }}` in a rule label is filled in |
| LP1 | LogQL helper | A threshold after the function is kept |
| LP9 | LogQL helper | A PromQL ratio gives an error, not half a conversion |
| Dec B6 | LogQL helper | A LogQL error ratio gives an error, not a query that is always 1 |
| LP2 | LogQL helper | `count_over_time` becomes `increase`, with a note |
| PQ1 | PromQL explainer | Curly quotes are named as the mistake |
| PQ2 | PromQL explainer | A range on an expression is refused, as in Prometheus |
| PQ5 | PromQL explainer | A quoted metric name is kept |
| PQ6 | PromQL explainer | `-x ^ 2` is explained in the right order |
| PQ8 | PromQL explainer | A pasted `expr:` is named as the mistake |
| RL1 | Relabel tester | An unknown key such as `source_label` is an error |
| RL2 | Relabel tester | `\A…\z` and `\Q…\E` match |
| Dec B8 | Alertmanager tester | A route to a receiver that does not exist is an error |
| AM1 | Alertmanager tester | Quoted label names work |
| AM2 | Alertmanager tester | Files that Alertmanager refuses are refused |
| AM3 | Alertmanager tester | A root route without a receiver is an error |
| AM4 | Alertmanager tester | `[[:alpha:]]` in a matcher works |

**Package 2. Files and data** (6) · [tools-observability.md](../../research/2027-01/tools-observability.md); TF1 in [tools-containers-ai.md](../../research/2027-01/tools-containers-ai.md)

| No. | Tool | After the repair |
|---|---|---|
| GR1 | Grafana validator | `$A` in a math expression is not called an undefined variable |
| GR2 | Grafana validator | A dashboard in the newer resource format is read, with a note |
| JY1 | JSON/YAML converter | A wrong word is reported at its own line and column |
| JY2 | JSON/YAML converter | A Helm template gives an error that says what to do |
| TS1 | Timestamp converter | A date without a year is refused, not read as 2001 |
| TF1 | Terraform summarizer | A resource that is imported and changed is counted right |

**Package 3. Containers** (12) · [tools-containers-ai.md](../../research/2027-01/tools-containers-ai.md)

| No. | Tool | After the repair |
|---|---|---|
| DR2 | docker run converter | A one-line `command:` gets no shell in front. Two tests change |
| DR3 | docker run converter | Options without a value no longer swallow the image |
| DR4 | docker run converter | `-c 512` and `-a stdin` are read as options |
| DR6 | docker run converter | Dropped keys such as `shm_size` are named |
| DR7 | docker run converter | Networks written as a map convert |
| DR8 | docker run converter | `${TAG}` and `~` still work after the conversion |
| DR9 | docker run converter | A `$ ` prompt or a byte order mark is ignored |
| DL1 | Dockerfile linter | `COPY --from=nginx` is a warning, not an error |
| KR1 | Kubernetes resources | `0x10` and similar CPU values are refused |
| CV1 | CVE converter | The newer key `effectiveUntil` keeps its date |
| CV2 | CVE converter | A `[[PackageOverrides]]` table no longer stops the conversion |
| CV3 | CVE converter | Each dropped Grype field is named |

**Package 4. Pipelines and Linux** (14, and rank 12) · [tools-ci-linux.md](../../research/2027-01/tools-ci-linux.md); blog N1, N2 and N4 in section 5 of [blog-facts.md](../../research/2027-01/blog-facts.md); Dec B11 in section 3 of `repairs.md`; rank 12 in [opportunities.md](../../growth/opportunities.md)

| No. | Tool | After the repair |
|---|---|---|
| CS1 | Cron to systemd | `*/60` and similar steps give a timer that systemd accepts |
| CS2 | Cron to systemd | The user column of `/etc/crontab` becomes `User=` |
| CS3 | Cron to systemd | `FOO=bar` before the command becomes `Environment=` |
| SU1 | systemd validator | A step that systemd refuses is an error |
| SU2 | systemd validator | `PrivateBPF=` is accepted |
| SU4 | systemd validator | Same mild warning on `ExecStart=node a`, with the true reason |
| GL1 | GitLab validator | Shared command lists are accepted |
| GL2 | GitLab validator | `needs` with `optional: true` is accepted |
| EX1 | Expression tester | A broken `if:` is refused, not called "always true" |
| Dec B11 | Expression tester | Double quotes inside an expression are an error. The stored result at `conformance.ts:128` changes with EX1 and B11 |
| EX3 | Expression tester | The function `case()` works |
| blog N1 | Expression tester | `?` in a filter means "zero or one of the character before it" |
| blog N2 | Expression tester | After a failed step an ordinary condition is skipped |
| blog N4 | Expression tester, FAQ | The answer on `success()` is right. Package 4a, Julien Moreau, five languages |
| Rank 12 | GitHub Actions validator | Retired and retiring runner names get a warning, with the date and GitHub's page |

**Package 5. Network and security** (8, and three more) · [tools-network-security.md](../../research/2027-01/tools-network-security.md); ranks 7 and 11 in [opportunities.md](../../growth/opportunities.md)

| No. | Tool | After the repair |
|---|---|---|
| SHARED-1 | Subnet calculator, CIDR checker | A block that is only partly private is not called private |
| SHARED-2 | The same two, IP converter | Five special ranges get their right names |
| SHARED-3 | The same three | An address with a port gets a clear message |
| CIDR-1 | CIDR checker | A comment after a block is ignored |
| SPLIT-1 | Subnet splitter | A used block with a comment counts as used |
| URL-2 | URL encoder | Curly quotes no longer give a wrong host |
| IAM-1 | AWS policy generator | A GitHub trust policy without `sub` is not valid |
| IAM-6 | AWS policy generator | `kms:Decrypt` in a bucket policy is not valid |
| JWT-1 | JWT decoder | A token is expired at the exact second of `exp` (RFC 7519, 4.1.4). Two tests change |
| Rank 7 | Subnet calculator | `255.255.255.0` alone is read as /24, and the page says so |
| Rank 11 | Subnet splitter | Each block comes with its `cidrsubnet()` line |

SHARED-1 and SHARED-2 begin in `src/lib/ip-core.ts`. That is package 5a: Rohan Deshmukh, before the rest.

**Package 6. Snapshots** (1) · [tools-observability.md](../../research/2027-01/tools-observability.md)

| No. | Tool | After the repair |
|---|---|---|
| ALL1 | 41 tools | A value that is too large is refused. Today the button says "Saved" and nothing is stored |

- **Owners** of every package and addition: the table "Who builds what" in [decisions.md](decisions.md).
- **Words on tool pages (rank 8)** are in section 7, because a search engine can see them.

## 5. Part 4: additions and new tools

The founder read the ranked list on 2027-01-01 and wants the team to start building it now.

### Built in this goal

| Order | Rank | Addition | What a visitor gets | Hours [E] | Download [E] |
|---|---|---|---|---|---|
| 1 | 12 | Actions validator (one of the 64) | Names a retired or retiring runner, with the date | 4 | None to speak of |
| 2 | 14 | Renewal check, a large mode of the certificate decoder | Paste a certificate and a renewal rule: see whether it is renewed in time at 90, 64 and 45 days | 14 | Under 10 KB |
| 3 | 16 | umask in the chmod calculator | Which permissions new files and folders get, and the way back | 5 | None to speak of |
| 4 | 17 | Certificate decoder: client messages | The message that curl, Go, Node, Java and Chrome print for a wrong host name | 8 | Under 3 KB |
| 5 | 20 | Base64: a whole Kubernetes Secret | Every value decoded, and a warning when Kubernetes refuses one. Nothing is stored or put in a link | 7 | None to speak of |
| 6 | 8 | 20 phrases on 13 tool pages | The words people type, next to the answer. See section 7 | 14 | None |

None of them needs a server, and no input leaves the browser. Each has a test that fails first and its text in five languages. **Only if all of this is finished and checked:** rank 18, then rank 19.

### On paper, each with a full brief in `docs/growth/new-tools.md`

| Order | Proposal | Reason | Hours [E] | This goal |
|---|---|---|---|---|
| 1 | Grok debugger, a new page (rank 15) | The busiest phrase with weak results: 10 suggestions for "grok debugger" | 20 | scope only, nothing is built |
| 2 | One schedule on five schedulers, a new page (rank 21) | Each scheduler treats the clock change differently, and only articles explain it. Best before 14 March | 24 | scope only, nothing is built |
| 3 | Steps in the jq playground (rank 22) | No online page shows the value after each step. No new download | 12 | scope only, nothing is built |
| 4 | Prometheus alert rule tests, a new page (rank 36) | No browser page runs a test file. It costs 5.5 MB in gzip, 3.8 MB in Brotli [M], and a Go program to look after | 48 | scope only, nothing is built |

The renewal check was the first of the five proposals. The five were chosen from the top of Zanele Dlamini's list.

Reasons and hours: [opportunities.md](../../growth/opportunities.md), "The choices". Its advice: if time is short, stop after four.

## 6. Pages that must not get worse

All 27 pages that Google ever showed, from section 2 of [search.md](../../research/2027-01/search.md), in its order.

**On every one of them these stay the same:** address, title, description, canonical address, language links, main heading and `noindex` setting. The record to compare with is in `docs/plans/growth-2027-01/baseline/`, saved by Rafael Monteiro.

**Every page** also gets phone K1 (focus) and P3 (one line in the Tools menu and in Ctrl+K). The table leaves these out. "Shared" means ALL1, phone S1, phone S2 and P9, which come to every tool page.

| # | Page | Touched? | How | What else must stay |
|---|---|---|---|---|
| 1 | `/` | **Yes** | P6, one sentence | All other text, the button texts, the FAQ |
| 2 | `/de/` | **Yes** | P6, one sentence | The same |
| 3 | `/fr/subnet-calculator/` | **Yes** | SHARED-1 to 3, rank 7 with one FAQ answer, P19, shared | The other FAQ answers, the first example and its result |
| 4 | `/fr/` | **Yes** | P6, one sentence | As `/` |
| 5 | `/promql-explainer/` | **Yes** | PQ1, PQ2, PQ5, PQ6, PQ8, P21, shared | The FAQ, the first example and its result |
| 6 | `/es/mac-address-formatter/` | **Yes** | phone L1, shared | All text and results |
| 7 | `/es/` | **Yes** | P6, one sentence | As `/` |
| 8 | `/es/blog/reading-promql/` | **Yes** | Small corrections, post 20 | Headings, cover |
| 9 | `/github-actions-expression-tester/` | **Yes** | EX1, Dec B11, EX3, blog N1, N2 and N4 with two FAQ answers, shared | The other FAQ answers, both tabs |
| 10 | `/blog/logql-vs-promql/` | **Yes** | Small corrections, post 19 | Headings, cover |
| 11 | `/es/blog/regex-for-log-lines/` | **Yes** | Small correction, post 21 | Headings, cover |
| 12 | `/es/env-example-checker/` | **Yes** | phone T2, shared | All text and results |
| 13 | `/pt-br/blog/github-actions-if-condition-always-true/` | **Yes** | Outdated post 1 | Cover, diagram. Section headings change where the text was false |
| 14 | `/pt-br/blog/unifying-cve-ignore-files/` | **Yes** | Outdated post 2, new diagram | Headings, cover |
| 15 | `/pt-br/cve-ignore-converter/` | **Yes** | CV1, CV2, CV3, shared | The FAQ, the first example and its result |
| 16 | `/blog/cron-to-systemd-timers/` | **Yes** | Small corrections, post 18 | Headings, cover |
| 17 | `/blog/reading-promql/` | **Yes** | Small corrections, post 20 | Headings, cover |
| 18 | `/chmod-calculator/600/` | **Yes** | P21, phone T2, shared | The words; only the backticks become code |
| 19 | `/de/blog/unifying-cve-ignore-files/` | **Yes** | Outdated post 2, new diagram | Headings, cover |
| 20 | `/de/regex-log-tester/` | **Yes** | Shared only | All text and results |
| 21 | `/pt-br/subnet-splitter/` | **Yes** | SPLIT-1, rank 11, shared | The FAQ, and the block list of the first example |
| 22 | `/tests/aws-ai-practitioner/aif-c01-mock-exam-2/` | **Yes** | phone A4, one label for screen readers | Questions, answers, all visible text |
| 23 | `/timestamp-converter/` | **Yes** | TS1 with one FAQ answer, phone L1, shared | The other FAQ answers, the first example and its result |
| 24 | `/tools/encoding/` | No | – | Everything |
| 25 | `/tools/kubernetes/` | No | – | Everything |
| 26 | `/tools/networking/` | No | – | Everything |
| 27 | `/tools/observability/` | No | – | Everything |

**23 of 27 are touched.** `search.md` says 22, because it was written before the choice and did not know that phone A4 reaches an exam page.

**Before the release** the founder looks up `/de/`, `/es/`, `/fr/` and the four `/tools/…/` pages in Search Console and writes down the result. Without that note nobody can see harm to them.

## 7. What a search engine can see

For everything not listed here: **unchanged**. `npm run seo:diff` must show no other difference before the release.

### Three descriptions

| Post | Old | New |
|---|---|---|
| `github-actions-cron-timezone-utc` (T1) | GitHub Actions cron timezone UTC explained: why schedule: cron: always fires on UTC, how DST shifts the wall-clock time, and how to check the real next run. | GitHub Actions cron runs in UTC by default. Add an IANA timezone to change that. What daylight saving time does to a schedule, and how to check the next run. (157) |
| `kubernetes-oomkilled-exit-code-137` | Exit code 137 means the kernel killed your container for exceeding its memory limit. How to confirm it, and why raising the limit is usually the wrong fix. | Exit code 137 usually means the kernel killed your container for exceeding its memory limit. How to confirm it, and why a higher limit is often the wrong fix. (158) |
| `ipv6-subnet-calculator-ipcalc-sipcalc` (P24) | An IPv6 subnet calculator explained: why classic ipcalc is IPv4-only, how sipcalc adds IPv6 support, and the exact math behind splitting a /48 into /64s. | An IPv6 subnet calculator explained: why classic ipcalc is not enough for IPv6, how sipcalc fills the gap, and the exact math behind splitting a /48 into /64s. (159) |

- **Reasons:** "always fires on UTC" is false since March 2026. Exit code 137 is any SIGKILL, so "means" is too strong. "IPv4-only" was wrong: classic ipcalc reads IPv6 since version 0.5, but prints little.
- **The end of the second text changes too.** With "usually" alone it has 163 characters, and the word stands twice.
- **Languages:** all three posts exist in English only, so there is nothing to translate.
- **What changes with them:** the first paragraph of the post, its structured data, and every list that shows the text. For T1 that is 32 built files (`search.md`, section 3).

### FAQ answers, and with them the FAQ data of the page

**15 answers change and 6 questions are new**, in five languages. The list with the exact words is section 1 of [texts.md](texts.md) (F1 to F21); it counts where this table is shorter. Julien Moreau owns these files. Line numbers are those of `src/data/tool-faqs/en.ts` before the change.

| Page | Changed answers | Because of |
|---|---|---|
| `/github-actions-validator/` | F1 (39) what it checks; F2 (40) what "Copy link" puts into the link | Ranks 8 and 12, address bar |
| `/cron-expression-tester/` | F3 (53) what happens when the clocks change | Repeated hour |
| `/cron-to-systemd/` | F4 (69) assignments in front of the command | CS3 |
| `/logql-promql-helper/` | F5 (103) and F6 (104) `count_over_time` gets another name | LP2 |
| `/subnet-calculator/` | F7 (126) a mask on its own works too | Ranks 7 and 8 |
| `/cidr-checker/` | F8 (156) a comment after an entry | CIDR-1 |
| `/jwt-decoder/` | F9 (203) and F10 (207) expired from that second on | JWT-1, rank 8 |
| `/timestamp-converter/` | F11 (221) a date needs a year | TS1 |
| `/github-actions-expression-tester/` | F12 (262) and F13 (264) `success()` stays | EX1, blog N2 and N4 |
| `/alertmanager-route-tester/` | F14 (307) receivers and time intervals are checked | Dec B8 |
| `/certificate-decoder/` | F15 (431) a certificate without a SAN | Rank 17 |

| Page | New question | Because of |
|---|---|---|
| `/json-yaml-converter/` | F16, what the two YAML messages mean | Rank 8 |
| `/chmod-calculator/` | F17, permissions of a private key | Rank 8 |
| `/env-example-checker/` | F18, "variable is not set" in Docker Compose | Rank 8 |
| `/llm-vram-calculator/` | F19, whether a model runs on my GPU | Rank 8 |
| `/certificate-decoder/` | F20, renewal with 64-day certificates | Rank 14 |
| `/base64-encoder-decoder/` | F21, a whole Kubernetes Secret | Rank 20 |

- **One number more:** the systemd answer "Why is an unrecognised directive only a note?" says 440 names instead of 439 (SU2). The build stage has done this, so `texts.md` does not list it. The comparison therefore shows 16 changed answers.
- **Outside these files:** `/mission-90/`, English only, says "All ten missions" instead of "every weekly mission" (P6).
- **No links in FAQ answers.** The files accept plain text only.

### Words on tool pages (rank 8)

**All 20 phrases** of section C in [keywords.md](../../research/2027-01/keywords.md), on 13 tool pages and in five languages (founder). That table names the phrase, the page and the place. Where its column "Solved today" says "Partly", the text names the limit. New or changed FAQ answers change the FAQ data of these pages: the JSON/YAML converter, Actions validator, chmod calculator, JWT decoder, env checker, subnet calculator and VRAM calculator. The other phrases go into visible text or tables.

These six come first, because the new posts need them:

| Message | Page | Place |
|---|---|---|
| mapping values are not allowed | `/json-yaml-converter/` | The new FAQ answer |
| found character that cannot start any token | `/json-yaml-converter/` | The same answer, **for a tab only**. For `@` the tool uses other words |
| cannot iterate over null | `/jq-playground/` | Reference table |
| cannot index string with string | `/jq-playground/` | Reference table |
| certificate is valid for … not … | `/certificate-decoder/` | Table of messages |
| no alternative certificate subject name | `/certificate-decoder/` | Table of messages |

- `keywords.md` proposes a link in an FAQ answer. It stands in the "Related" line instead.

### New addresses

Twenty: the four posts under `/blog/`, `/de/blog/`, `/es/blog/`, `/fr/blog/` and `/pt-br/blog/`, with the same last part in every language. They also appear in the sitemap, RSS, blog lists, tag pages and the `llms` files. No other address is new, and no redirect is needed.

**Two tag pages change their state** (2 January, after the search check: `tls` and `yaml`; `certificates` keeps its two posts and its `noindex`, because it would list the same four posts as `tls`). The plan before that: `/blog/tag/tls/`, `/blog/tag/certificates/` and `/blog/tag/yaml/` exist today with `noindex`. With the new posts each lists three posts or more, loses `noindex` and enters the sitemap. They are English only. This is planned.

### Structured data

| Pages | What changes | Languages |
|---|---|---|
| The tool pages in the FAQ tables above | The FAQ data | Five |
| `/systemd-unit-validator/`, `/cron-to-systemd/`, `/alertmanager-route-tester/` | The step-by-step data, because the visible steps are corrected (P10, P14, P19 and P20 in `texts.md`) | Five |
| `/mission-90/` | The FAQ data | English |
| The four new posts | Their own article data | Five |
| The three posts with a new description | The description | English |

### The address bar

Nothing here changes what a search engine sees. It changes what a visitor shares. Where a visitor pastes a whole file, a log or free text, typing, an example or Run no longer writes that text into the address. **Only "Copy link" makes a link.** Old links still open. The list of tools is in [decisions.md](decisions.md), "The address bar"; the CVE converter and the expression tester follow the same rule. Tools with one short value, and the AWS policy generator, stay as they are.

### Hidden and shared text

Planned too (`decisions.md`): a hidden status line "Snapshot saved" on the tool pages, which the comparison counts as hidden text, and new sitemap dates for the about, contact and privacy pages if their shared source file changes. The privacy page also gets new sentences in five languages (`texts.md`, section 3).

### Changed links

The sentences for the post links are in the link plan of [search.md](../../research/2027-01/search.md), section 4.

| From | To | Languages |
|---|---|---|
| Course day 30, `terraform-forces-replacement`, jq playground | jq post | Day 30 English only, the others five |
| `x509-certificate-signed-by-unknown-authority`, `unable-to-get-local-issuer-certificate`, networking guide, certificate decoder | Certificate post | The x509 post and the guide English only, the others five |
| Course day 27, `validate-gitlab-ci-yml`, JSON/YAML converter | YAML post | Day 27 English only, the others five |
| The four new posts | Their tools, and the pages named in the link plan. For the 64-day post: the name-mismatch post, the cron and systemd timer posts | Five |
| Certificate decoder, cron tester, `cron-to-systemd-timers` | 64-day post (founder) | Five |
| 11 course days | The matching tool (P4) | English |
| `/learn/roadmaps/devops/` | 11 of our lessons: days 17, 18, 31 to 34, 60, 61, 76 to 78 (P5) | English |
| `/security/`, `/terms/` | The pages they name (P11) | Five |
| `/github-actions-validator/` | The post "didn't trigger" (P28) | Five |
| 42 tool pages | The report form or the email address (P9) | Five |
| Tools menu, Ctrl+K, `/tools/`, 404 page | `/search/` (P3, P12) | Five; the 404 page is English |

No existing link is removed.

### Changed text

The page text in section 2 (P6, P9, P11, P19, P21, P22, P25, P28, Dec S10), the corrected posts in section 3, and the first result on a tool page where a repair changes it. Also the two sentences on the LogQL helper page that call `count_over_time` unchanged (`src/pages/logql-promql-helper.astro:208` and `:252`, five languages), because of LP2 (P21 below replaces the first of them), and the sentence on the Dockerfile linter page about `COPY --from` ([spec-containers-names.md](spec-containers-names.md)), because of DL1.

**Added after the first content round** (P20 to P25 of [texts.md](texts.md)):

| No. | Where | Change | Languages |
|---|---|---|---|
| P20 | `/cron-to-systemd/`: the step "Flag the gaps.", the "why" section, the note before the switch | The tool refuses a `MAILTO` line and writes no note on the working directory. The page says so now. The step is part of the step-by-step data | Five |
| P21 | `/logql-promql-helper/`, "Maps cleanly" | Only `rate` stays in the list. LogQL has no `increase`, and `sum_over_time` needs `unwrap` there | Five |
| P22 | `/ip-address-converter/`, the IPv6 sample | The short form is `::ffff:192.168.1.10`, as the tool prints it | Five |
| P23 | `/json-yaml-converter/`, `/certificate-decoder/` (two places), `/cron-expression-tester/` | One sentence each with a link to a new post | Five |
| P24 | `/blog/ipv6-subnet-calculator-ipcalc-sipcalc/` | New description, see "Three descriptions" | English only |
| P25 | Course day 30 | jq prints `Cannot index array with string "Config"` | English only |

### Changed dates

- **Posts:** the 24 corrected posts and `learn-devops-in-90-days` get a new `updatedDate`, the same in every language. A post that only gets a link keeps its date.
- **Tools:** a repaired tool gets a new "Updated" date and a new date in the sitemap. Lists follow their newest entry.
- **Privacy and security pages:** both show 2 January 2027 as their new date, in five languages, because their text changed (`src/i18n/pages/`).
- **Count:** take the number of pages with a new date from the report of `npm run seo:diff`, never by hand.

## 8. Out of scope

### Larger points

Sizes are estimates [E]: S under half a day, M one to two days, L more. "M + M" means two pieces of work. From section 5 of [repairs.md](../../research/2027-01/repairs.md).

| Work | No. | Size [E] |
|---|---|---|
| Engine for real expressions in the Loki tester | Dec B5, LK10, LK4 | L |
| Real ratios and `topk` in the LogQL helper | Dec row 8 | L |
| All AWS services and three more kinds of policy | Dec rank 3, IAM-8 | L |
| Grafana dashboards in format V2 | Dec row 36 | L |
| Other ways of counting tokens | Dec row 41 | L |
| docker run: read commands as people paste them | DR11, DR1 | M + M |
| Dockerfile: lines that Docker refuses, and Hadolint codes | DL2, Dec row 33 | M + M |
| GitLab limits and keywords; files with `spec:` | Dec B3, GL3 | M + M |
| Whole crontab to timers | Dec B7, CS9 | M |
| Env checker: Django, Laravel, NestJS, C#, Rust | EN1 | M |
| GitHub validator: contexts, other files, cron, three rules | keywords N3, GV1, GV2, GV5 | M each |
| VRAM: shape of new models, then the models | VR2, VR1 | M + M |
| Error announcements | phone A1, phone A6 | M + M |
| Save exam answers, question numbers | Dec B12, P32 | M |
| Everyday words for tools, then in five languages | P1 (step 2), P2 | M + M |
| Links between guides, posts, sheets, lessons and tools | P27, search 2, P4 (step 2) | M + M + M |
| See the result on a phone | phone L4 | M |
| Keyboard in the AWS action list | phone K2 | M |
| Changelog with real changes; kinds in search results | P7, P14 | M + M |
| "Coming Soon" on two pages | P17 | M |
| Cards for guides; more text on model pages | search 9, search 13 | M + M |
| Certificates: signing requests | Dec row 35 | M |
| Time: zone names and `now-1h` | Dec row 17 | M |
| CIDR checker with netmasks | CIDR-3 | M |
| Link and snapshot of the cron tester | CR5 | M |
| systemd: drop-in files, values, Podman files | SU3, Dec row 38 | M + M |
| Case converter: digits and lists | Dec row 27 | M |
| Kubernetes: paste a manifest; read `--show-labels` | Dec rank 56, LS5 | M + M |
| Smaller extensions | CV4, Dec rank 37, RX3, Dec rank 45, PQ11, SUBNET-5, HASH-1, Dec row 21, AM6 | M each |
| Size: answer "500 hosts" | P19 (step 2) | M |
| The Linux guide | – | not estimated |

First on this list is the new VRAM formula (VR2 with VR3), by decision.

### Small, but not now

| Point | Why |
|---|---|
| RL4 | The result is right; only a warning is missing |
| GR3 | Changes the FAQ in five languages for a mild note |
| DL3 | Follow Docker's own check when it is done |
| P31 | Agree on the sample first |
| T2 | Withdrawn |
| T3, T4, T5 | Cannot be measured with 12 impressions |
| The other small tool repairs, the site points marked "Next", and ranks 18 and 19 unless everything else is finished | Not chosen |

### Out of reach

Each needs something the founder's limits exclude. From [opportunities.md](../../growth/opportunities.md), "Out of reach".

| Idea | Why not |
|---|---|
| Public API for our tools | Needs a server; the input would leave the browser |
| Check a live host's certificate by its name | A browser cannot read another site's certificate. Needs a server |
| DNS, WHOIS or certificate log lookups | Need an outside service; our pages may only talk to our own site |
| Mail or chat reminder before a certificate ends | Needs a server, a database and an address |
| Run the real Terraform, Collector or GitHub workflow | Needs a server; the whole file would be sent |
| Official GitLab check or `promtool` against the visitor's own system | Needs a token and a connection to that system |
| Test an AWS policy against a real account | Needs the visitor's AWS access |
| Load a repository or manifest by address | The page would contact another site on the visitor's behalf; `connect-src 'self'` forbids it |
| Send a test alert to Slack or PagerDuty | Sends the message and a secret address out |
| Saved work or test results across devices | Needs accounts and a database. Saving on the device is possible |
| Comments, ratings, public snippets | Need a database and somebody to watch them |
| Answers written by an AI model | Needs a paid service, and the input would leave the browser |
| Live prices for cloud or graphics cards | Needs a paid or outside source each day |

### Questions for the founder

From [decisions.md](decisions.md); they also go into `REPORT.md`. Numbers are those of section 7 in `repairs.md`.

| No. | Question |
|---|---|
| 13 | Remove the two "Coming Soon" sections, if nobody is building the command-line version? |
| 14 | May we ship Amazon's list of services? |
| 15 | Two sentences about each of the two people behind the site |
| 16 | Show "Loki Alert Rule Tester" instead of "AlertLint" in lists? |
| 19 | Look up the seven pages in Search Console, and open Bing Webmaster Tools |
| 20 | Stop writing cheat sheets, if none of the four pages is indexed on 9 January? |
| 21 | Add three pages to the weekly sample? |
| – | Add a real linter to the repository? |

## 9. How we measure success

**When:** take the first weekly report whose window starts after the release day. Windows cover 29 days, so that is about 30 days later. Write down the release day.

| Figure | Today | Report | What it can prove |
|---|---|---|---|
| Home page indexed | Yes | S/2026-12-26:33 | **Much.** If it drops out, look at once |
| Pages indexed in the weekly sample | 1 of 21, and 0 of 10 English tools | S/2026-12-26:57, :35-44 | **Something.** One newly indexed tool would be news |
| Corrected posts in that sample | The `if:` post crawled, not indexed. The x509, OOMKilled and Docker build posts unknown | S/2026-12-26:45-48 | **Something:** whether Google read them again |
| Pages unknown to Google | 6 of 40 | G/2026-12-31:29 | **Something**, page by page. The total proves nothing |
| The four new posts indexed | They do not exist yet | None; the founder looks them up in Search Console | **Something** |
| Visits from Bing | 57 | S/2026-12-26:715 | **Little** |
| Visits from ChatGPT | 21 | S/2026-12-26:716 | **Little** |
| Clicks from Google | 5 | S/2026-12-26:10 | **Too small** |
| Impressions in Google | 12 | S/2026-12-26:11 | **Too small** |
| Average position | 20.3 | S/2026-12-26:13 | **Nothing** |
| Visits from Google | 12 | S/2026-12-26:717 | **Too small** |
| Visits without a source | 845 | S/2026-12-26:714 | **Nothing**, until we know what they are |

**Said plainly:**

- Clicks, impressions, position and visits from Google are too small to prove anything. All 23 weekly reports lie between 1 and 7 clicks and between 11 and 49 impressions (`search.md`, section 6).
- Rule of thumb: believe 15 clicks or more, and treat 1 to 10 as unchanged [O].
- Visits from Bing fell from 107 to 46 within four weeks in autumn, without a known cause (`search.md`, section 6). A change of that size after the release says nothing about our work.

**What we can prove on release day, without any visitor:**

| Goal | Proof |
|---|---|
| 64 repairs and the additions of section 5 | One test for each that failed before and passes now |
| 24 site points | A look at each page on the built site, on a phone and on a computer |
| Nothing else changed | The search guard shows only the changes of section 7 |

**Stop rule** from `opportunities.md` [O]: if after 90 days Google has indexed none of the four posts and none has a visit from Bing or an assistant, write no further posts until the site has more links.
