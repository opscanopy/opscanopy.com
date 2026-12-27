# Second check of the search surface: GitHub Actions validator

By Rafael Monteiro (Search Rank Analyst), 2026-12-27, third round. Made with my own script, not with `scripts/seo-surface-*`, and not from Marta's `search-surface.md`.
**[M]** measured, **[E]** estimate, **[O]** opinion. "Spec" is [spec.md](../plans/gha-validator-2026-12/spec.md), "brief" is [brief.md](../plans/gha-validator-2026-12/brief.md).

| | Build |
|---|---|
| Before | Saved build of `main`, 9925d96 |
| **Final build** | `candidate-gha-4`, a cold build of 2026-12-27, 00:51:46 to 01:02:13, ready 01:05:57. It holds the engine repairs of decision 28. Uncommitted changes on 9925d96 |

Since that build, only one unit test and three data files that the build itself writes have a newer date. [M]

## Result

**Unplanned differences: none.** [M]

| Comparison | HTML pages | What differs |
|---|---|---|
| `main` → final build | 708 → 708, none lost, none new | **5 pages in content**, all validator pages: 26 changed and 2 new text blocks on each, and 15 blocks of structured data in total. 5 more pages only in the name of one script. 7 lines in `llms-full.txt`. All planned |
| Round 2 → final build | 708 → 708, none lost, none new | **No page in content.** The five validator pages name a new script and a new style file. See below |

- **No address, title, description, canonical, robots rule, language link, heading, FAQ question or internal link changed**, in either comparison. [M]
- **This build cannot show the new dates.** They come from the commit. See "After the commit".

**What the engine repair changed (round 2 → final build).** All of it is decision 28 in the brief; spec sections 1, 5 and 8 describe it. [M]

| File | Why |
|---|---|
| Validator script, style file and engine: new names | The repairs, and the line that says how many findings are not shown |
| The five message files: new names | The same line, in five languages. A visitor sees it only with more than 200 new findings |
| `/pagefind/pagefind-entry.json` | **Not a script or style file, but not a fault:** the same five entries with the same values, in another order. The build writes them in any order. All other files of the site search are identical |

**Earlier rounds**

- Round 1, 2026-12-26, build of 18:33:56: five text changes were not in the plan (N1 to N5). Decision 25 accepted them.
- Round 2, 2026-12-26, build of 21:43:46: only the three ordered repairs R1 to R3 were new. No unplanned difference.

## Added to the plan after the first round

Decision 25 in the brief accepts N1 to N5 and orders R1 to R3. Spec section 9 lists them under "Added after the check of the Content stage" (lines 600 to 613). My first round had reported N1 to N5 as not planned.

| No. | Change | Where it shows | Status |
|---|---|---|---|
| N1 | FAQ answer "Does my workflow ever leave my browser?" starts with "Not unless you share it" and says that "Copy link" and the page address hold the whole workflow | Page, `FAQPage` data, `llms-full.txt` line 148 | Planned, decision 25 |
| N2 | FAQ answer "Why is pull_request_target so dangerous?" says that GitHub blocks the trigger by default in public repositories and that newer `actions/checkout` versions refuse fork code. Both are on GitHub's pages, read 2026-12-26: [default policy](https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target), [checkout README](https://github.com/actions/checkout) [M] | Page, `FAQPage` data, `llms-full.txt` line 156 | Planned, decision 25 |
| N3 | Paragraph on actionlint says what both tools check | Page text | Planned, decision 25 |
| N4 | Label of two samples is "steps" instead of "step" | Page text, `title` of the label | Planned, decision 25 |
| N5 | `on: push` added to the two permissions samples | Page text, text of the copy button | Planned, decision 25 |
| R1 | Intro below the result no longer says that ordinary linters skip these faults; it names wrong keys and names instead | Page text, block 196 | Planned, decision 25. **Done in all five languages** |
| R2 | Card "pull_request_target + checkout" says that GitHub now blocks this by default in public repositories and that the protection can be switched off | Page text, block 226 | Planned, decision 25. **Done in all five languages** |
| R3 | FAQ answer "What common errors …?" says that each of the errors makes GitHub refuse the whole file, not only the first two | Page text, block 291; `FAQPage` data, answer 9; `llms-full.txt` line 176 | Planned, decision 25. **Done in all five languages** |

**R1 to R3 stand in the same three places on all five pages**, and each language has its own text. [M] The table under point 5 shows the new words.

`npm run seo:diff` cannot show these changes one by one: it allows `FAQPage` as a whole and compares body text only by the number of words.

## Self-test of the script

Done on 2026-12-26 and repeated on 2026-12-27 with the copy of the script that stands at the end of this file. Both gave the same result.

| Test | Expected | Found [M] |
|---|---|---|
| Saved build against itself, both sides read separately | 0 differences | **0** in 708 of 708 pages and 2,005 of 2,005 files |
| Copy with one title changed (`/about/`) | found | found |
| Copy with one page removed (`/contact/`) | found | found |
| Copy with one link removed (`/slugify/`) | found | found |
| Eight more planted changes: page added, word changed, language link, heading, canonical, `noindex` added, FAQ data, line in `robots.txt` | found | **all 8 found** |
| Control: only the hashed name of an `/_astro/` file changed (`/security/`) | not reported | not reported |

It found the 11 planted changes and nothing else.

## 1. Files and addresses

| | Before | After |
|---|---|---|
| HTML pages | 708 | 708. **None lost, none new** |
| All files | 2,005 | 2,011. The 6 new ones are scripts: five message files (en, de, es, fr, pt-br) and `expr-lexer` |
| Pages in the site search | en 290; de, es, fr, pt-br 78 each | the same |

## 2. Search fields on all 708 pages

| Field | Pages that differ [M] |
|---|---|
| Title, description, canonical, robots, language links, `lang` | 0 |
| H1, H2, H3 | 0 |
| Internal links and their text; external links | 0 |
| All other tags in the head; `id` attributes | 0 |
| Structured data | 5: the validator pages, 3 blocks each, **15 in total, as planned** |

The 15 are the same in every language: [M]

| Block | What changed |
|---|---|
| `SoftwareApplication` | Only `featureList`: 6 entries before, 9 now. The 3 new ones stand in second to fourth place |
| `HowTo` | Only the text of steps 3 and 4 |
| `FAQPage` | Only the answers 1, 2, 3, 4, 8, 9 and 10. All 10 questions and their order are the same. Answers 2, 4 and 9 hold N1, N2 and R3 |

## 3. Files for search engines and assistants

| File | Result [M] |
|---|---|
| `robots.txt`, `sitemap-index.xml`, `sitemap-0.xml`, `_redirects`, `_headers`, `rss.xml`, `llms.txt` | Identical, byte for byte. No changed lines |
| `llms-full.txt` | 7 changed lines: 144, 148, 152, 156, 172, 176, 180. All are answers in the record of this validator (lines 128 to 181). Nothing else changed. All planned; lines 148, 156 and 176 hold N1, N2 and R3 |
| `sw.js`, `site.webmanifest` | Identical |

<details>
<summary>The 7 changed lines of llms-full.txt</summary>

```diff
@@ line 144 @@  **What does the GitHub Actions validator check?**
-Two things at once. First, it parses your workflow YAML and reports syntax errors, bad indentation, and structural mistakes — the things that make a run fail before a single step executes. Second, and more importantly, it runs a set of security-misconfiguration checks that ordinary linters skip: the pull_request_target + checkout “pwn request” pattern, script injection through untrusted ${{ github.* }} expressions, third-party actions pinned to a mutable tag instead of a commit SHA, and over-broad permissions such as write-all. You get errors and dangerous patterns in one pass.
+YAML and structure, names, and security. It reports syntax errors, wrong workflow, job and step keys, misspelled GitHub runner names in runs-on, actions without a version, unknown context, step and matrix names in expressions, and unknown schedule time zones. The security checks cover the pull_request_target + checkout “pwn request” pattern, script injection through untrusted ${{ github.* }} expressions, third-party actions pinned to a mutable tag instead of a commit SHA, and over-broad permissions such as write-all. It does not check shell code in run steps, the inputs of actions, expression syntax or function names, whether a key or context is allowed in its place, step ids in wait and cancel, YAML merge keys (<<), whether actions, secrets and variables exist, or whether the run will succeed.
@@ line 148 @@  **Does my workflow ever leave my browser?**
-No. The validator runs 100% client-side. Your workflow YAML is parsed and analysed inside your browser tab — nothing is uploaded to a server, and there is no account or signup. You can safely paste internal or proprietary workflows, including ones with secret names and private runner labels.
+Not unless you share it. Your YAML is parsed and analysed inside your browser tab; none of it is uploaded, and there is no account or signup. You can paste internal workflows, including ones with secret names and private runner labels. But “Copy link”, and the page address after a run, contain the whole workflow: anyone with that link can read it.
@@ line 152 @@  **How is this different from actionlint?**
-actionlint is excellent at syntax, expression typing, and shellcheck integration — and you should keep using it. But the mistakes that actually get repositories compromised are security ones: running untrusted code with a privileged token, interpolating attacker-controlled text straight into a shell, or pulling a third-party action by a tag that its author can silently move. This tool focuses on those security misconfigurations, validates the YAML too, and needs nothing installed.
+actionlint goes deeper into expressions and scripts: it checks types and function calls, and it can run shellcheck on your run steps — so keep using it. This validator checks keys, GitHub runner names, and the context, step and matrix names in expressions, but not types, functions or shell code. Its focus is the mistakes that get repositories compromised: running untrusted code with a privileged token, interpolating attacker-controlled text straight into a shell, or pulling a third-party action by a tag that its author can silently move. It needs nothing installed.
@@ line 156 @@  **Why is pull_request_target so dangerous?**
-A workflow triggered by pull_request_target runs in the context of the base repository — with access to its secrets and a read/write GITHUB_TOKEN — but it can be triggered by a pull request from any fork. If that workflow also checks out the PR head (actions/checkout with the PR ref) and then builds, tests, or runs scripts from it, an attacker's fork code executes with your secrets. That is the classic “pwn request”. The validator flags pull_request_target whenever it is paired with a checkout of untrusted PR code.
+A workflow triggered by pull_request_target runs in the context of the base repository — with access to its secrets and a read/write GITHUB_TOKEN — even when the pull request comes from a fork. If it also checks out the PR head (actions/checkout with the PR ref) and then builds, tests, or runs it, an attacker's fork code executes with your secrets. That is a “pwn request”. GitHub now blocks the trigger by default in public repositories, and newer actions/checkout versions refuse fork code under it, but both can be switched off. The validator flags pull_request_target whenever it is paired with actions/checkout.
@@ line 172 @@  **How do I validate a GitHub Actions workflow without pushing it?**
-Paste the workflow YAML into a browser-based validator to catch errors before committing — no install and no push needed. This tool runs the full check set (YAML structure plus security misconfigurations) entirely in your browser, so you get instant feedback on syntax errors, missing runs-on, bad trigger names, and dangerous patterns like unpinned actions or script injection before the workflow ever reaches GitHub.
+Paste the workflow YAML into a browser-based validator to catch errors before committing — no install and no push needed. This tool runs all its checks in your browser, so you get instant feedback on syntax errors, a missing runs-on, bad trigger names, misspelled keys, actions without a version, unknown names in expressions, and dangerous patterns like unpinned actions or script injection before the workflow ever reaches GitHub. A clean result does not prove that the run will succeed.
@@ line 176 @@  **What common errors break a GitHub Actions workflow?**
-Frequent issues include a missing runs-on on a job, a step that specifies both uses and run, a needs reference pointing at a job that does not exist, an invalid trigger event name, and bad YAML indentation. The validator catches each of these as structural errors with the line number where the problem occurs, so you can fix them before the run fails on GitHub.
+Frequent issues include a misspelled key (working-dir for working-directory), an action without a version, a job without runs-on, a step with both uses and run, a needs reference to a job that does not exist, an invalid trigger event name, and bad YAML indentation. Each of these makes GitHub refuse the whole file. The validator reports all of these with a line number, so you can fix them before you push.
@@ line 180 @@  **Is there a free online GitHub Actions linter that needs no install?**
-Most static checkers — actionlint, zizmor, action-validator — require a CLI or a Rust/Go toolchain. This validator is free, needs no install or signup, and runs entirely in your browser. It checks both YAML validity and the security misconfigurations (unpinned actions, template injection, dangerous triggers, over-broad token permissions) that the CLI tools cover, without any local setup.
+Yes. Many static checkers — actionlint, zizmor, action-validator — are command-line tools first. This validator is free, needs no install or signup, and runs entirely in your browser. It checks YAML structure, keys, GitHub runner names, missing action versions, names in expressions and common security mistakes such as unpinned actions, script injection and over-broad permissions. It does not cover everything those tools do: actionlint also checks expression types.
```

</details>

## 4. All pages except the five validator pages

**The visible text is the same on all 703.** [M] 698 are identical byte for byte. The other 5 differ in one place only, the hashed name of one script:

| Pages | Cause | Planned? |
|---|---|---|
| `/github-actions-expression-tester/` and its de, es, fr and pt-br copies | The validator now uses the tester's lexer, so the build moved it into a file that both tools load: `expr-lexer`, 593 bytes gzip. The tester's own script and engine have new names for that reason | Yes, but in spec.md section 8 (line 462), not in section 9. The brief says "every other page: no difference" |

Other files that differ, none of them an address for visitors: [M]

| File | Cause | Planned? |
|---|---|---|
| Validator script, style file and engine | The change itself. Engine 10,225 → 15,361 bytes gzip | Yes, spec.md section 8, and decision 28 |
| Five message files | Findings in five languages | Yes, spec.md sections 7 and 8, and decision 28 |
| Search index in `/pagefind/` | Only the entries of the five validator pages changed, and the order of the languages in one file | Follows from the new text |

## 5. The five validator pages

**All five changed in the same places: 26 text blocks are different and 2 are new.** [M] Each language has its own text; only the samples, the labels and the words Error, Warning and Info are the same everywhere, as before or as decided.

| | en | de | es | fr | pt-br |
|---|---|---|---|---|---|
| HTML before, bytes | 190,397 | 194,484 | 193,901 | 195,154 | 193,931 |
| HTML after, bytes | 193,335 | 197,922 | 197,666 | 198,878 | 197,492 |
| Words in the site search, before | 2,440 | 2,418 | 2,707 | 2,768 | 2,702 |
| Words in the site search, after | 2,719 | 2,699 | 3,070 | 3,149 | 3,043 |

The pages grow by 2.9 to 3.8 KB. The spec expected about 0.5 KB, but counted only the verdict lines.

**Text.** Each cell shows the new text from the first changed word. "No." is the position of the text block on the page of `main`. P means planned in spec section 9 from the start; N and R are in the table above.

| No. | Place | Status | en | de | es | fr | pt-br |
|---|---|---|---|---|---|---|---|
| new 1 | Verdict line “Checked” | P | Checked: YAML syntax; trigger names; workf… | Geprüft: YAML-Syntax; Trigger-Namen; Schlü… | Comprobado: sintaxis YAML; nombres de los … | Vérifié : la syntaxe YAML ; les noms des d… | Verificado: sintaxe YAML; nomes dos trigge… |
| new 2 | Verdict line “Not checked” | P | Not checked: shell code in run steps; the … | Nicht geprüft: Shell-Code in run-Schritten… | No comprobado: el código de shell en los p… | Non vérifié : le code shell des étapes run… | Não verificado: o código de shell nos pass… |
| 196 | Intro below the result | R1 | …errors, wrong keys and names, and common security misconfi… | …YAML-Fehler, falsche Schlüssel und Namen sowie häufige Sic… | …YAML, las claves y los nombres erróneos, y las configuraci… | …YAML, les clés et les noms incorrects, ainsi que les mauva… | …YAML, as chaves e os nomes errados, e as configurações de … |
| 199 | Paragraph on actionlint | N3 | …checks more of the workflow syntax than this tool does. Bo… | …prüft mehr von der Workflow-Syntax als dieses Tool. Beide … | …comprueba una parte mayor de la sintaxis del workflow que … | …vérifie une plus grande partie de la syntaxe des workflows… | …verifica uma parte maior da sintaxe do workflow do que est… |
| 201 | Paragraph “This validator checks …” | P | …the YAML, the keys and names in it, and common security mi… | …das YAML, die Schlüssel und Namen darin und häufige Sicher… | …el YAML, las claves y los nombres que contiene y configura… | …le YAML, les clés et les noms qu’il contient et les mauvai… | …o YAML, as chaves e os nomes que ele contém e configuraçõe… |
| 214 | How it works, “Run the checks” | P | …rule walks the model — looking for unknown keys, misspelle… | …Regel durchläuft das Modell — auf der Suche nach unbekannt… | …recorre el modelo, buscando claves desconocidas, nombres d… | …parcourt le modèle — à la recherche de clés inconnues, de … | …percorre o modelo, procurando chaves desconhecidas, nomes … |
| 217 | How it works, “Rank by severity” | P | …error, warning, or info and listed in that order, so an er… | …Error, Warning oder Info eingestuft und in dieser Reihenfo… | …clasifican como Error, Warning o Info y se muestran en ese… | …classés Error, Warning ou Info et affichés dans cet ordre … | …Error, Warning ou Info e listados nessa ordem, então um Er… |
| 225 | Badge, pwn request | P | Severity: Error | Schweregrad: Error | Severidad: Error | Gravité : Error | Severidade: Error |
| 226 | Card text, pwn request | R2 | …even when the pull request comes from a fork. If it checks… | …selbst wenn der Pull Request aus einem Fork kommt. Wenn er… | …incluso cuando el pull request viene de un fork. Si hace c… | …même lorsque la pull request provient d’un fork. S’il extr… | …mesmo quando o pull request vem de um fork. Se ele fizer c… |
| 236 | Badge, script injection | P | Severity: Warning | Schweregrad: Warning | Severidad: Warning | Gravité : Warning | Severidade: Warning |
| 247 | Badge, unpinned actions | P | Severity: Warning | Schweregrad: Warning | Severidad: Warning | Gravité : Warning | Severidade: Warning |
| 258 | Badge, permissions | P | Severity: Warning | Schweregrad: Warning | Severidad: Warning | Gravité : Warning | Severidade: Warning |
| 268 | Permissions note after the “SAFE” sample | P | removed: “with more coming soon” | removed: “weiteres folgt in Kürze” | removed: “con más por venir pronto” | removed: “et d’autres arrivent bientôt” | removed: “com mais por vir em breve” |
| 270 | Note on scope | P | …looks for the misconfiguration patterns above, YAML errors… | …auszuführen. Er sucht also nach den oben genannten Fehlkon… | …busca los patrones de configuración incorrecta de arriba, … | …l’exécuter ; il recherche donc les motifs de mauvaise conf… | …procura os padrões de configuração incorreta acima, erros … |
| 275 | FAQ 1, What does it check? | P | YAML and structure, names, and security. It reports syntax… | YAML und Struktur, Namen und Sicherheit. Er meldet Syntaxf… | YAML y estructura, nombres y seguridad. Reporta errores de… | Le YAML et la structure, les noms et la sécurité. Il signa… | YAML e estrutura, nomes e segurança. Ele reporta erros de … |
| 277 | FAQ 2, Does it leave my browser? | N1 | Not unless you share it. Your YAML is parsed and analysed … | Nur wenn Sie ihn teilen. Ihr YAML wird in Ihrem Browser-Ta… | Solo si lo compartes. Tu YAML se analiza dentro de la pest… | Seulement si vous le partagez. Votre YAML est analysé à l’… | Só se você o compartilhar. O seu YAML é analisado dentro d… |
| 279 | FAQ 3, Different from actionlint? | P | …goes deeper into expressions and scripts: it checks types … | …geht bei Ausdrücken und Skripten tiefer: Es prüft Typen un… | …profundiza más en las expresiones y los scripts: comprueba… | …va plus loin dans les expressions et les scripts : il véri… | …vai mais fundo nas expressões e nos scripts: ele verifica … |
| 281 | FAQ 4, Why is `pull_request_target` dangerous? | N2 | …even when the pull request comes from a fork. If it also c… | …—, selbst wenn der Pull Request aus einem Fork kommt. Wenn… | …incluso cuando el pull request viene de un fork. Si además… | …même lorsque la pull request provient d’un fork. S’il extr… | …mesmo quando o pull request vem de um fork. Se ele também … |
| 289 | FAQ 8, Validate without pushing? | P | …all its checks in your browser, so you get instant feedbac… | …alle seine Prüfungen in Ihrem Browser aus, sodass Sie sofo… | …todas sus comprobaciones en tu navegador, así que obtienes… | …tous ses contrôles dans votre navigateur, vous obtenez don… | …todas as suas verificações no seu navegador, então você re… |
| 291 | FAQ 9, Common errors? (second sentence) | P, R3 | …Each of these makes GitHub refuse the whole file. The vali… | …Jeder dieser Fehler führt dazu, dass GitHub die ganze Date… | …Cualquiera de estos problemas hace que GitHub rechace todo… | …Chacune de ces erreurs suffit pour que GitHub refuse tout … | …Qualquer um desses problemas faz o GitHub recusar o arquiv… |
| 293 | FAQ 10, Free online linter? | P | Yes. Many static checkers — actionlint, zizmor, action-val… | Ja. Viele statische Checker — actionlint, zizmor, action-v… | Sí. Muchos verificadores estáticos —actionlint, zizmor, ac… | Oui. De nombreux vérificateurs statiques — actionlint, ziz… | Sim. Muitos verificadores estáticos — actionlint, zizmor, … |

**Samples and their labels.** They are in English on every page, and the changes are identical in all five.

| No. | Place | Change | Status |
|---|---|---|---|
| 241 | Script injection, “DANGEROUS” sample | `run: \|`, command on the next line | P |
| 245 | Script injection, “SAFE” sample | `run: \|`, command on the next line | P |
| 250 | Label of the “RISKY” unpinned sample | `step` → `steps` | N4 |
| 254 | Label of the “SAFE” unpinned sample | `step` → `steps` | N4 |
| 256 | “SAFE” unpinned sample | SHA of `another-org/setup` now has 40 characters | P |
| 263 | “RISKY” permissions sample | `on: push` added | N5 |
| 267 | “SAFE” permissions sample | `on: push` added | N5 |

The texts for the copy buttons (5 samples) and the `title` of the two labels changed in the same way.

## Is the saved build still a valid "before"?

**Yes.** I fetched the five live pages once each on 2026-12-26, about 18:38, with plain HTTP requests. All five answered 200 without a redirect and are identical, byte for byte, to the saved build of `main`. [M]

## After the commit

Dates on the site come from git, so these differences appear only in a build made after the founder commits. The brief and spec section 9 expect them:

- a new date on the five validator pages and in their sitemap entries;
- a new sitemap date for 12 more addresses: the five homepages, the five `/tools/` pages, `/tools/ci-cd/` and `/changelog/`;
- a changed text on `/changelog/`;
- a new build number in `sw.js`. All builds here carry 9925d96, which is why that file is identical now.

**Compare once more after the commit and before the release.** Until then, nobody has seen these changes in a build.

## Figures before the release

*Ready to be copied into `docs/release.md`, together with the next section.* From Search Console, through the weekly reports in `reports/seo/`. The latest report is 2026-12-19. All figures [M].

**Last four weekly reports.** Each cell: impressions · clicks · position.

| Report `reports/seo/<date>.md` | Window | `/` | `/fr/` | `/de/` | `/es/` | The five validator pages | Whole site | Lines of the four pages |
|---|---|---|---|---|---|---|---|---|
| 2026-11-28 | 2026-10-31 to 2026-11-28 | 12 · 0 · 33.7 | 7 · 0 · 3.1 | 6 · 1 · 3.5 | 5 · 0 · 3 | none | 13 · 1 · 31.2 | 82 to 85 |
| 2026-12-05 | 2026-11-07 to 2026-12-05 | 15 · 2 · 31.5 | 8 · 1 · 2.9 | 5 · 0 · 4 | 5 · 0 · 3 | none | 16 · 3 · 29.6 | 97 to 100 |
| 2026-12-13 | 2026-11-15 to 2026-12-13 | 12 · 2 · 36.7 | 5 · 1 · 3.4 | 2 · 0 · 4 | 2 · 0 · 3 | none | 13 · 3 · 33.9 | 82 to 85 |
| 2026-12-19 | 2026-11-21 to 2026-12-19 | 9 · 2 · 26.8 | 4 · 1 · 3.8 | 1 · 0 · 4 | 1 · 0 · 3 | none | 11 · 3 · 22.1 | 84 to 87 |
| **Sum of the four** | overlapping, see below | **48 · 6** · – | **24 · 3** · – | **14 · 1** · – | **13 · 0** · – | **none** | **53 · 10** · – | |

**Do not read the sums as visitors.** The windows overlap: 21 to 28 November is in all four, so one click can be counted four times. A position cannot be added up. The whole site has fewer impressions than its pages together, because a search that shows two of our pages counts once for the site. Its three figures stand in lines 10, 11 and 13 of each report.

**The five validator pages have no impressions, no clicks and no position, in any of the 22 weekly reports** (2026-07-24 to 2026-12-19). They stand in each report's list "Sitemap URLs with zero impressions", here with the line:

| Report | `/github-actions-validator/` | `/de/…` | `/es/…` | `/fr/…` | `/pt-br/…` |
|---|---|---|---|---|---|
| 2026-11-28 | 413 | 220 | 302 | 381 | 615 |
| 2026-12-05 | 428 | 235 | 317 | 396 | 630 |
| 2026-12-13 | 413 | 220 | 302 | 381 | 615 |
| 2026-12-19 | 416 | 223 | 305 | 384 | 618 |

**Normal ups and downs.** Five windows that do not overlap. Each cell: impressions · clicks.

| Report | Window | `/` | `/fr/` | `/de/` | `/es/` |
|---|---|---|---|---|---|
| 2026-08-01 | 2026-07-04 to 2026-08-01 | 12 · 2 | 1 · 0 | 3 · 0 | 2 · 0 |
| 2026-09-05 | 2026-08-08 to 2026-09-05 | 45 · 5 | 7 · 0 | 6 · 0 | 9 · 0 |
| 2026-10-10 | 2026-09-12 to 2026-10-10 | 24 · 7 | 3 · 0 | 3 · 0 | 3 · 0 |
| 2026-11-14 | 2026-10-17 to 2026-11-14 | 13 · 0 | 6 · 0 | 7 · 1 | 6 · 0 |
| 2026-12-19 | 2026-11-21 to 2026-12-19 | 9 · 2 | 4 · 1 | 1 · 0 | 1 · 0 |
| **Lowest and highest in all 22 reports** | impressions | 9 to 47 | 1 to 8 | 1 to 9 | 1 to 9 |

**State in Google's index**

| Address | State | Source |
|---|---|---|
| `/github-actions-validator/` | "URL is unknown to Google", never crawled | `reports/gsc/2026-12-24.md`, line 47 |
| The same, one week earlier | "Crawled - currently not indexed", last crawl 2026-06-22 | `reports/gsc/2026-12-17.md`, line 46 |
| `/` | "Submitted and indexed", last crawl 2026-12-14 | `reports/seo/2026-12-19.md`, line 33 |
| `/de/`, `/es/`, `/fr/` and the four translated validator pages | **Not in any report** | |

The reports in `reports/gsc/` hold no clicks, impressions or positions.

## Proposal: when to roll back

*A proposal [O]. The founder decides.*

**The index and the live page decide; clicks and impressions do not.** The numbers are too small, and they move without a release:

- [M] `/` had 0 clicks in the three reports 2026-11-14, 2026-11-21 and 2026-11-28, and 2 clicks in the next one. The last release was on 2026-10-23, so the clicks came back without a new one.
- [M] `/de/` and `/es/` fell from 5 impressions to 1 in two weeks (reports 2026-12-05 and 2026-12-19), also without a release.
- [E] `/de/`, `/es/` and `/fr/` have about 4 impressions in a window. Chance alone then gives an empty window about once in 55 to 67. At 1 impression, where `/de/` and `/es/` are now, it is more than one in three. This assumes that searches come independently of each other; they probably do not, so the true chance is higher.

| Sign | Pages | What to do [O] |
|---|---|---|
| The page does not answer 200, has a `noindex`, or names another address as canonical | Five validator pages | **Roll back** if it is not repaired the same day. Check right after the release; all five were correct before it [M] |
| Noted as indexed before the release, and not indexed in two checks one week apart | All nine | **Roll back.** For `/`, `/de/`, `/es/` and `/fr/`, look for another cause first: this change does not touch their HTML [M] |
| Search Console shows an error in the structured data that was not there before | Five validator pages | **Repair.** Roll back only if that is not possible |
| `/` without a click, or a language home without an impression, in two windows that do not overlap | `/`, `/de/`, `/es/`, `/fr/` | **Look into it,** no rollback |
| Still no impressions | Five validator pages | **Nothing.** That is the state of today |

**The limit of this.** [M] Google does not know the English validator page. If the founder finds the other four not indexed either, the second sign cannot fire for the validator, and only the live page and errors in Search Console are left.

**When to compare.** Take the first weekly report whose window starts after the day of the release. That is about four to five weeks after it. [E] Write its numbers beside the table above.

**What the founder writes down before the release** (Search Console, URL Inspection, one line for each address). Without it the second sign cannot be used. Do it before pressing "Request indexing", because that can change the state.

| Address | Date of the check | Indexed? (Google's words) | Last crawl | Canonical chosen by Google |
|---|---|---|---|---|
| `/` | | | | |
| `/de/` | | | | |
| `/es/` | | | | |
| `/fr/` | | | | |
| `/github-actions-validator/` | | | | |
| `/de/github-actions-validator/` | | | | |
| `/es/github-actions-validator/` | | | | |
| `/fr/github-actions-validator/` | | | | |
| `/pt-br/github-actions-validator/` | | | | |

Also: the errors that Search Console shows for structured data, or "none"; and the build that is live before the release (`BUILD_ID` in `/sw.js`; 0768423 on 2026-12-27 [M]). That build is where a rollback goes; only report files differ between it and `main` at 9925d96.

## How to repeat this

Save the script below as `cmp.py` outside the repository. It needs Python 3 and nothing else, takes one to two minutes, and only reads the two builds.

`python cmp.py <build of main> <new build> result.json`

It prints the pages lost and new, the number of pages that differ by field, and the other files that differ. `result.json` holds every difference with the old and the new text. Hashed names in `/_astro/` are ignored in pages. **To test it first,** compare a build with itself (0 differences), then with a copy in which you change a title, delete a page and remove a link (it must find all three).

<details>
<summary>cmp.py</summary>

```python
"""Independent second comparison of two built sites. Usage: cmp.py BASE CAND OUT.json  (stdlib only)"""
import sys,os,re,json,hashlib,difflib
from collections import Counter
from html.parser import HTMLParser
from concurrent.futures import ProcessPoolExecutor
HASH=re.compile(r'(/_astro/[^"\'\s?#()<>]+?)\.[A-Za-z0-9_-]{8}(?=\.[a-z0-9]+)')
HASH2=re.compile(r'(/_astro/(?:jq|worker))-[A-Za-z0-9_-]{8}(?=\.)')
norm=lambda s:HASH2.sub(r'\1-*',HASH.sub(r'\1.*',s))
BLOCK=set('address article aside blockquote body br button caption dd details dialog div dl dt fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr li main nav ol option p pre section select summary table tbody td textarea tfoot th thead tr ul label legend template noscript title'.split())
VOID=set('area base br col embed hr img input link meta source track wbr'.split())
ATTRS=('alt','aria-label','title','placeholder','value','data-copy','data-copy-label')
sq=lambda s:' '.join(s.split())
class P(HTMLParser):
    def __init__(s):
        super().__init__(convert_charrefs=True)
        s.d=dict(title=[],lang=None,desc=[],canonical=[],robots=[],hreflang=[],head=[],h=[],links=[],text=[],attrs=[],ld=[],ids=[]); s.st=[];s.buf=[];s.a=[];s.hh=None;s.skip=None;s.sb=[];s.inhead=False;s.title=False
    def flush(s):
        t=sq(''.join(s.buf)); s.buf=[]
        if t:
            z='body'
            for x in s.st:
                if x in('header','nav','main','footer','template','noscript'): z=x if z in('body','header') or x in('template','noscript') else z
            s.d['text'].append([z,t])
    def handle_starttag(s,t,at):
        a={k:(v or '') for k,v in at}
        if t=='html': s.d['lang']=a.get('lang')
        if t=='head': s.inhead=True
        if t in('script','style'):
            s.skip=(t,a.get('type','')); s.sb=[]; return
        if t=='meta':
            n=(a.get('name') or a.get('property') or a.get('http-equiv') or '').lower()
            if n=='description': s.d['desc'].append(a.get('content'))
            elif n=='robots' or n=='googlebot': s.d['robots'].append([n,a.get('content')])
            s.d['head'].append(norm(json.dumps(sorted(a.items()))))
        if t=='link':
            r=a.get('rel','').lower()
            if r=='canonical': s.d['canonical'].append(a.get('href'))
            if 'alternate' in r and 'hreflang' in a: s.d['hreflang'].append([a['hreflang'],a.get('href')])
            s.d['head'].append(norm(json.dumps(sorted(a.items()))))
        if t=='title' and s.inhead: s.title=True; s.buf=[]
        if t in BLOCK and not s.title: s.flush()
        if t in('h1','h2','h3'): s.hh=[t,[]]
        if t=='a' and 'href' in a: s.a.append([a['href'],a.get('rel',''),[],a.get('aria-label','')])
        if 'id' in a: s.d['ids'].append(a['id'])
        for k in ATTRS:
            if a.get(k) and t not in('meta','link'): s.d['attrs'].append(f'{t}@{k}={sq(a[k])}')
        if t not in VOID: s.st.append(t)
    def handle_startendtag(s,t,at):
        s.handle_starttag(t,at)
        if t not in VOID and s.st and s.st[-1]==t: s.st.pop()
    def handle_endtag(s,t):
        if s.skip:
            if s.skip[0]==t:
                if 'ld+json' in s.skip[1]: s.d['ld'].append(''.join(s.sb))
                s.skip=None
            return
        if t=='title' and s.title: s.d['title'].append(sq(''.join(s.buf))); s.buf=[]; s.title=False
        if t=='head': s.inhead=False
        if t in BLOCK: s.flush()
        if s.hh and s.hh[0]==t: s.d['h'].append([t,sq(''.join(s.hh[1]))]); s.hh=None
        if t=='a' and s.a:
            h,r,x,l=s.a.pop(); s.d['links'].append([h,r,sq(''.join(x)),l])
        if t in s.st:
            while s.st and s.st.pop()!=t: pass
    def handle_data(s,x):
        if s.skip: s.sb.append(x); return
        s.buf.append(x)
        if s.hh: s.hh[1].append(x)
        for l in s.a: l[2].append(x)
def page(p):
    raw=open(p,encoding='utf-8',newline='').read(); q=P(); q.feed(raw); q.close(); q.flush(); d=q.d
    ld={}
    for b in d['ld']:
        try:
            j=json.loads(b)
            for it in (j if isinstance(j,list) else j.get('@graph',[j])):
                k=str(it.get('@type')); ld.setdefault(k,[]).append(json.dumps(it,sort_keys=True,ensure_ascii=False))
        except Exception as e: ld.setdefault('UNPARSEABLE',[]).append(b)
    d['ld']=ld; d['norm']=hashlib.sha256(norm(raw).encode()).hexdigest(); d['bytes']=len(raw.encode()); return d
def internal(h): return h.startswith(('/','#','?','.')) and not h.startswith('//') or re.match(r'https?://(www\.)?opscanopy\.com',h) is not None
def tree(root):
    return sorted(os.path.relpath(os.path.join(r,f),root).replace('\\','/') for r,_,fs in os.walk(root) for f in fs)
def load(root):
    import pickle
    c=os.environ.get('CMP_CACHE'); 
    if c and os.path.exists(c) and '.seo-baseline' in root: return pickle.load(open(c,'rb'))
    fs=tree(root); h=[f for f in fs if f.endswith('.html')]
    with ProcessPoolExecutor(6) as ex: ps=list(ex.map(page,[os.path.join(root,f) for f in h],chunksize=12))
    if c and '.seo-baseline' in root: pickle.dump((fs,dict(zip(h,ps))),open(c,'wb'))
    return fs,dict(zip(h,ps))
def mdiff(a,b):
    a,b=Counter(map(json.dumps,a)),Counter(map(json.dumps,b)); return [json.loads(x) for x in (a-b).elements()],[json.loads(x) for x in (b-a).elements()]
def compare(A,B):
    fa,pa=load(A);fb,pb=load(B)
    o=dict(html=[len(pa),len(pb)],lost=sorted(set(pa)-set(pb)),new=sorted(set(pb)-set(pa)),pages={},files={})
    for f in sorted(set(pa)&set(pb)):
        x,y=pa[f],pb[f]; d={}
        for k in('title','lang','desc','canonical','robots','hreflang','h'):
            if x[k]!=y[k]: d[k]=[x[k],y[k]]
        li=[l for l in x['links'] if internal(l[0])],[l for l in y['links'] if internal(l[0])]
        le=[l for l in x['links'] if not internal(l[0])],[l for l in y['links'] if not internal(l[0])]
        for n,(u,v) in(('links_internal',li),('links_external',le),('head',(x['head'],y['head'])),('ids',(x['ids'],y['ids'])),('attrs',(x['attrs'],y['attrs']))):
            r=mdiff(u,v)
            if r[0] or r[1]: d[n]=r
        if x['text']!=y['text']:
            u=[json.dumps(t,ensure_ascii=False) for t in x['text']];v=[json.dumps(t,ensure_ascii=False) for t in y['text']]
            d['text']=[[op,i1,[json.loads(t) for t in u[i1:i2]],[json.loads(t) for t in v[j1:j2]]] for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,u,v,autojunk=False).get_opcodes() if op!='equal']
        l=[k for k in sorted(set(x['ld'])|set(y['ld'])) if x['ld'].get(k)!=y['ld'].get(k)]
        if l: d['ld']={k:[x['ld'].get(k),y['ld'].get(k)] for k in l}
        if x['norm']!=y['norm']: d['markup']=[x['bytes'],y['bytes']]
        if d: o['pages'][f]=d
    # other files
    def grp(root,fs):
        g={}
        for f in fs:
            if f.endswith('.html'): continue
            if f.startswith('pagefind/fragment/') or f.startswith('pagefind/index/') or re.match(r'pagefind/pagefind\..*pf_meta',f): k=re.sub(r'^(pagefind/(?:fragment/|index/|pagefind\.)[a-z-]*?)_[^.]+',r'\1_*',f); c='-'
            else:
                k=norm('/'+f)[1:]; c=open(os.path.join(root,f),'rb').read()
                if f.startswith('_astro/') and re.search(r'\.(js|css)$',f): c=re.sub(rb'([A-Za-z0-9_.-]+?)\.[A-Za-z0-9_-]{8}(?=\.(?:js|css|woff2?|wasm)\b)',rb'\1.*',c)
                c=hashlib.sha256(c).hexdigest()
            g.setdefault(k,[]).append(c)
        return {k:sorted(v) for k,v in g.items()}
    ga,gb=grp(A,fa),grp(B,fb)
    o['nfiles']=[len(fa),len(fb)]
    for k in sorted(set(ga)|set(gb)):
        if ga.get(k)!=gb.get(k):
            u,v=Counter(ga.get(k,[])),Counter(gb.get(k,[])); o['files'][k]=dict(count=[len(ga.get(k,[])),len(gb.get(k,[]))],only_base=sum((u-v).values()),only_cand=sum((v-u).values()))
    return o
if __name__=='__main__':
    o=compare(sys.argv[1],sys.argv[2]); json.dump(o,open(sys.argv[3],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
    print('html',o['html'],'files',o['nfiles'],'lost',o['lost'],'new',o['new']); print('pages differing',len(o['pages']),'by field',dict(Counter(k for d in o['pages'].values() for k in d))); print('other files differing',o['files'] if len(o['files'])<12 else len(o['files']))
```

</details>
