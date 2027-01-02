# French texts, content round 2

Julien Moreau, 2 January 2027. Files: `src/content/blog/fr/`, `src/pages/fr/`. Nothing in `src/data/tool-faqs/` or `src/i18n/pages/` changed in this round.

## 1. New posts

Same file name, `pubDate`, tags, tool link and pictures as the English file. Code, commands, messages and output are identical.

| File | Title (characters) | Description (characters) |
|---|---|---|
| `jq-cannot-index-array-with-string` | jq : corriger l'erreur Cannot index array with string (53) | 157 |
| `certificate-name-mismatch` | Certificate name mismatch : une cause, cinq messages (52) | 155 |
| `yaml-mapping-values-are-not-allowed` | YAML : mapping values are not allowed in this context (53) | 154 |
| `lets-encrypt-64-day-certificates` | Let's Encrypt à 64 jours : votre renouvellement suit-il ? (57) | 158 |

Each English message, quotation and result of a tool has its meaning in French at the first place where it appears. Those short explanations are the only sentences the English text does not have.

## 2. Tool pages

Every sentence of `git diff -- src/pages/<page>.astro` is carried over. Titles, descriptions and headings are unchanged.

| Page | What changed |
|---|---|
| `alertmanager-route-tester` | Step 1: receivers and time intervals that do not exist (also in the step data) |
| `base64-encoder-decoder` | Intro: a whole Kubernetes Secret, values hidden until Show |
| `certificate-decoder` | Two new messages (Go, curl), paragraph on the five clients and the renewal check, "Onze messages", SAN written out, two links to new posts |
| `chmod-calculator` | Intro: umask, 027 gives 640 and 750 |
| `cron-expression-tester` | Sentence with a link to the 64-day post |
| `cron-to-systemd` | Step "Signaler les écarts." (also in the step data), intro, "why" section, note before the switch: no `MAILTO` line |
| `dockerfile-linter` | `COPY --from`: an unknown bare name is a warning |
| `github-actions-validator` | Link to the post on workflows that do not start |
| `gitlab-ci-validator` | GitLab's own words on a missing stage; `optional: true` |
| `ip-address-converter` | Short form `::ffff:192.168.1.10`, sentence on IPv6 compression |
| `jq-playground` | Two rows in the table, link to the jq post |
| `json-yaml-converter` | YAML validator for syntax, no schema; link to the YAML post |
| `logql-promql-helper` | Only `rate` in the first list, `sum_over_time` in the second |
| `subnet-calculator` | Rows /21 to /17 |
| `subnet-splitter` | The `cidrsubnet()` line |
| `systemd-unit-validator` | "has a bad unit file setting" (also in the step data), `ExecStart=` with a bare name. The comment with 439 does not exist in the French file |

## 3. Corrected posts

All 21 carry every change of `git diff -- src/content/blog/en/<post>.md`. 20 have `updatedDate: 2027-01-02`; `terraform-forces-replacement` has none, like the English file. Titles and descriptions are unchanged.

- In `github-actions-if-condition-always-true` one heading changed, as in English: "Le `success()` implicite reste quand vous ajoutez un `if:`".
- In `common-gitlab-ci-mistakes` and `github-actions-workflow-not-triggering-filters` the link to the security post now goes to its French form.
- In `docker-run-vs-compose` comments in the code were French before. The new ones are French too. A test that compares code must leave comments out for this file, or it goes red.

## 4. FAQ, point 5

Tried again after Rohan Deshmukh reported both repairs as finished.

| Text | Tried with | Result |
|---|---|---|
| F5 | `rate`, `sum by … > 10`, `count_over_time` from LogQL to PromQL | Still true: `count_over_time` becomes `increase()` and the tool says why |
| F6 | `increase`, `sum_over_time`, `avg_over_time` from PromQL to LogQL | Still true: the tool now says that Loki refuses them without `unwrap`, and it does not add the stage |
| F20 | Issued 2027-04-15 with the forced line of the post and with `0 0,12 * * *`, both Certbot choices | Still true. The link holds start day, lifetime, rule, time zone and the choice, never the certificate |

These ran on the code of the two tools; the new Certbot labels I also saw in the browser. I searched the FAQ, pages and posts of all five languages for `first_over_time`, `min_over_time`, `Inf` and Certbot 4.0: no text contradicts the tools. No sentence changed in any language.

## 5. Checks

- All 25 posts compared with the English files by script: dates, tags, number and content of code blocks, links, tables, heading levels, code words in the text. What is left is listed in 3 and 6.
- 41 pages (4 new posts, 16 tool pages, 21 corrected posts) opened in French at 360 and 1280 px on the dev server: status 200, no sideways scrolling, no text outside its box. Wide tables scroll inside their own frame, as in English.
- `blog-relatedtool`, `blog-kind`, `tool-faqs` and `tool-faqs.frozen` pass. `rehype-blog-thumb` ran out of its 5 seconds on the busy computer; alone, with a longer limit, 11 of 11 pass.
- `blog-dates` is red for one reason: `lets-encrypt-64-day-certificates` has the date 2 January, which begins in UTC at 05:30 in India. It names all five languages.
- `src/lib/blog-translations.test.ts` did not exist yet.

## 6. Not sure, or open

1. `logql-vs-promql` and `reading-promql`: the English posts have an older paragraph with a link to the Grafana post that the French ones never had. It is not part of this change, so I left it out. A link test will show it.
2. `validate-gitlab-ci-yml`: the French words "référence des mots-clés" link to our validator, the English ones have no link. Old; left as it is.
3. Eight older French posts have no `relatedTool` although the English ones do: cron-expressions-explained, cron-to-systemd-timers, github-actions-security-misconfigurations, logql-vs-promql, reading-promql, regex-for-log-lines, unifying-cve-ignore-files, unit-testing-loki-alert-rules. Old; left as it is.
4. Terms: "joker" for wildcard and "étiquette" for the label of a host name, as the certificate page already says. In the new table row I wrote "un seul niveau", because the English says "one level".
5. "deux-points" is singular in French ("un deux-points"), and "espace" is feminine as a printed character ("une espace"). Correct, but it can surprise a reader.
6. New tool links in new posts go to the French tool page. Older posts link to the English one; I did not change them.
7. F6, all five languages: "One function changes its name" holds for the functions the answer lists. The helper also turns `bytes_rate` into `rate` and `bytes_over_time` into `sum_over_time`, which the answer does not list. That was so before the repairs, so I did not change it. If it should be exact: "Of the common functions, one changes its name".
