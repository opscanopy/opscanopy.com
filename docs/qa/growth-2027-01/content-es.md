# Content round 2, Spanish: Aoife Brennan

Branch `growth/2027-01`, 2027-01-02, nothing committed. Only `src/content/blog/es/` and `src/pages/es/` were changed.

- Four new posts, 16 tool pages and 21 corrected posts are written.
- Code, dates, tags, links, pictures and headings were compared with the English files by script. Every remaining difference is listed below.
- 20 pages opened in Spanish at 360 and 1280 px: no overflow, no broken picture, no script error.
- The only red test is `blog-dates`: 2 January has not begun in UTC.
- `src/lib/blog-translations.test.ts` did not exist yet, so it has not run.

## 1. New posts

Same `pubDate`, tags, pictures, commands and outputs as the English file. Each English message is explained where it first appears.

| File in `src/content/blog/es/` | Title | Characters |
|---|---|---|
| `jq-cannot-index-array-with-string.md` | jq: Cannot index array with string, y cómo solucionarlo | 55 |
| `certificate-name-mismatch.md` | El nombre del certificado no coincide: cinco mensajes | 53 |
| `yaml-mapping-values-are-not-allowed.md` | YAML: mapping values are not allowed in this context | 52 |
| `lets-encrypt-64-day-certificates.md` | Let's Encrypt a 64 días: ¿funciona tu renovación? | 49 |

All four descriptions have 160 characters or less. English-only targets (course, guide, cheat sheets) keep their English address.

## 2. Tool pages

| File in `src/pages/es/` | What changed |
|---|---|
| `alertmanager-route-tester` | Step 1: receivers and time intervals are checked (step data too) |
| `base64-encoder-decoder` | Intro: a whole Kubernetes Secret |
| `certificate-decoder` | Two messages in the table, "Once mensajes", paragraph on the five clients and the renewal check, two links |
| `chmod-calculator` | Intro: umask |
| `cron-expression-tester` | Paragraph with the link to the 64-day post |
| `cron-to-systemd` | Step "Señala las brechas" (step data too), intro, "why" section, note before the switch |
| `dockerfile-linter` | DF003: when it fails the build and when it is a warning |
| `github-actions-validator` | Link to the post on workflows that do not start |
| `gitlab-ci-validator` | GitLab's own words for a missing stage; `optional: true` |
| `ip-address-converter` | Short form `::ffff:192.168.1.10`, sentence on compression |
| `jq-playground` | Two table rows, link to the jq post |
| `json-yaml-converter` | Intro: syntax validator without a schema; link to the YAML post |
| `logql-promql-helper` | Only `rate` maps cleanly; `sum_over_time` in the note |
| `subnet-calculator` | Rows /17 to /21 |
| `subnet-splitter` | Intro: the `cidrsubnet()` line |
| `systemd-unit-validator` | Step "Decir qué haría systemd" (step data too), `ExecStart=`. The `inlineCode` change was already there. The 439/440 comment does not exist in the Spanish file |

## 3. Corrected posts

Each carries every change of `git diff -- src/content/blog/en/<post>.md`. `updatedDate` is `2027-01-02`, as in English; `terraform-forces-replacement` has none, as in English.

`common-gitlab-ci-mistakes`, `convert-docker-run-to-compose`, `cron-expressions-explained`, `cron-to-systemd-timers`, `debug-alertmanager-routing`, `debug-prometheus-relabeling`, `docker-run-vs-compose`, `github-actions-if-condition-always-true`, `github-actions-security-misconfigurations`, `github-actions-workflow-not-triggering-filters`, `how-alertmanager-routing-works`, `learn-devops-in-90-days`, `logql-vs-promql`, `prometheus-relabel-configs-explained`, `reading-promql`, `regex-for-log-lines`, `terraform-forces-replacement`, `unable-to-get-local-issuer-certificate`, `unifying-cve-ignore-files`, `unit-testing-loki-alert-rules`, `validate-gitlab-ci-yml`.

**Changed beyond the English diff:**

- `logql-vs-promql` and `reading-promql`: a paragraph on `Datasource … was not found` stands in the English and German files and was missing in Spanish. Added, with the link to the Spanish post.
- `common-gitlab-ci-mistakes` and `github-actions-workflow-not-triggering-filters`: the link to the post on security mistakes went to the English page. It goes to the Spanish one now.

## 4. Differences from the English files that stay

- `docker-run-vs-compose`: the comments inside the code are in Spanish, as they were before. My new comments follow that. Commands are identical.
- Inline code: the YAML post says `clave: valor` for `key: value`. The certificate post has five more names and the YAML post one more `: ` in code marks, because the explanation of a message repeats them. `debug-prometheus-relabeling`, `github-actions-security-misconfigurations` and `logql-vs-promql` have small older differences in code marks.

## 5. Checks

| Check | Result |
|---|---|
| `blog-dates`, `blog-relatedtool`, `blog-kind`, `rehype-blog-thumb` | 105 of 106 pass. Red: the 64-day post is dated 2027-01-02, and UTC still had 1 January. The same line appears for all five languages |
| 20 pages at 360 and 1280 px, dev server on port 4321, analytics blocked | 40 of 40 without overflow. Wide tables scroll inside their own box, as in English |
| 50 internal addresses used in these files | all 200 |
| Words the posts and pages quote from the tools ("Hostname to check", "Requests a new certificate at every run", "Show") | found in the tools |

Not run: full tests, type check, build. Outside links were not opened again; they are the same as in English.

## 6. Where I am not sure

1. **"etiqueta"** stands for a DNS label in the certificate post and for a Kubernetes label in the YAML post. Both are usual; the context separates them.
2. **"dos puntos"** has no plural form in Spanish, so "a second colon" became "un segundo `: `" in the text and "los segundos dos puntos" in the picture description.
3. **"mute times"** and **"receivers"** stay English, as in the other Alertmanager texts.
4. **"obsoletas"** for "deprecated" (GitLab `only`/`except`, Alertmanager `match`): they still work, and the sentences say so or imply it.
5. **"declarar" and "commitear"**: the older posts differ from each other in such words. I kept the word of each file.

## 7. Open

- **Tool links in the older Spanish posts** go to the English tool pages, for example `/promql-explainer/` instead of `/es/promql-explainer/`: 44 links in the 21 corrected posts. They were like that before; the new posts use `/es/`. One decision for all languages would be good.
- **English `validate-gitlab-ci-yml.md:185`** still says "don't let the runner be the first thing to read it". The corrected text above it says that no runner starts at all. Not changed, because the English files are frozen. The Spanish file says the same.
- **`blog-translations.test.ts`**: run it when it is there. The translated comments in `docker-run-vs-compose` may turn it red.
