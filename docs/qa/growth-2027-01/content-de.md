# Content round 2: German

Hannah Weiss, 2 January 2027. Branch `growth/2027-01`, nothing committed. Files: `src/content/blog/de/` and `src/pages/de/` only. The English files were not touched.

## 1. New posts

All four say "du", like the newest German posts, and use „…“. Code, commands, error messages and output are the same as in English. An English message gets its meaning in German where it first appears.

| File in `src/content/blog/de/` | Title (characters) | Description (characters) |
|---|---|---|
| `jq-cannot-index-array-with-string.md` | jq: Cannot index array with string – Ursache und Lösung (55) | 152 |
| `certificate-name-mismatch.md` | Zertifikat passt nicht zum Hostnamen: fünf Fehlermeldungen (58) | 144 |
| `yaml-mapping-values-are-not-allowed.md` | YAML: mapping values are not allowed in this context (52, the same as in English, because people search for the message) | 150 |
| `lets-encrypt-64-day-certificates.md` | Let’s Encrypt: 64 Tage Laufzeit – reicht deine Erneuerung? (58) | 153 |

Sentences that the English text does not have: short German meanings of English messages and labels, and "(auf Englisch)" after links to the course, the guides and the cheat sheets.

## 2. Tool pages

| File in `src/pages/de/` | What changed |
|---|---|
| `alertmanager-route-tester.astro` | Step 1: a full file is checked for receivers and time intervals that do not exist (also in the structured data) |
| `base64-encoder-decoder.astro` | Intro: paste a whole Kubernetes Secret |
| `certificate-decoder.astro` | Two more error messages, "Elf Meldungen", paragraph on the client messages and the renewal check, two links to new posts |
| `chmod-calculator.astro` | Intro: umask |
| `cron-expression-tester.astro` | Sentence with a link to the 64-day post |
| `cron-to-systemd.astro` | Four places: step "Lücken kennzeichnen" (also in the structured data), intro, the paragraph on the differences, the note on `MAILTO` and the working directory |
| `dockerfile-linter.astro` | Rule on `COPY --from`: what is an error and what is a warning |
| `github-actions-validator.astro` | Link to the post on workflows that do not start |
| `gitlab-ci-validator.astro` | GitLab's own words for a wrong stage; `optional: true` |
| `ip-address-converter.astro` | Short form `::ffff:192.168.1.10`; sentence on IPv6 compression |
| `jq-playground.astro` | Two more filters in the table; link to the jq post |
| `json-yaml-converter.astro` | Intro: YAML syntax check, no schema; link to the YAML post |
| `logql-promql-helper.astro` | Only `rate` maps cleanly; `sum_over_time` in the note |
| `subnet-calculator.astro` | Rows /21 to /17 |
| `subnet-splitter.astro` | Terraform line `cidrsubnet()` |
| `systemd-unit-validator.astro` | "has a bad unit file setting" (also in the structured data); bare name in `ExecStart=`. The `inlineCode` change in this file is not mine |

Titles, descriptions, H1 and headings are unchanged.

## 3. Corrected posts

Every change of the English file is carried over, with `updatedDate: 2027-01-02`. `terraform-forces-replacement` has no such date in English, so it has none here. Titles and descriptions are unchanged. Each post keeps its own form of address and its own quotation marks.

| File in `src/content/blog/de/` | What changed |
|---|---|
| `common-gitlab-ci-mistakes.md` | Stages that always exist, the text of the no-script error, `dependencies`, `only`/`except` deprecated, template without a dot |
| `convert-docker-run-to-compose.md` | Quoting ports, top-level `volumes:` and `networks:`, healthcheck as a list, shell variables, `--expose`, one command at a time |
| `cron-expressions-explained.md` | 15 times the load, three characters, clock changes in cronie and Debian's cron, what the tester does then |
| `cron-to-systemd-timers.md` | `--iterations=3` without invented output, link to the 64-day post, one line at a time |
| `debug-alertmanager-routing.md` | A wrong quote makes Alertmanager refuse the file, `.*` also matches a missing label, what the tester checks |
| `debug-prometheus-relabeling.md` | Dropped targets through the API and the web page, empty `__address__` |
| `docker-run-vs-compose.md` | `volumes:` block, quoting ports, Redis command, password in the sample, `external: true` |
| `github-actions-if-condition-always-true.md` | Quotes are harmless, `success()` stays (heading too), falsy values, inputs as strings |
| `github-actions-security-misconfigurations.md` | actionlint, default branch, GitHub's new block, March 2025 and the CVE, SHA-256 |
| `github-actions-workflow-not-triggering-filters.md` | `?`, tags, 3,000 files, default branch |
| `how-alertmanager-routing-works.md` | Root route without matchers, `match` and `match_re` deprecated |
| `learn-devops-in-90-days.md` | Ten missions, Day 7 and Day 90. Two places were already done by somebody else |
| `logql-vs-promql.md` | `quantile`, `rate_counter`, what the helper does and refuses |
| `prometheus-relabel-configs-explained.md` | Comment on the empty label, number of addresses |
| `reading-promql.md` | Native histograms, `> bool 0` |
| `regex-for-log-lines.md` | `(?im)` in JavaScript |
| `terraform-forces-replacement.md` | Link to the jq post |
| `unable-to-get-local-issuer-certificate.md` | Error 62 with a link to the name post |
| `unifying-cve-ignore-files.md` | `exp:`, `reason`, Snyk's own ID, `effectiveUntil`, expiry and paths |
| `unit-testing-loki-alert-rules.md` | Sample in AlertLint's format, second test, limits of AlertLint |
| `validate-gitlab-ci-yml.md` | GitLab refuses and not the runner, stages, `include`, `glab ci lint`, `!reference`, link to the YAML post |

Three small things beyond the English changes of this round:

- `logql-vs-promql.md` and `reading-promql.md` each lacked a paragraph that the English post has had for longer, on "Datasource … was not found". I added it, with the link to the German post.
- `common-gitlab-ci-mistakes.md` and `github-actions-workflow-not-triggering-filters.md` linked to the English security post, although it exists in German. They now link to `/de/blog/…`.

## 4. Where I am not sure

1. **Code comments** stay English, as in the other German posts. Only `docker-run-vs-compose.md` had German comments before. My new comments there are German too, so four of its code blocks differ from the English ones, in comments only.
2. **Anchors inside `unable-to-get-local-issuer-certificate.md`** are German (`#ursache-1-…`), so they differ from the English ones. That was so before.
3. **Form of address:** the tool pages say "Sie", the new posts "du". That difference existed before.
4. **Two links with different words:** the tool pages call the 64-day post "Let’s-Encrypt-Zertifikate mit 64 Tagen Laufzeit". Its title is a question and did not fit into the sentence.
5. **Tool links in the older posts** go to the English tool pages (`/gitlab-ci-validator/`), in the newer ones to `/de/…`. I left the older ones, because no change of this round touches them.
