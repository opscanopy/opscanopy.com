# Search safety: GitHub Actions validator

By Marta Kowalczyk (Technical SEO), 2026-12-27. The final guard run is by Priya Nair (QA). Branch `fix/github-actions-validator`, uncommitted changes on 9925d96, compared with `main` at 9925d96.
**[M]** measured, **[E]** estimate. Plan: [brief.md](../plans/gha-validator-2026-12/brief.md), "Pages that must not get worse", and [spec.md](../plans/gha-validator-2026-12/spec.md), section 9.

## Result: PASS

**No address is lost, moved or added. The search guard exits with 0 on a cold build.** It found exactly the 15 planned changes of structured data and no unplanned one. [M] No redirect is needed, and nothing in `src/` needs a repair for search.

**The final build** has the repaired engine of decision 28 in the brief. Priya ran the official command on it on 2026-12-27, from 00:51:46 to 01:02:13, as a proven cold build. The guard's report is from this run:

```
Exit 0 — seo-surface: 0 must-explain, 15 allowed, 6 informational; 0 URL(s) re-dated; pages 708 → 708
Timing: candidate build 500.4 s
Timing: extract + diff 114.6 s (708 + 708 pages)
Timing: total 615.1 s
```

I did not build again. I checked that build myself: no site file under `src/`, `public/` or `scripts/` is newer than it, except one unit test and three generated files. Those three still hold exactly the dates and tag pages of this build. [M]

Report: [2026-12-24-gha-validator-2026-12.md](../../reports/seo-surface/2026-12-24-gha-validator-2026-12.md). The date in the report's name is the date of the last commit, not of the run.

Earlier runs, both replaced by this one:

- 2026-12-26, 18:33: exit 0, on the text before the repairs R1 to R3.
- 2026-12-26, 21:43: exit 0, on the final text, before the engine repair. The HTML of the final build is the same, except for the names of the validator's script and style file on the five pages. [M]

## Addresses before and after [M]

| | `main` | This branch |
|---|---|---|
| Built pages | 708 | 708 |
| Addresses in the sitemap | 613 | 613 |
| Of these with a date | 578 | 578 |
| Pages kept out of the index (`noindex`) | 95 | 95 |
| `noindex` pages in the sitemap | 0 | 0 |
| Indexable pages missing from the sitemap | 0 | 0 |
| Pages whose canonical is not their own address | 0 | 0 |
| Pages with language links | 474 | 474 |
| Of these: not naming themselves, not linked back, or without `x-default` | 0 | 0 |

`robots.txt`, `_redirects`, `_headers`, `sitemap-index.xml`, `sitemap-0.xml`, `llms.txt`, `rss.xml` and `sw.js` are the same, byte for byte. In `llms-full.txt` only seven FAQ answers differ; see "Informational".

## Every difference [M]

### Planned structured data: 15

All 15 are planned in the brief ("Planned differences") and in spec.md section 9. The allowlist `scripts/seo-allow/gha-validator-2026-12.json` was written from the plan before the first build. It has not changed since.

| Page | What | Before | After | Verdict |
|---|---|---|---|---|
| `/github-actions-validator/` | `SoftwareApplication` | 6 features | 9 features | Planned |
| `/de/github-actions-validator/` | `SoftwareApplication` | 6 features | 9 features | Planned |
| `/es/github-actions-validator/` | `SoftwareApplication` | 6 features | 9 features | Planned |
| `/fr/github-actions-validator/` | `SoftwareApplication` | 6 features | 9 features | Planned |
| `/pt-br/github-actions-validator/` | `SoftwareApplication` | 6 features | 9 features | Planned |
| `/github-actions-validator/` | `HowTo` | "Each security rule…"; "high, medium, or low" | "Each rule…" with keys, names and versions; "error, warning, or info" | Planned |
| `/de/github-actions-validator/` | `HowTo` | "Jede Sicherheitsregel…"; "hoch, mittel oder niedrig" | "Jede Regel…"; "Error, Warning oder Info" | Planned |
| `/es/github-actions-validator/` | `HowTo` | "Cada regla de seguridad…"; "altos, medios o bajos" | "Cada regla…"; "Error, Warning o Info" | Planned |
| `/fr/github-actions-validator/` | `HowTo` | "Chaque règle de sécurité…"; "élevée, moyenne ou faible" | "Chaque règle…"; "Error, Warning ou Info" | Planned |
| `/pt-br/github-actions-validator/` | `HowTo` | "Cada regra de segurança…"; "altos, médios ou baixos" | "Cada regra…"; "Error, Warning ou Info" | Planned |
| `/github-actions-validator/` | `FAQPage` | "Two things at once…" | "YAML and structure, names, and security…" | Planned |
| `/de/github-actions-validator/` | `FAQPage` | "Zwei Dinge gleichzeitig…" | "YAML und Struktur, Namen und Sicherheit…" | Planned |
| `/es/github-actions-validator/` | `FAQPage` | "Dos cosas a la vez…" | "YAML y estructura, nombres y seguridad…" | Planned |
| `/fr/github-actions-validator/` | `FAQPage` | "Deux choses à la fois…" | "Le YAML et la structure, les noms et la sécurité…" | Planned |
| `/pt-br/github-actions-validator/` | `FAQPage` | "Duas coisas ao mesmo tempo…" | "YAML e estrutura, nomes e segurança…" | Planned |

The changes inside each block are the same in all five languages:

- **`SoftwareApplication`:** three features added, none removed or reworded: wrong keys and runner names; missing versions and unknown names; unknown time zones.
- **`HowTo`:** the text of steps 3 and 4 of 5. Step names are unchanged.
- **`FAQPage`:** answers 1, 2, 3, 4, 8, 9 and 10 of 10. Every question and their order are unchanged.

### Informational: 6

| Page | What | Before | After | Planned where | Verdict |
|---|---|---|---|---|---|
| `/github-actions-validator/` | Words | 2,326 | 2,606 (+12.0%) | Brief, "more words" | Planned |
| `/de/github-actions-validator/` | Words | 2,310 | 2,593 (+12.3%) | Brief, "more words" | Planned |
| `/es/github-actions-validator/` | Words | 2,612 | 2,972 (+13.8%) | Brief, "more words" | Planned |
| `/fr/github-actions-validator/` | Words | 2,628 | 2,983 (+13.5%) | Brief, "more words" | Planned |
| `/pt-br/github-actions-validator/` | Words | 2,592 | 2,933 (+13.2%) | Brief, "more words" | Planned |
| `/llms-full.txt` | Text | 7 FAQ answers, old | The same 7 answers, new; no other line changed | Brief and spec.md section 9 | Planned |

The raw HTML of the five pages grows by 2.9 KB (en) to 3.8 KB (es). The spec's estimate of 0.5 KB covers only the two verdict lines.

### Outside the guard's comparison: 10

| Page | What | Before | After | Planned where | Verdict |
|---|---|---|---|---|---|
| `/github-actions-expression-tester/` and its four translations | File name of one script | `…1uImpu7I.js` | `…DMI3EZvC.js` | Spec.md section 8, "Notes for the engine": both tools share one lexer | No effect on search |
| `/github-actions-validator/` and its four translations | File names of the validator's script and style file | `…CP4xDMK_.css`, `…B-nE6C3_.js` | `…CBrPQ6uj.css`, `…BMYNV9Xh.js` | Spec.md section 8 (engine) and brief, decision 28 | No effect on search |

The expression tester's script name is the only change in the HTML of any page other than the five validator pages. The other 698 pages are the same byte for byte.

### What did not change on the five pages

Title, description, canonical, language links, robots rules, social tags, H1, H2, H3, all FAQ questions, and every link with its target and `rel`, internal and external.

### Visible text from the first plan

On all five pages, in the page's language. The FAQ answers and steps are in the table of structured data above.

| Text | Before | After | Planned where | Verdict |
|---|---|---|---|---|
| Two lines in the result panel | None | "Checked: …" and "Not checked: …" | Spec.md section 9, "the two verdict lines" | Planned |
| Paragraph "This validator checks…" | "both — the YAML and the security misconfigurations" | "the YAML, the keys and names in it, and common security misconfigurations" | Spec.md section 9, text table | Planned |
| Four severity badges | High, High, Medium, Medium | Error, Warning, Warning, Warning | Spec.md section 9, badge table | Planned |
| "With more coming soon" | Present | Removed | Spec.md section 9, text table | Planned |
| "Treat a clean result as strong pre-push confidence" | Present | A clean result means that none of these problems was found, not that the workflow is safe or will succeed | Spec.md section 9, text table | Planned |
| The two script-injection samples | `run: echo "Title: …"`, not valid YAML | The command in a `run: \|` block | Spec.md section 9, sample table | Planned |
| The "SAFE" sample for a pinned action | SHA with 39 characters | SHA with 40 characters | Spec.md section 9, sample table | Planned |

### Eight text changes added to the plan later

The check of the Content stage added these to the plan. Each is on all five pages, in the page's language. N1, N2 and R3 are inside `FAQPage`, so the count of 15 stays. The first report's open point, two FAQ answers missing from the plan, is closed by N1 and N2.

| No. | Text | Before | After | Planned where | Verdict |
|---|---|---|---|---|---|
| N1 | FAQ "Does my workflow ever leave my browser?" | "No" | "Not unless you share it" | Spec.md section 9, decision 25 | Planned |
| N2 | FAQ "Why is pull_request_target so dangerous?" | Did not mention GitHub's new protection | GitHub blocks the trigger by default in public repositories; newer `actions/checkout` versions refuse fork code | Spec.md section 9, decision 25 | Planned |
| N3 | Paragraph on actionlint in "The Gap" | Did not say what both tools check | Says what both tools check | Spec.md section 9, decision 25 | Planned |
| N4 | Labels of the two samples for unpinned actions | "step" | "steps" | Spec.md section 9, decision 25 | Planned |
| N5 | The two permissions samples | No `on:` | `on: push` added | Spec.md section 9, decision 25 | Planned |
| R1 | Intro below the result | "…the security misconfigurations ordinary linters skip" | "…its YAML errors, wrong keys and names, and common security misconfigurations" | Spec.md section 9, decision 25 | Planned, repaired |
| R2 | Card "pull_request_target + checkout" | Did not mention GitHub's new protection | GitHub now blocks this by default in public repositories, but the protection can be switched off | Spec.md section 9, decision 25 | Planned, repaired |
| R3 | FAQ "What common errors break a GitHub Actions workflow?" | In the first run: "Each of the first two makes GitHub refuse the whole file" | "Each of these makes GitHub refuse the whole file" | Spec.md section 9, decision 25 | Planned, repaired |

## Can the allowlist fail? Yes [M]

This proof is from the first run and was not repeated. It is still valid, because the allowlist and the 15 differences are the same. That build, compared with an empty rule list: exit code 1, with **15 unexplained differences**: 5 × `SoftwareApplication`, 5 × `HowTo`, 5 × `FAQPage`, all on the five pages. The final run had no unused rule.

## The 15 blocks, checked one by one [M]

Checked on the final build.

| Check, on all five pages | Result |
|---|---|
| The block parses as JSON | 15 of 15 |
| Same block types in the same order as before | Yes: Organization, WebSite, SoftwareApplication, FAQPage, BreadcrumbList, HowTo |
| Same fields with the same kinds of value as before | 15 of 15 |
| FAQ questions and answers stand on the page word for word | 50 of 50 |
| How-it-works steps stand on the page word for word | 25 of 25 |
| Features agree with the page | Yes, read by me. The list itself is not shown on the page, before or after. Each of the three new features is also in the visible answer to the first FAQ question, in all five languages |

## Dates in the sitemap after the commit [M, simulated]

No date moves today, because the dates come from git and nothing is committed. I repeated the simulation after the engine repair. I ran the repository's own date scripts as if the 299 changed files under `src/` were committed. **Exactly 17 addresses get the date of the commit, and none loses its date:**

- The five validator pages, now 2026-10-08.
- `/`, `/de/`, `/es/`, `/fr/`, `/pt-br/`, now 2026-10-23.
- `/tools/`, `/de/tools/`, `/es/tools/`, `/fr/tools/`, `/pt-br/tools/`, now 2026-10-08.
- `/tools/ci-cd/` and `/changelog/`, now 2026-10-08.

This is the list in the brief. The visible "Updated" date, the `dateModified` in the structured data, the text of `/changelog/` and the date in `/llms-full.txt` follow with the commit. [E: read in the code]

## What was not checked

- **The build after the commit.** It will have the new dates and another build number. This build carries 9925d96, the same as `main`, so that number cannot tell the two apart.
- **Google's own tests** (Rich Results Test, URL Inspection). They need the live page or an outside service. Whether `/de/`, `/es/` and `/fr/` are indexed is still the founder's check before the release.
- **Whether the new sentences are true**, for example what GitHub blocks by default. That belongs to the fact check.
- **The index of the site search** (`pagefind/`) against `main`. It is rebuilt from the page texts and is not read by search engines.
- **Speed and accessibility.** They are in [verify-accessibility-speed.md](verify-accessibility-speed.md).

## Commands

The official run, from the repository's root. It takes 3 to 10 minutes:

```bash
npm run seo:diff -- --allow scripts/seo-allow/gha-validator-2026-12.json
```

The proof that it can fail. Put `{ "batch": "gha-empty-proof", "expires": "2027-01-26", "rules": [] }` into `$TMP/empty.json` first:

```bash
npm run seo:diff -- --allow "$TMP/empty.json" --no-build --assume-cold --batch gha-empty-proof --report "$TMP/empty-report.md"
```

`--assume-cold` is only for this proof: without it the run would exit with 1 for another reason.

The structured data. Save as `ld.mjs` outside the repository, then `node ld.mjs <dist of main> <dist of this branch>`:

```js
import fs from 'node:fs';
const [, , before, after] = process.argv;
const text = (h) => h.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, '')
  .replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const blocks = (h) => [...h.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const fields = (o, p = '') => (Array.isArray(o) ? o.flatMap((x) => fields(x, `${p}[]`)) : o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => fields(v, `${p}.${k}`)) : [`${p}:${typeof o}`]);
const shape = (o) => [...new Set(fields(o))].sort().join();
for (const l of ['', 'de/', 'es/', 'fr/', 'pt-br/']) {
  const [a, b] = [before, after].map((d) => fs.readFileSync(`${d}/${l}github-actions-validator/index.html`, 'utf8'));
  const [x, y] = [blocks(a), blocks(b)];
  const page = text(b.slice(b.indexOf('<main'), b.indexOf('</main>')));
  const seen = (s) => page.includes(s.replace(/\s+/g, ' '));
  const faq = y.find((o) => o['@type'] === 'FAQPage').mainEntity;
  const steps = y.find((o) => o['@type'] === 'HowTo').step;
  console.log(`/${l}`, 'same fields', x.length === y.length && x.every((o, i) => shape(o) === shape(y[i])),
    '| changed', y.filter((o, i) => JSON.stringify(o) !== JSON.stringify(x[i])).map((o) => o['@type']).join(),
    '| FAQ visible', faq.filter((q) => seen(q.name) && seen(q.acceptedAnswer.text)).length, 'of', faq.length,
    '| steps visible', steps.filter((s) => seen(s.name) && seen(s.text)).length, 'of', steps.length);
}
```

The sitemap dates. Save as `dates.mjs` outside the repository, then run `node <path>/dates.mjs <empty folder>` from the repository's root. It runs copies of the two date scripts and writes only into that folder:

```js
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
const root = process.cwd().replace(/\\/g, '/'), out = process.argv[2].replace(/\\/g, '/'), day = '2026-12-27';
const url = (p) => pathToFileURL(`${root}/${p}`).href;
const copy = (name, file, edit = (s) => s) => {
  const s = fs.readFileSync(`${root}/scripts/${name}`, 'utf8')
    .replace(/const ROOT = .*/, `const ROOT = '${root}';`).replace(/const OUT_FILE = .*/, `const OUT_FILE = '${out}/${file}.json';`)
    .replace("'../src/data/tools.ts'", `'${url('src/data/tools.ts')}'`).replace("'./lastmod-core.mjs'", `'${url('scripts/lastmod-core.mjs')}'`)
    .replace('import(`../${path}`)', `import(\`${url('')}\${path}\`)`);
  fs.writeFileSync(`${out}/${file}.mjs`, edit(s));
  execFileSync('node', [`${out}/${file}.mjs`], { cwd: root });
  return JSON.parse(fs.readFileSync(`${out}/${file}.json`, 'utf8'));
};
const changed = execFileSync('git', ['status', '--porcelain', '-uall', '--', 'src/'], { encoding: 'utf8' }).split('\n').filter(Boolean).map((l) => l.slice(3));
const meta = "join(ROOT, 'src/data/tool-meta.generated.json')";
copy('gen-tool-meta.mjs', 'tools');
const before = copy('gen-lastmod.mjs', 'before', (s) => s.replace(meta, `'${out}/tools.json'`));
const tools = JSON.parse(fs.readFileSync(`${out}/tools.json`, 'utf8'));
fs.writeFileSync(`${out}/tools-after.json`, JSON.stringify({ ...tools, 'github-actions-validator': day }));
const after = copy('gen-lastmod.mjs', 'after', (s) => s.replace(meta, `'${out}/tools-after.json'`)
  .replace('// ── Tool pages', `for (const f of ${JSON.stringify(changed)}) gitDay.set(f, '${day}');\n// ── Tool pages`));
const moved = Object.keys(after).filter((k) => before[k] !== after[k]);
console.log(changed.length, 'changed files,', moved.length, 'new dates,', Object.keys(before).filter((k) => !(k in after)).length, 'lost');
for (const k of moved) console.log(k, before[k]?.slice(0, 10), '->', after[k].slice(0, 10));
```

The final build is in `%TEMP%\opscanopy-seo\candidate-gha-4\dist`, with its times in `READY.txt` beside it.
