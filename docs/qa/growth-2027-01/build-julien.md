# Build, wave 2: Julien Moreau

2027-01-01, branch `growth/2027-01`, nothing committed.

**In short**

- All five points are done in all four languages.
- `tool-faqs.frozen.test.ts`: 6 red before, all green now. `messages.test.ts`: green since Rohan Deshmukh's English keys are in. Together 65 of 65.
- Every changed page opened at 360 px in four languages: no text runs over.
- One old fault found in `ToolsCatalog.astro` (Mia Torres), see "Open".

## 1. Retired runner names (rank 12)

`src/lib/gha-validator/messages/<language>.ts`

**`runnerEnd.title`**

| Language | Text |
|---|---|
| en | Job “{job}” uses the runner “{label}”. GitHub’s end date for it is {date}. |
| de | Der Job „{job}“ verwendet den Runner „{label}“. GitHub nennt dafür {date} als Enddatum. |
| es | El job «{job}» usa el runner «{label}». La fecha de fin que indica GitHub es {date}. |
| fr | Le job « {job} » utilise le runner « {label} ». GitHub a fixé sa date de fin au {date}. |
| pt-br | O job “{job}” usa o runner “{label}”. A data de fim informada pelo GitHub é {date}. |

**`runnerEnd.detail`**

| Language | Text |
|---|---|
| en | From that day GitHub starts no job with this name, and planned test stops can fail jobs before it. A self-hosted runner with the same name keeps working. |
| de | Ab diesem Tag startet GitHub keinen Job mit diesem Runner-Namen mehr, und schon vorher können geplante Testabschaltungen Jobs fehlschlagen lassen. Ein selbst gehosteter Runner mit demselben Namen funktioniert weiter. |
| es | A partir de ese día, GitHub no inicia ningún job con este nombre de runner, e incluso antes los cortes de prueba programados pueden hacer fallar jobs. Un runner autoalojado con el mismo nombre sigue funcionando. |
| fr | À partir de ce jour, GitHub ne démarre plus aucun job avec ce nom de runner, et des coupures de test planifiées peuvent déjà faire échouer des jobs avant cette date. Un runner auto-hébergé du même nom continue de fonctionner. |
| pt-br | A partir desse dia, o GitHub não inicia nenhum job com esse nome de runner, e mesmo antes as interrupções de teste programadas podem fazer jobs falharem. Um runner auto-hospedado com o mesmo nome continua funcionando. |

**`runnerEnd.fix`**

| Language | Text |
|---|---|
| en | Use `{next}` and run the workflow once to see that it still passes. GitHub’s announcement: {page} |
| de | Verwenden Sie `{next}` und führen Sie den Workflow einmal aus, um zu sehen, ob er noch erfolgreich ist. Ankündigung von GitHub: {page} |
| es | Usa `{next}` y ejecuta el workflow una vez para ver que sigue terminando bien. Anuncio de GitHub: {page} |
| fr | Utilisez `{next}` et exécutez le workflow une fois pour vérifier qu’il réussit toujours. Annonce de GitHub : {page} |
| pt-br | Use `{next}` e execute o workflow uma vez para ver se ele continua terminando com sucesso. Anúncio do GitHub: {page} |

**`verdict.checked`**, the fourth item only

| Language | Item |
|---|---|
| en | misspelled or retired GitHub runner names in runs-on |
| de | falsch geschriebene oder abgekündigte Namen von GitHub-Runnern in runs-on |
| es | nombres de runners de GitHub mal escritos o descontinuados en runs-on |
| fr | les noms de runners GitHub mal écrits ou en fin de vie dans runs-on |
| pt-br | nomes de runners do GitHub escritos errado ou descontinuados em runs-on |

Size of each file, gzip, before and after (allowed: +250 bytes): de 2,003 → 2,189 · es 1,926 → 2,104 · fr 2,010 → 2,201 · pt-br 1,897 → 2,091.

## 2. Systemd FAQ: 439 becomes 440

`src/data/tool-faqs/<language>.ts`, "Why is an unrecognised directive only a note?". Only the number changed.

| Language | Now |
|---|---|
| en | 440 names |
| de | 440 Namen |
| es | 440 nombres |
| fr | 440 noms |
| pt-br | 440 nomes |

## 3. Site texts

**`search.wholeSite`**, `src/i18n/ui/<language>.ts`

| Language | Text |
|---|---|
| en | Search the whole site for “{query}” |
| de | Die ganze Website nach „{query}“ durchsuchen |
| es | Buscar «{query}» en todo el sitio |
| fr | Rechercher « {query} » sur tout le site |
| pt-br | Buscar “{query}” em todo o site |

**`crosslinks.report`, `.reportGithub`, `.reportEmail`**, same file

| Language | Text |
|---|---|
| en | Wrong result? Tell us {github} or {email}. · {github} = on GitHub · {email} = by email |
| de | Falsches Ergebnis? Schreiben Sie uns {github} oder {email}. · {github} = auf GitHub · {email} = per E-Mail |
| es | ¿Un resultado incorrecto? Avísanos {github} o {email}. · {github} = en GitHub · {email} = por correo |
| fr | Résultat incorrect ? Dites-le-nous {github} ou {email}. · {github} = sur GitHub · {email} = par e-mail |
| pt-br | Resultado errado? Avise-nos {github} ou {email}. · {github} = no GitHub · {email} = por e-mail |

**Security page, changed sentence**, `src/i18n/pages/<language>.ts`

| Language | Text |
|---|---|
| en | … many tool pages list what they deliberately do not look at. |
| de | … viele Tool-Seiten listen auf, was sie bewusst nicht ansehen. |
| es | … muchas páginas de herramientas listan lo que deliberadamente no miran. |
| fr | … de nombreuses pages d’outils listent ce qu’elles ne regardent délibérément pas. |
| pt-br | … muitas páginas de ferramentas listam o que deliberadamente não olham. |

**Security page, links**

| Language | Links |
|---|---|
| en | Privacy Policy → `/privacy/` · SECURITY.md on GitHub → `https://github.com/opscanopy/opscanopy.com/blob/main/SECURITY.md` · security.txt → `/.well-known/security.txt` |
| de | Datenschutzerklärung → `/de/privacy/` · SECURITY.md auf GitHub → `https://github.com/opscanopy/opscanopy.com/blob/main/SECURITY.md` · security.txt → `/.well-known/security.txt` |
| es | Política de privacidad → `/es/privacy/` · SECURITY.md en GitHub → `https://github.com/opscanopy/opscanopy.com/blob/main/SECURITY.md` · security.txt → `/.well-known/security.txt` |
| fr | Politique de confidentialité → `/fr/privacy/` · SECURITY.md sur GitHub → `https://github.com/opscanopy/opscanopy.com/blob/main/SECURITY.md` · security.txt → `/.well-known/security.txt` |
| pt-br | Política de Privacidade → `/pt-br/privacy/` · SECURITY.md no GitHub → `https://github.com/opscanopy/opscanopy.com/blob/main/SECURITY.md` · security.txt → `/.well-known/security.txt` |

**Terms page, link**

| Language | Link |
|---|---|
| en | Contact → `/contact/` |
| de | Kontakt → `/de/contact/` |
| es | Contacto → `/es/contact/` |
| fr | Contact → `/fr/contact/` |
| pt-br | Contato → `/pt-br/contact/` |

The "last updated" date of both pages did not change, as in English.

## 4. Systemd validator and label selector tester

`src/pages/{de,es,fr,pt-br}/systemd-unit-validator.astro` (two tables, the list "does not check") and `kubernetes-label-selector-tester.astro` (notes in the operator table): words between backticks now show as code. No word changed, as in English.

## 5. "Every week"

**Home page**, `src/pages/<language>/index.astro`, body of the mission band

| Language | Text |
|---|---|
| en | A guided path — one focused lesson a day, and ten story-driven missions along the way, each one a broken system you fix in an in-page terminal. All 90 days and 10 missions are live now — open from day one. |
| de | Ein geführter Weg — eine fokussierte Lektion pro Tag und unterwegs zehn story-getriebene Missionen: jede ein kaputtes System, das Sie in einem Terminal auf der Seite reparieren. Alle 90 Tage und 10 Missionen sind jetzt live — von Tag eins an offen. |
| es | Un camino guiado: una lección enfocada al día y diez misiones narrativas repartidas por el recorrido, cada una con un sistema roto que arreglas en una terminal dentro de la página. Los 90 días y las 10 misiones ya están disponibles — abiertos desde el primer día. |
| fr | Un parcours guidé — une leçon ciblée par jour et, en chemin, dix missions narratives : chacune est un système en panne que vous réparez dans un terminal intégré à la page. Les 90 jours et les 10 missions sont disponibles dès maintenant — ouverts dès le premier jour. |
| pt-br | Um caminho guiado — uma lição focada por dia e dez missões narrativas ao longo do percurso, cada uma com um sistema quebrado que você conserta em um terminal na própria página. Os 90 dias e as 10 missões já estão disponíveis — abertos desde o primeiro dia. |

**Post `learn-devops-in-90-days`**, second paragraph, the changed part

| Language | Text |
|---|---|
| en | a free, guided program that takes you from your first terminal command to job-ready in 90 days, one focused lesson a day, with ten story-driven incident missions to fix along the way. |
| de | ein kostenloses, geführtes Programm, das Sie in 90 Tagen von Ihrem ersten Terminal-Befehl bis zur Jobreife bringt: eine fokussierte Lektion pro Tag und unterwegs zehn story-getriebene Incident-Missionen, die Sie lösen. |
| es | un programa gratuito y guiado que te lleva de tu primer comando en la terminal a estar listo para trabajar en 90 días, con una lección enfocada al día y diez misiones de incidentes con narrativa que resolver a lo largo del camino. |
| fr | un programme gratuit et guidé qui vous mène de votre première commande dans le terminal à l'employabilité en 90 jours, une leçon ciblée par jour, avec dix missions d'incident scénarisées à résoudre en chemin. |
| pt-br | um programa gratuito e guiado que leva você do seu primeiro comando no terminal a pronto para o mercado em 90 dias, com uma lição focada por dia e dez missões de incidente guiadas por história para resolver ao longo do caminho. |

**The same post, description of the diagram**

| Language | Text |
|---|---|
| en | The 90-day path: five phases from Linux fundamentals to job-ready, with ten incident missions along the way |
| de | Der 90-Tage-Weg: fünf Phasen von den Linux-Grundlagen bis zur Jobreife, mit zehn Incident-Missionen auf dem Weg |
| es | La ruta de 90 días: cinco fases desde los fundamentos de Linux hasta estar listo para trabajar, con diez misiones de incidentes a lo largo del camino |
| fr | Le parcours de 90 jours : cinq phases, des fondamentaux Linux à l'employabilité, avec dix missions d'incident en chemin |
| pt-br | O caminho de 90 dias: cinco fases, dos fundamentos de Linux até pronto para o mercado, com dez missões de incidente ao longo do percurso |

All four posts now have `updatedDate: 2027-01-01`.

## How it was checked

| Check | Result |
|---|---|
| The two named tests | 65 of 65 pass. Before: 6 red in `tool-faqs.frozen.test.ts` |
| 24 pages (6 pages, 4 languages) at 360 px on the dev server | All 200, no text runs over, no script error. Analytics blocked |
| Validator with `runs-on: Ubuntu-22.04`, 4 languages, 360 px | One warning in the page's language, with date, new name and GitHub's page |
| "Whole site" link on `/tools/` and in Ctrl+K, 4 languages, with a word of 45 letters | The link wraps and stays inside. It leads to the search page of the same language |
| New link targets | All 200 |
| Raw backticks on the 8 pages of point 4 | None left in the text, width 360 |
| Titles, descriptions, canonical addresses, language links | Not touched |

Not run: full tests, type check, build. Firefox, Safari, real phones and a screen reader were not tried.

## Where I am not sure

1. **"retired" in the verdict.** The list also holds names that end only later. German "abgekündigt" and French "en fin de vie" cover both. Spanish and Portuguese "descontinuados" leans towards "already ended".
2. **The date stays 2027-04-17**, as the spec says. In French "au 2027-04-17" reads a little technical.
3. **Spanish "por correo"** is short for "por correo electrónico". Clear here, and it fits better on a phone.
4. **French no-break spaces.** My new French texts have one before `:` and `?` and inside « », as the glossary asks. Older texts in the `ui` and `pages` files and on the home page use plain spaces. I left those.
5. **Two sentences further down in the post** still link missions and weeks ("the week caps are not quizzes", "each rehearsing the exact diagnostic loop its week taught"). English still says so too, so the translations keep them. If Lena Park changes English, four translations follow.

## Open

- **Mia Torres, `src/components/ToolsCatalog.astro`:** the line above the new link (`#tool-empty-msg`, "Keine Tools entsprechen …") does not wrap a very long word. `/de/tools/` and the other three are then 403 px wide at 360. The live site does the same today. `[overflow-wrap:anywhere]`, as on the link below it, should repair it (not tried).
- **Daniel Okafor, `scripts/diagram-src/learn-devops-in-90-days-diagram.svg`:** at 22:26 the picture still said "an incident mission caps every week". Until it is replaced, it contradicts the corrected text in all five languages (spec 4.4).
- **Content stage:** the how-to sentences of the systemd validator and "Absolute path." for `ExecStart=` are unchanged in English, so also in the translations.
