# Content, round 2: Brazilian Portuguese (Camila Duarte)

2027-01-02, branch `growth/2027-01`. Nothing committed. The English files were not changed.

## 1. New posts in `src/content/blog/pt-br/`

Code blocks and the two comments under the picture are copied from the English file by a script, so they are identical. Dates, tags, pictures and link targets are the same.

| File | Title (characters) | Description |
|---|---|---|
| `jq-cannot-index-array-with-string.md` | jq: Cannot index array with string e como corrigir (50) | 153 |
| `certificate-name-mismatch.md` | Certificado e nome não correspondem: cinco mensagens de erro (60) | 153 |
| `yaml-mapping-values-are-not-allowed.md` | YAML: mapping values are not allowed in this context (52) | 153 |
| `lets-encrypt-64-day-certificates.md` | Let's Encrypt e 64 dias: sua renovação ainda funciona? (54) | 147 |

English messages stay in English and get their meaning in Portuguese. Links to pages that exist only in English say "(em inglês)", except the link to the x509 post.

## 2. Tool pages in `src/pages/pt-br/`

| File | What changed |
|---|---|
| `alertmanager-route-tester.astro` | Step: receivers and time intervals are checked (also in the step data) |
| `base64-encoder-decoder.astro` | Intro: a whole Kubernetes Secret in Decode mode |
| `certificate-decoder.astro` | Two new messages, "Onze mensagens", paragraph on client messages and renewal check, links to two new posts |
| `chmod-calculator.astro` | Intro: `umask` |
| `cron-expression-tester.astro` | Sentence with a link to the 64-day post |
| `cron-to-systemd.astro` | Step "Sinaliza as lacunas.", intro, "why" section, note before the switch (P20) |
| `dockerfile-linter.astro` | `COPY --from` text |
| `github-actions-validator.astro` | Link to the post on workflows that do not start |
| `gitlab-ci-validator.astro` | GitLab's own words on a missing stage; `optional: true` |
| `ip-address-converter.astro` | IPv6 sample `::ffff:192.168.1.10`, sentence on compression (P22) |
| `jq-playground.astro` | Two rows in the table, link to the new post |
| `json-yaml-converter.astro` | Intro: YAML syntax check, no schema; link to the new post |
| `logql-promql-helper.astro` | "Converte de forma limpa": only `rate`; `sum_over_time` in the note (P21) |
| `subnet-calculator.astro` | Rows /21 to /17 |
| `subnet-splitter.astro` | Intro: the `cidrsubnet()` line |
| `systemd-unit-validator.astro` | `has a bad unit file setting`, `ExecStart=`. Commands as code were already in |

Titles, descriptions and headings are unchanged.

## 3. Corrected posts in `src/content/blog/pt-br/`

Every change of the English file is carried over, with the same `updatedDate` (2027-01-02). `terraform-forces-replacement` has no new date in English, so none here.

| File | What changed |
|---|---|
| `common-gitlab-ci-mistakes.md` | Default stages, GitLab's message, `dependencies`, `only`/`except`, template without a dot. Link to the security post now goes to the Portuguese one |
| `convert-docker-run-to-compose.md` | Quotes for ports, declared volumes and networks, `--expose`, shell variables, five samples |
| `cron-expressions-explained.md` | 15× instead of 60×, clock changes, "próximos horários" |
| `cron-to-systemd-timers.md` | Invented output removed, `--iterations`, link to the 64-day post, one line at a time |
| `debug-alertmanager-routing.md` | Broken matcher, missing label, what the tester reads and does not apply |
| `debug-prometheus-relabeling.md` | Dropped targets through the API, empty `__address__` |
| `docker-run-vs-compose.md` | Samples, quotes, external networks and volumes, `sudo` |
| `github-actions-if-condition-always-true.md` | Quotes are harmless, `success()` stays, falsy values. One heading changed, as in English |
| `github-actions-security-misconfigurations.md` | `actionlint`, `pull_request_target`, March 2025, SHA-256, samples, what the tool finds |
| `github-actions-workflow-not-triggering-filters.md` | `?`, tags, 3,000 files, default branch, samples |
| `how-alertmanager-routing-works.md` | Root route without matchers, old forms deprecated |
| `learn-devops-in-90-days.md` | Ten missions instead of one a week. Intro and picture text were already in |
| `logql-vs-promql.md` | `quantile`, `rate_counter`, what the tool refuses |
| `prometheus-relabel-configs-explained.md` | Comment in a sample, number of addresses |
| `reading-promql.md` | Native histograms, `bool`, bracket in a sample |
| `regex-for-log-lines.md` | `(?im)` in JavaScript |
| `terraform-forces-replacement.md` | Link to the jq post |
| `unable-to-get-local-issuer-certificate.md` | Link to the certificate name post |
| `unifying-cve-ignore-files.md` | Snyk's own ID, `exp:` in Trivy, no date in Grype, `effectiveUntil` |
| `unit-testing-loki-alert-rules.md` | New sample format, failing case, limits of AlertLint |
| `validate-gitlab-ci-yml.md` | No runner starts, GitLab's message, stages, `rules`, `glab ci lint`, `!reference`, link to the YAML post |

## 4. `docs/plans/growth-2027-01/brief.md`

P20 to P25, the IPv6 description with its reason, and the date of the privacy and security pages in five languages.

## 5. Checks

| Check | Result |
|---|---|
| Comparison with English (own script): code, links, pictures, dates, tags | The 25 files agree, apart from the points in section 6 |
| `blog-dates`, `blog-relatedtool`, `blog-kind`, `rehype-blog-thumb` | 105 pass, 1 fails: `blog-dates`, because the 64-day post is dated 2 January and the test uses UTC, where it was still 1 January. It fails for all five languages |
| Four new posts and 16 tool pages at 360 and 1280 px, dev server on port 4321 | All open, no text beyond the edge, no missing picture |
| 11 corrected posts at 360 px | The same. The other ten were not opened |

`src/lib/blog-translations.test.ts` did not exist yet, so it was not run.

## 6. Not sure, or left as it is

- **"Certificado e nome não correspondem"** (title): the fixed term is "o nome não corresponde". I chose the form that works as a title.
- **"wildcard" and "curinga":** the posts say "wildcard", the certificate page says "curinga". The same with "CA" and "AC". I kept the word of each place.
- **Chrome in Portuguese:** I described the warning page and wrote "Advanced" (Avançado). I did not check the wording in a Portuguese Chrome.
- **"mute times"** (`debug-alertmanager-routing`): kept in English and explained, because "silêncio" means another feature there.
- **Comments in samples** are translated in `docker-run-vs-compose`, as they were before. The chmod and chown posts also translate words in samples. A test that compares code must allow for these three.
- **Older gaps, not in this task:** `logql-vs-promql` and `reading-promql` lack the paragraph that links to `grafana-datasource-was-not-found`. `private-ip-address-ranges-rfc-1918` links to the English CIDR post although a Portuguese one exists.
