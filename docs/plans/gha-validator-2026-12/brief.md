# Brief: make the GitHub Actions validator right

Branch `fix/github-actions-validator`, from `main` 9925d96. Nothing is committed; the founder reviews and commits.
[M] = measured, [E] = estimate, [O] = opinion.

## The change

The validator calls a workflow with seven mistakes clean, and calls a valid workflow with GitHub's newer step forms broken. After this change both answers are right, and the verdict says what was checked.

## The data behind it

The research is on the branch `research/2026-12` and is not copied here. Read it with `git show research/2026-12:docs/research/<file>`:

- `opportunities.md`, "### 2. Make the GitHub Actions validator right": problem, scope, demand and evidence.
- `competitors.md`, "GitHub Actions: tests 1 to 3": the inputs, and what actionlint and zizmor report.
- `site-audit.md`, B1, B2 and S10: the bugs and the time-zone finding.
- `traffic.md`: the page has no recorded Google clicks, and Google listed it as unknown on 2026-12-24. [M] The change is about being right; it is not expected to bring visitors by itself. [O]

## Done means

1. The seven-mistake file gives seven findings, one for each mistake.
2. The same file, with `github.evnt`, `steps.nope` and `matrix.os` in three separate `run` steps and no `nme`, gives six findings, three of them for the undefined names.
3. Steps under `parallel:`, and the `background`, `wait`, `wait-all` and `cancel` forms, give no false finding.
4. The security findings shown today stay exactly as they are.
5. The verdict says what was checked, and a schedule time zone that does not exist gets a warning.
6. Every case above is an automatic test; type check, unit tests and build pass.
7. The page's address, title and translated pages are unchanged; every new visitor-facing message exists in all five languages.

## Decisions

| Decision | By | Can be reversed? |
|---|---|---|
| Our own rules in the existing engine. No arbitre, no other large download | Founder's assistant, as a default | Yes, by the founder |
| New messages exist in all five languages; the existing English findings are not touched. CLAUDE.md says playground text is English everywhere, but the goal asks for five languages, so the goal wins for new messages only. Result: a translated page can show a new finding in its own language beside an old one in English | Daniel | Yes, by using the English text everywhere |
| A runner name is a warning, never an error, and only when it is close to a known GitHub name. Self-hosted and custom names are legal, and we cannot see them | Daniel | Yes |
| Steps inside `parallel:` get the same security checks as other steps. Today they do not: see below | Daniel | No: accepting `parallel` without this would hide real risks |

### Decided after the first spec round, 2026-12-26 (Daniel)

I checked points 1 to 3 on GitHub's own pages and ran the case files through today's engine. [M]

| # | Question | Decision | Why |
|---|---|---|---|
| 1 | Job-level `uses: $/...` gives `reusable-missing-ref` | **Repair.** Skip `$/` as `./` is skipped | GitHub recommends this form, and it must not carry a version. We call a valid file broken |
| 2 | `fail-fast` and `max-parallel` from an expression give a type error | **Repair.** Skip a value that is an expression | GitHub's page allows an expression |
| 3 | Event `image_version`; permission names `artifact-metadata`, `code-quality`, `copilot-requests`, `vulnerability-alerts` | **Repair.** Add the five words, change nothing else in those checks | All five are on GitHub's pages |
| 4 | Wrong line when a job's name also stands earlier in the file | **Not in this change.** Lines of today's findings stay; new findings take the right line from the parser | It would move the lines of security findings, and "Done means" 4 says they stay exactly as they are. The founder may lift that |
| 5 | Merge keys (`<<`) | **No finding.** The "Not checked" line of the verdict names them | No fitting name, and only the parser package shows that GitHub refuses them. Saying it is honest and costs nothing |
| 6 | `include:` or `exclude:` from an expression | **Repair**, as in spec.md section 2 | Valid, and the widened matrix check needs it |
| 7 | Wrong keys in nested maps (`on.push`, `strategy`, `container` and so on) | **Yes**, as in spec.md section 1 | GitHub refuses them too, and 190 real workflows gave no false alarm |
| 8 | Misspelt runner name inside a matrix | **Not in this change** | Outside the goal. The verdict says "in runs-on", so it promises nothing wrong |
| 9 | Step ids of another job; `x-` keys | A warning; an error | GitHub's page limits `steps` to the current job; its parser refuses `x-` keys |

After the check of the spec (Priya: FAIL, Marta: PASS), 2026-12-26. I reproduced faults 1, 3 and 4 with the new engine. [M]

| # | Question | Decision | Why |
|---|---|---|---|
| 10 | A job's whole `strategy:` is an expression | **Repair.** No `strategy-shape`; the note `matrix-dynamic-unchecked`, and no `matrix.*` findings in that job | Valid, and in use: docker-library/golang and python run green with it |
| 11 | An expression as an item of the `include:` or `exclude:` list | **Repair**, like `include:` from an expression | GitHub's parser accepts it |
| 12 | Any other place where we call an expression a wrong type | **Look at all of them once**, against GitHub's schema, instead of repairing one at a time | Three separate reports so far were the same fault |
| 13 | Permission `drives` | **Accept**, like the other four new names | In GitHub's schema, with a description |
| 14 | Event `pull_request_comment` | **Stays an error** | GitHub's page says to use `issue_comment` instead |
| 15 | `copilot-requests: read` | **Silent**; list it as a case where GitHub is stricter | A missed mistake costs less than a new rule here |
| 16 | What must never leave the browser | **Add to spec.md**, with tests: no request while typing, and no pasted text in any request at any time, analytics included | It was missing, and this stage had to deliver it |
| 17 | FAQ questions and page headings | **Questions and headings stay; only answers and body text change** | People search for the questions |
| 18 | Verdict and detail wording | Items in the two verdict lines are separated by semicolons; no backticks in new titles and details | Both read badly on the page (Lena) |

After the repair of the spec, 2026-12-26. I ran the inputs through the new engine and read privacy.md. [M]

| # | Question | Decision | Why |
|---|---|---|---|
| 19 | `run: true`, `run: false` or a number without quotes gives `step-missing-action` | **Repair.** A yes/no value or a number counts as a command. An empty `run:`, `run: ""`, a list or a map keeps the error | GitHub accepts it, and Homebrew runs green with it |
| 20 | A name in quotes inside `if:`, such as `'secrets.bot'` or `'needs.review'` | **Later** | In none of 4,016 real files, and it touches findings of today |
| 21 | A matrix key that is an expression | **Later** | In no real file seen |
| 22 | "Zero requests while typing" in the Verify stage | Means: the validator sends nothing, and no request of any kind holds pasted text. The site's own usage reports go out while typing, today and after; they hold no input and are not changed here | Measured in privacy.md. Changing them concerns every page |
| 23 | A workflow opened from a shared link stays in the offline cache after "Delete remembered inputs" | **Not in this change;** reported to the founder | Older than this change, the whole site, and the text stays on the visitor's computer |
| 24 | Two messages and the "Not checked" line, after the check of the Build stage | **Corrected in all five languages.** `matrixNone.detail` and `property.detail` no longer say that the run always goes on: an empty value in `runs-on` stops the job. "Not checked" also names expression syntax and function names, whether a key or context is allowed in its place, and step ids in `wait` and `cancel`. No new checks | Those mistakes gave "No issues found" and nothing told the visitor that we do not look for them. The older finding for jobs that do have a matrix keeps its text, because today's findings stay as they are |
| 25 | Text changes on the validator pages that spec.md section 9 did not list, and three faults found in the check of the Content stage | **Accept five, repair three, in all five languages.** The list is in spec.md section 9, "Added after the check of the Content stage" | The five correct things that were untrue or could not be pasted. The three repairs remove claims that contradict the FAQ on the same page |
| 26 | The linked article `github-actions-security-misconfigurations` has wrong facts and samples that are not valid YAML | **Not in this change;** reported to the founder as a small follow-up | Older than this change, and articles are outside the goal |
| 27 | Two card headings are English on the es, fr and pt-br pages; "Not checked" says "shell code" although `curl … \| bash` is reported | **Stay as they are** | Headings must not change in this goal. The line promises less than the tool does, so nobody is misled into trusting it too much |
| 28 | Hostile files that freeze the page (F1 to F5 in docs/qa/verify-privacy-security.md) | **Repair F1 to F4,** which this change brought in, **and F5,** which `main` has too. A map shared by YAML aliases is checked once. At most 200 findings of the new checks are drawn; the summary still counts all, and one line in the page's language says how many are not shown. Findings of today are always drawn | A shared link of 8 KB is enough to freeze a reader's tab. While F5 stays, the same link works with another file, so repairing only F1 to F4 would help nobody. No finding of today may change its text, severity, line or order |
| 29 | Two kinds of hostile file that still freeze the page, as on `main` (F5 rest and F8, described in the private security report) | **Not in this change unless the founder says yes, and then both together.** The repair would change how findings of today are shown | "Done means" 4 says that the security findings stay exactly as they are, and only the founder can lift that. The same files freeze `main`, so this change makes nothing worse. Repairing one without the other would not close the door |
| 30 | Low points from the last check: F2 (rest) and F9 to F11 (Zara), a group heading without rows when there are more than 200 new errors (N1, Devika) | **Not in this change;** listed in spec.md section 11 | They need a hostile or extremely faulty file. No normal workflow gets there, and the playground script has 45 bytes left |
| 31 | The founder's answers, 2026-12-27 | **This version of the validator is approved.** Decision 29: no repair now; it is written down as a small follow-up with the files that show it, and nothing changes for it in this goal. The 9 security advisories are cleared **before** this release by a separate package update on its own branch from `main`, with a temporary exception for the two in `domutils` | The founder reviews and commits each change on its own |

"Today's security findings stay exactly as they are" is read like this: no true finding changes its text, severity, line or order. Points 1 and 3 remove only errors that were false. Everything here can be reversed by the founder.

### Names for the new findings

Fixed here so that everybody writes the same ones. Spec may add a reason, not a second name.

| Id | Severity | Fires on |
|---|---|---|
| `unknown-key` | error | A workflow, job or step key GitHub does not have (`working-dir`, `nme`) |
| `runner-label-unknown` | warning | A runner name that is a near miss of a known one (`ubuntu-latst`) |
| `action-ref-missing` | error | `uses: owner/repo` without `@version` |
| `expression-context-unknown` | error | A first name that is no context (`githb.ref`) |
| `context-property-unknown` | warning | A property the `github`, `runner`, `job` or `strategy` context does not have (`github.evnt`) |
| `step-ref-unknown` | warning | `steps.<id>` with no such step id in the job (`steps.nope`) |
| `matrix-var-undeclared` (exists) | warning | Exists today, but only runs when the job has a matrix. Also fire when the job has none (`matrix.os`). Its present wording for jobs with a matrix stays |
| `schedule-timezone-unknown` | warning | A schedule `timezone` that does not exist |

## Pages it touches

`/github-actions-validator/` and its `/de/`, `/es/`, `/fr/` and `/pt-br/` copies. `baseline.json` holds the address, title, description, canonical, headings and language links of each. No address moves, so there are no redirects.

## Pages that must not get worse

- The five pages above: same address, title, description, canonical, H1, headings, FAQ questions, language links, internal links and robots rules. **Planned differences:** more words, and 15 changes of structured data (`SoftwareApplication`, `HowTo` and `FAQPage` on each of the five pages), because the text they are made from is corrected. spec.md section 9 lists them; anything else is a fault.
- The pages that earn the traffic today, by `traffic.md` section 8 on the research branch: `/`, `/fr/`, `/de/` and `/es/`. This change does not touch their text, titles, addresses or language links. **Before the release the founder checks `/de/`, `/es/` and `/fr/` with URL Inspection in Search Console and writes down whether each is indexed;** without that note the rollback limit for them cannot be used.
- Every other page: no difference, except these expected ones. By the rules in `scripts/lastmod-core.mjs`, 12 more addresses get a new date in the sitemap once this is committed: the five homepages, the five `/tools/` pages, `/tools/ci-cd/` and `/changelog/`. The text of `/changelog/` and `/llms-full.txt` changes with the dates and the FAQ. [E, read in the code, not simulated] The service worker changes with every build.
- The other validators only copied code from this engine; none imports it, so none changes. [M]

## Out of scope

`action.yml` files, running a workflow, checking shell code, every other tool, new articles, promotion. The wrong time-zone sentences on the cron pages and in the blog post are rank 2's neighbour in the research, not part of this change.

## Baseline, 2026-12-26

| What | Result on untouched `main` [M] |
|---|---|
| Live site | Build 0768423. Only report files differ from `main`, so the live pages are a valid baseline. All five return 200 |
| Raw HTML, bytes | en 190,397 · de 194,484 · es 193,901 · fr 195,154 · pt-br 193,931 |
| `npm run check` | 0 errors, 0 warnings |
| Unit tests | 10,559 tests: 10,557 pass, 1 is always skipped, 1 fails. Fail: the sitemap filter in `src/data/variants/variants.test.ts`, and the file `src/lib/cheatsheets.test.ts` cannot load ("docker.md: no frontmatter"). Both were known. The third known failure, a cron test that times out, passed this time |
| Validator tests | 85 pass: 73 for the engine, 12 for the render code |
| Build | Passes, cold, 223 s. 708 pages scanned |
| Page weight, gzip bytes | HTML: en 33,735 · de 35,857 · es 35,168 · fr 35,692 · pt-br 35,117. Validator engine chunk: 10,208 (28,120 raw). Playground script: 4,187 (10,552 raw). All JS and CSS the English page names: 126,560 (13 files) |

`baseline-findings.json` holds 12 inputs with the complete result of today's engine:

| Input | Today |
|---|---|
| Example 1, vulnerable workflow | 1 error, 3 warnings, 2 infos |
| Example 2, secure workflow | none |
| Example 3, subtle warnings | 3 warnings |
| Seven mistakes; six mistakes | none (wrong) |
| `parallel`; `wait`; `wait-all`; `cancel` | one false `step-missing-action` each |
| Time zone `Amercia/New_York` | none (wrong) |
| Security sample, ordinary steps | 1 error, 3 warnings, 1 info |
| The same steps under `parallel` | Unsafe checkout and both unpinned actions **missed**, plus one false error |

The whole-site record is `baseline-site.tsv`: path, language, title, description, canonical, robots, language links and sitemap date of all 708 built pages of `main` 9925d96. The search guard keeps its own fuller copy outside the repository; `npm run seo:baseline -- main` makes it again in about 4 minutes, and `npm run seo:diff` compares against it.
