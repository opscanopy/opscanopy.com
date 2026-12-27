# Spec: make the GitHub Actions validator right

By Rohan Deshmukh (Tech Lead), 2026-12-26, for [brief.md](brief.md). Branch `fix/github-actions-validator`.
**[M]** measured, **[E]** estimate, **[O]** opinion or decision. Rules without a mark are decisions. Daniel's 30 decisions of 2026-12-26 and 27 are worked in. Decision 29 was answered on 2026-12-27: no repair now (decision 31; section 11, point 19). Nothing waits for an answer.

- **Facts about GitHub and the reference cases** belong to [cases-names.md](cases-names.md) (Tunde: keys, names, time zones) and [cases-steps.md](cases-steps.md) (Oleksandr: step forms, runners, `uses:`, matrix, security). This file decides behaviour and design. If they and this file ever disagree about a result, this file wins.
- **Prototype.** I first built all the rules below in a scratch folder outside the repository. The table holds the results of the finished engine in `src/`, compared with the engine at 9925d96 ("today"). Other [M] results come from the prototype.

| Check of the engine | Result [M] |
|---|---|
| Seven-mistake and six-mistake file | 7 findings and 6 findings, one for each mistake |
| The 12 inputs of `baseline-findings.json` | Every finding of today is unchanged, except the 5 false `step-missing-action` errors, which are gone |
| Unsafe steps flat, then under `parallel:` | The same 5 security findings; only the lines differ |
| The 73 existing engine tests | All pass, with the new second argument supplied by a wrapper |
| 190 simple workflows: GitHub's [starter workflows](https://github.com/actions/starter-workflows) and ours | 188 unchanged. The other two get one new warning each, and it is right: `google-cloudrun-docker.yml` and `google-cloudrun-source.yml` read `steps.deploy`, and no step has that id |
| `docker-library/golang` and `python`, `.github/workflows/ci.yml` | One finding of today gone in each, the false `strategy-shape` error. In its place the note `matrix-dynamic-unchecked`, lines 43 and 56. All other findings unchanged |
| The 108 real workflows of [cases-steps.md, section 6](cases-steps.md#6-real-workflows): 44 of all kinds, 64 with an expression in an unusual place | All equal to `real-workflows.json`. 257 false findings of today are gone. 70 new findings, none of them a false alarm: 65 times the note `matrix-dynamic-unchecked`, two unpinned actions under `parallel:`, `matrix.goos` and `matrix.goarch` in Terraform, and `github.pull_request` in Tailscale's `test.yml`, line 30 |
| The 261 case files (129 for names, 132 for steps) | All equal to the two `expected.json` files |
| Old engine against new, on all of these files (section 4) | Every removed or added finding has a named reason |
| A file of 206 KB: 300 jobs with a matrix, 2,400 steps | 2.2 to 2.4 s, against 2.2 to 2.5 s today, on a busy computer |
| Weight in `dist/`, gzip (each file by itself, `zlib.gzipSync(file, { level: 9 })` in Node, so without the file name that `gzip -9 <file>` also stores) | Engine 15,988 bytes with the lexer (15,393 + 595; today 10,208); messages from 1,632 (en) to 1,914 (fr); playground script 4,655 |

## 1. The new findings

### Rules for all of them

- **Where they run.** One new pass, `runNameChecks`, after the structural and the security pass, inside its own `try`. If it throws, add today's `internal-analysis-incomplete` finding; the findings of the first two passes stay.
- **Order.** New findings are added last. `finalize` sorts by severity, then line, and keeps insertion order for ties, so the order among today's findings cannot change. [M]
- **Repeats.** The same name in the same job (or in the workflow part outside jobs) is **one finding**, at its first line. If it also stands on other lines, also in the same `run` block, `repeat.lines` is added to the detail after a space, with at most five lines and then `…`. Reason: ten uses of `matrix.os` in a job without a matrix are one mistake. [O] Two different names on one line are two findings. A wrong key, a missing version and a wrong time zone are one finding for each place, because each place needs its own fix.
- **Each map once (decision 28).** YAML aliases can put one map or list into hundreds of jobs. Such a map gives its findings **once**, at its own line and with the first job or step that uses it in the title. This holds for a whole job, a list of steps, one step, a `parallel:` group, a list of runner names, a schedule entry and every nested map (`container`, `services`, `environment`, `strategy`, `defaults`, `concurrency` and the rest). Two things keep true mistakes visible:
  - A map is checked again where **other keys** are allowed. `push: &m {tags: [v1]}` with `pull_request: *m` gives one finding, because `tags` is wrong only under `pull_request`. A key that is wrong in both places is one finding.
  - A name that is right in one job and wrong in another is reported in the job where it is wrong: a shared step with `matrix.os`, used in a job with a matrix and in one without.
  - **Findings of today keep their old way:** one for each job, because decision 28 does not allow them to change.
- **One mistake, one finding.** When a wrong key is close to a key whose absence we also report, only `unknown-key` is shown. This applies to `missing-on`, `missing-jobs`, `job-missing-runs-on`, `job-missing-steps` and `step-missing-action` (keys `uses`, `run`, `wait`, `wait-all`, `cancel`, `parallel`). Example: `rnu: npm test` gives `unknown-key`, not also "has neither `uses` nor `run`". **Never** suppress a security finding: `permission:` gives `unknown-key` and `permissions-missing`.
- **Line.** The line of the key, the name or the value itself, also inside a `run: |` block and in flow style (`{nme: x}`). If it cannot be found: the step's line, then the job's.
- **Visitor text in messages.** Whitespace collapsed to one space, cut to 59 characters plus `…` when longer than 60. Escaping happens in `render.ts`, never in the engine.
- **Text.** Exact English in section 7. "Fix" below names the message key used.

### Each finding

| Id, severity | Fires when | Silent when | Line | Messages |
|---|---|---|---|---|
| `unknown-key`, error | A mapping has a key that is not in GitHub's list for that place. Places: workflow, job, step, and the nested maps in the table below. Comparison is exact: `Name` is wrong. A job with `uses:` is checked against the shorter list for reusable-workflow jobs | The key contains `${{`. The author chooses the names there (`env`, `with`, `secrets`, `outputs`, input, service, matrix and job names). `permissions` (has its own rule). A key that `reusable-forbidden-keys` already reports. A step key that is real but does not fit the step form (`shell` beside `uses`) | The key | `unknownKey.workflow` / `.job` / `.step` / `.nested`; fix `.fixNear` when there is one nearest key, else `.fixList`. `{keys}` is the list used for the check, so for a reusable-workflow job the shorter one |
| `runner-label-unknown`, warning | A label in `runs-on` is a **near miss** (below) of a GitHub-hosted name. Labels come from a string, a list or `labels:` | See "Near miss". Expressions and matrix values (section 11) | The label | `runner.*` |
| `action-ref-missing`, error | A step's `uses:` has no `@`, or nothing after it | It starts with `./`, `../`, `$/` or `docker://`, contains `${{`, or has no `/` at all (`checkout`: the owner is missing, so "add a version" would be wrong advice). Job-level `uses:` (`reusable-missing-ref` covers it) | `uses:` | `actionRef.*`; fix `.fixLocal` when the value starts with `.github/` |
| `expression-context-unknown`, error | The first name in an expression is no context | It is a function (followed by `(`), or `true`, `false`, `null`, `NaN`, `Infinity` in any case. A real context in a place where it is not available | The name | `context.*` |
| `context-property-unknown`, warning | The first property of `github`, `runner`, `job` or `strategy` is not in its list. `github.evnt` and `github['evnt']` are equal | Any other context. Anything below the first property, so all of `github.event.…`. `github.*`, and an index that is not a plain string | The name | `property.*` |
| `step-ref-unknown`, warning | `steps.<id>` or `steps['<id>']`, and no step of this job has that id. Steps under `parallel:` count | The id exists, also later in the job. `steps.*`. Ids that start with `__` (GitHub gives such ids itself [E]). Jobs without a `steps:` list. Outside a job | The name | `stepRef.*` |
| `matrix-var-undeclared`, warning | See section 2 | | | |
| `schedule-timezone-unknown`, warning | See section 6 | | | |

Contexts, properties and step ids are compared in lower case.

**Which text is an expression.** The inside of every `${{ … }}` in a string value, and the whole value of an `if:` that has no `${{`. An `if` below `with`, `env`, `outputs`, `secrets`, `matrix` or `services` is a name the author chose, not a condition. The end is the first `}}` that is not inside a `'…'` string. Reading `JSON.stringify` or raw lines is not allowed. Places: `run-name`, `env`, `concurrency`, `defaults`, `on.workflow_call.outputs.*.value`, `on.workflow_call.inputs.*.default`, and everything inside each job. Keys and YAML comments are never read. A shell comment inside `run` is read, because GitHub evaluates it.

**Nested maps checked for keys.** Lists in [cases-names.md, section 1](cases-names.md#1-allowed-keys).

- Workflow: `on.push`, `on.pull_request`, `on.pull_request_target`, `on.merge_group`, `on.workflow_run`, each `on.schedule` entry, `on.workflow_call` and `on.workflow_dispatch` with their inputs, outputs and secrets, `defaults`, `defaults.run`, `concurrency`.
- Job: `defaults`, `defaults.run`, `concurrency`, `environment`, `runs-on`, `snapshot`, `strategy`, `container` and `services.*` with `credentials`.

The brief names workflow, job and step keys. I add the nested maps because GitHub rejects a file for those as well, the id and the code are the same, and 190 real workflows gave no false alarm [M]. Other events get no key check.

### Near miss, for a runner name

Compare in lower case. **Silent**, in this order:

1. The job's labels include `self-hosted`, or `runs-on` has a `group:`.
2. The label contains `${{`, is longer than 40 characters, or is `linux`, `windows`, `macos`, `x64`, `arm` or `arm64`.
3. It is a known hosted name.
4. It contains a whole known name between separators (`-`, `_`, `.`, start, end): `ubuntu-latest-m`, `my-ubuntu-latest`. Somebody built that name on purpose.

**Near miss** if a known name has the **same digits in the same order**, and either the whole label is one edit away, or both have the same number of `-` parts and each part is at most one edit away. An edit is one letter added, removed or changed, or two neighbours swapped. The closest name wins; on a tie, the first in the list.

| Fires [M] | Silent [M] |
|---|---|
| `ubuntu-latst`, `ubunut-latest`, `ubuntu_latest`, `ubuntulatest`, `ubunt-latst`, `ubuntu-2404`, `windows-lates`, `macos-lastest` | `ubuntu-test`, `ubuntu-large`, `ubuntu`, `linux-latest`, `mac-latest`, `ubuntu-20.04`, `macos-13`, `ubuntu-latest-8-cores`, `ubuntu-24.04-gpu`, `gpu`, `build-01`, `blacksmith-4vcpu-ubuntu-2404`, `depot-ubuntu-24.04` |

The digit rule keeps `ubuntu-20.04` silent: it is a retired name, not a typing mistake (section 11).

### Nearest name, for the fix text of every other finding

Compare in lower case. Leave out keys the same map already has. If exactly one known name starts with the wrong one (4 letters or more), or the wrong one starts with it, take that: `working-dir` → `working-directory`. Otherwise take the known name with the fewest edits, at most 1 for names of up to 4 letters and at most 2 for longer ones. On a tie, for names over 60 characters, and when there are more than 200 names to compare with (only step ids can be so many), there is no suggestion.

### Who keeps the lists

All lists live in one file, `src/lib/gha-validator/github-names.ts`. Above each list: the source link and the date it was read. **Owner: the Tech Lead.** When: with every change to this tool, and when GitHub's changelog announces new workflow syntax or runner images. How: compare with the docs pages and [GitHub's schema](https://github.com/actions/languageservices/blob/main/workflow-parser/src/workflow-v1.0.json) and take **the union**. Neither is complete: the docs have `cache-mode` and the schema does not; the schema has `cancel-timeout-minutes` and the docs do not. [M] The key lists come first, because an outdated one turns a valid file into an error. No test may fail because of a date.

- `github` properties: Tunde's list, plus `output`, `state`, `step_summary`, `repository_visibility` and `artifact_cache_size_limit`, which [actionlint](https://github.com/rhysd/actionlint/blob/main/expr_sema.go) knows. A missed typo costs less than a false alarm. [O]
- Hosted runners, from [GitHub's table](https://docs.github.com/en/actions/reference/runners/github-hosted-runners) and the [runner-images list](https://github.com/actions/runner-images), read 2026-12-26: `ubuntu-latest`, `ubuntu-26.04`, `ubuntu-26.04-arm`, `ubuntu-24.04`, `ubuntu-24.04-arm`, `ubuntu-22.04`, `ubuntu-22.04-arm`, `ubuntu-slim`, `windows-latest`, `windows-2025`, `windows-2025-vs2026`, `windows-2022`, `windows-11-arm`, `windows-11-vs2026-arm`, `macos-latest`, `macos-latest-large`, `macos-latest-xlarge`, `macos-26`, `macos-26-intel`, `macos-26-large`, `macos-26-xlarge`, `macos-15`, `macos-15-intel`, `macos-15-large`, `macos-15-xlarge`, `xcode-27`, `xcode-27-xlarge`.

## 2. `matrix-var-undeclared`, and repairs of today's false errors

- **Job with a matrix:** id, severity, title, detail, line and fix stay as they are.
- **Job without one** (`strategy` missing or empty, or a `strategy` map without `matrix`): fires for `matrix.<name>`, once for each name, at the line of the name, with the `matrixNone.*` messages. Also in reusable-workflow jobs. Silent for `matrix.*` and `toJSON(matrix)`, and when `strategy` is not a map: an expression gets the note below, plain text gets `strategy-shape`.
- **Reading the whole job text does matter**, so it changes for both. Today `engine.ts:588` searches `JSON.stringify(job)`. In a job with a matrix, today's engine gives false warnings for `cat matrix.json` and for `${{ needs.matrix.outputs.v }}`, a common way to pass a matrix on. [M] Without this fix, every job that mentions `matrix.json` would now get one. Read expressions only.
- **Upper and lower case:** `matrix.OS` for a declared `os` is right for GitHub and gives a false warning today. [M] Compare in lower case.

### A matrix that comes from an expression

GitHub accepts all of these, and today they give false errors. [M] We cannot know the names, so we say so once and stay silent about `matrix.*` in that job. "An expression" means that the whole value is one:

```ts
/** The whole value is one GitHub expression. */
function isExpression(v: unknown): boolean {
  return typeof v === 'string' && /^\$\{\{[\s\S]*\}\}$/.test(v.trim());
}
```

| Value | Gone | Added: `matrix-dynamic-unchecked`, today's English text | Still runs |
|---|---|---|---|
| `strategy: ${{ … }}` | `strategy-shape` | Line of the job's own `strategy:` | Nothing else in `strategy`; there is nothing to read |
| `include: ${{ … }}`, or a list with at least one item that is an expression | `matrix-include-exclude-shape`, `matrix-empty`, `matrix-var-undeclared` | Line of the job's own `include:`, one for each job | `fail-fast`, `max-parallel`, `exclude` |
| `exclude: ${{ … }}`, or a list with such items | `matrix-include-exclude-shape` | None: `exclude` adds no names | Everything |

The note is new in these two places, so its line comes from the parser positions of section 8 and is right even when the job's name also stands earlier in the file (case E36). The note for `matrix: ${{ … }}` exists today and keeps today's line.

These stay errors as today: `strategy: foo`, `strategy: x ${{ … }}`, and an `include:` or `exclude:` list with an item that is neither a map nor an expression. If such a list also has an expression in it, the job gets the error and the note.

### Every place where we report a wrong type or shape

Read in GitHub's [schema](https://github.com/actions/languageservices/blob/main/workflow-parser/src/workflow-v1.0.json), version of 2026-11-05. GitHub accepts an expression where the definition, or one above it, has a `context`. I put an expression in each place and ran both engines. [M] Lines are those of `engine.ts` at 9925d96.

| Place | Finding, line | Expression allowed by GitHub | What we do with one |
|---|---|---|---|
| `strategy` | `strategy-shape` 476 | **Yes** | **Repaired:** note |
| `strategy.fail-fast`, `.max-parallel` | `strategy-fail-fast-type` 490, `strategy-max-parallel-type` 505 | **Yes** | **Repaired:** silent |
| `matrix` | `matrix-shape` 536 | Yes | Note, as today. Text around an expression (`x ${{ … }}`) gets the note too, not the error; milder than the truth, and unchanged |
| `matrix.include`, `.exclude`, whole | `matrix-include-exclude-shape` 553, `matrix-empty` 575 | **Yes** | **Repaired:** note for `include`, silent for `exclude` |
| An item of `include`, `exclude` | the same two | **Yes** | **Repaired:** the same |
| `on`, and an item of its list | `unknown-trigger` 397 | No | Error, true |
| `on.schedule[].timezone` | `schedule-timezone-unknown`, new | No | Warning, true |
| `jobs`; one job | `jobs-not-mapping` 426; `job-not-mapping` 812 | No | Error, true |
| `needs`, and an item of its list | `job-needs-unknown` 844 | No | Error, true |
| `steps`; one step | `steps-not-list` 904; `step-not-mapping` 921 | No | Error, true |
| A step's `uses` | `step-empty-uses` 950 | No | Silent (section 11) |
| A job's `uses` | `reusable-missing-ref` 634, `reusable-unpinned-ref` 644 | No | Error, true |
| `with`, `secrets` of a job that calls a workflow | `reusable-with-shape` 685, `reusable-secrets-shape` 695 | No for the whole; yes for each value | Error for the whole, true; values are not checked |
| The level of a permission | `permissions-unknown-scope` 1439, 1452 | No | Error, true |

We have no type check for `runs-on`, `env`, a step's `with`, `container`, `services`, `environment`, `concurrency`, `outputs`, `if`, `timeout-minutes` and the lists of a matrix, so none can be wrong. `jobs-empty` 438 is about an empty map only. **After this change no finding calls an allowed expression a wrong type.**

Oleksandr made the same list on his own, from GitHub's page and schema, for 129 places: [cases-steps.md, section 9](cases-steps.md#9-every-place-that-takes-an-expression). **The two agree in every place that both name.** His has three more false findings of today, which are not about a type; section 11, points 14 and 15, lists them.

### Three more repairs

Line numbers are those of `src/lib/gha-validator/engine.ts` at 9925d96.

| Repair | Condition | Change | Stays the same [M] |
|---|---|---|---|
| **`$/` on a job** | The job's `uses`, trimmed, starts with `$/` | Line 629: skip the block for `$/` as for `./`. So `reusable-missing-ref` **and** `reusable-unpinned-ref` are silent | Every other `uses:`, also `$x/y.yml`. For `$/` jobs, all other checks of a reusable call: `reusable-secrets-inherit`, `reusable-secrets-inherit-prt`, both shapes and `reusable-forbidden-keys` |
| **`fail-fast`, `max-parallel`** | The value is an expression | Lines 488 and 501: one more condition each, `!isExpression(value)` | `"true"`, `"4"`, `0` and `"x ${{ vars.A }}"` stay errors |
| **Event `image_version`** | The trigger has exactly this name | Line 344: one more word in `KNOWN_EVENTS` | `image_versions` stays an error. So does `pull_request_comment`: the schema has it, but GitHub's page says to use `issue_comment` |
| **Permission names** `artifact-metadata`, `code-quality`, `copilot-requests`, `drives`, `vulnerability-alerts` | The key has exactly this name | A second list, `NEWER_PERMISSION_SCOPES`, after line 1391. Line 1435: a name in it is known. Line 1461: it is not counted | See below |

`$/…@v1` on a job becomes silent too. GitHub refuses it, but today's advice, to pin it to a commit, is wrong for it. Steps are silent for it already. Section 11 lists it.

**The five permission names go in a second list, not in `PERMISSION_SCOPES`.** That list also feeds a count and two fix texts, so adding to it would change true findings: "3 write scopes granted" would read "4", and the text "Valid scopes are: …" would change for every other typo. With the second list:

- **`write`** is accepted and does not count towards `permissions-broad-write`. Two counted writes plus `code-quality: write` give no warning, as today; three plus `code-quality: write` still say 3.
- **`read` for `copilot-requests`** is silent, although GitHub allows only `write` and `none` there (section 11).
- **A wrong level** (`code-quality: wrte`) stays an error with the same id, severity and line. Its text is now today's "is not a valid permission level" instead of the untrue "is not a GitHub Actions permission scope".
- **A typo** (`code-qality`) keeps today's error and fix text. The new names are not suggested.
- `permissions-missing`, `job-missing-permissions`, `permissions-write-all` and `job-permissions-write-all` do not read names, so nothing changes there.

Section 4 lists every finding of today that may disappear. There is no other.

## 3. Steps

`indexJobs` builds one flat list for each job, and every step check reads it:

```ts
/** One step, or one step inside a `parallel:` group. */
export interface StepEntry {
  raw: unknown;
  /** "3" for a normal step, "3.2" for the second step in the group that is step 3. */
  label: string;
  /** Line of the step's own dash; else the parent step's line, else the job's. */
  line?: number;
}
```

- **Walk.** In document order. A step whose `parallel` is a list is added itself, then its children. Groups inside groups work the same way (`3.2.1`). Walk each list once for each job: a YAML alias can point at its own parent, or put one group into a job many times over.
- **Numbers.** A group counts as one step, so the numbers of normal steps do not change. Titles use the label: `Step 3.2 in job “a” …`.
- **Lines.** Normal steps keep today's `findStepLines`, so their lines cannot move. Children use the parser positions of section 8.
- **`step-missing-action`** no longer fires for a step that has `wait-all` with any value, also empty, or `parallel`, `wait` or `cancel` with a value other than null. An empty `wait:` keeps today's error, because the step really does nothing. `background` needs no rule: such a step has `run` or `uses`.
- **What counts as a command in `run`** (decision 19): text that is not blank, a yes/no value, or a number. YAML reads `run: true` and `run: 42` without quotes as such values, and GitHub runs them as text. **No command**, so today's `step-missing-action` stays: an empty `run:`, `run: ""`, a list, a map. GitHub's parser accepts the first two [M]; the error stays because the step does nothing. Every rule that asks for a `run` uses the same answer:

  | Step | Result [M] |
  |---|---|
  | `run: true`, also with `background: true` and under `parallel:` | No finding |
  | `uses: x` and `run: true` | **`step-uses-and-run`, new and true:** GitHub's parser refuses it. Today it goes unnoticed |
  | `uses:` empty and `run: true` | `step-empty-uses`, as today |

  No other rule reads the value: the rules for script injection, `curl … \| sh` and secrets read the text of the lines, and a yes/no value or a number has nothing in it for them.

| Existing check | Reaches steps under `parallel:` |
|---|---|
| `pull-request-target-checkout`, `pull-request-target-checkout-review` (`checkPwnRequest`) | **New** |
| `unpinned-action`, `unpinned-first-party-action` (`checkUnpinnedActions`) | **New** |
| `job-missing-permissions` (`usesToken` looks for a `uses:` step; give it the flat list) | **New** |
| `step-not-mapping`, `step-uses-and-run`, `step-empty-uses`, `step-missing-action`, `secrets-in-if` | **New** |
| `script-injection`, `pipe-to-shell`, `secrets-in-pull-request` | Already do; they read lines |

## 4. Today's findings stay the same

`baseline.test.ts` has three parts. All fixtures are read from `src/lib/gha-validator/fixtures/`, never from `docs/`.

**Part 1: the 12 inputs**, from `baseline-findings.json`, copied unchanged.

1. Run `validate(input, en)` and remove the findings whose id is in the brief's table of new names.
2. From the saved findings, remove exactly these five and nothing else: `step-missing-action` in "security, same steps under parallel" (line 7), "parallel" (line 8), and "background then wait", "… wait-all" and "… cancel" (line 11 each). None of the repairs of section 2 occurs in the 12 inputs, so no further exception is allowed here.
3. `JSON.stringify` of both lists must be equal. That compares id, severity, title, detail, line, fix and order, byte for byte.
4. "security, same steps under parallel" gains findings. Compare it with the saved result of "security, flat steps", without lines, and expect the lines 8, 1, 11, 12, 8.
5. For the seven-mistake, six-mistake and time-zone input, also expect the exact new ids and lines.

**Part 2: old against new, on all 261 case files and the inputs of part 3.** Before `engine.ts` is changed, its builder saves the complete result of today's engine for each of them in `fixtures/before.json` (file name → findings). The test compares it with the new result, each finding as `JSON.stringify`:

- A finding that is in both lists must stand in the same order in both.
- A finding that is only in the old list must meet its condition here. **An id that is not in this table may never disappear.**

| Id | May disappear only when |
|---|---|
| `step-missing-action` | The step's `run` is a yes/no value or a number; or the step has `wait-all`, or `parallel`, `wait` or `cancel` with a value other than null; or the same step has an `unknown-key` finding |
| `missing-on`, `missing-jobs` | The workflow has a top-level `unknown-key` finding |
| `job-missing-runs-on`, `job-missing-steps` | The same job has an `unknown-key` finding for a job key |
| `reusable-missing-ref`, `reusable-unpinned-ref` | The job's `uses` starts with `$/` |
| `strategy-fail-fast-type`, `strategy-max-parallel-type` | The value is an expression |
| `unknown-trigger` | The event is `image_version` |
| `permissions-unknown-scope` | The title says that one of the five new names "is not a GitHub Actions permission scope" |
| `strategy-shape` | `strategy` is an expression |
| `matrix-include-exclude-shape` | The value of the key it names is an expression, or a list in which every item is a map or an expression |
| `matrix-empty` | `include` is an expression or a list with one in it |
| `matrix-var-undeclared` | The same; or the name is declared in other upper or lower case; or no expression in the job reads it |
| `pull-request-target-checkout-review` | The new result has the stronger `pull-request-target-checkout`, found under `parallel:` |

- A finding that is only in the new list must be one of the brief's new names; or a step or security finding for a step under `parallel:`; or `step-uses-and-run` for a step whose `run` is a yes/no value or a number; or `matrix-dynamic-unchecked` for a `strategy` that is an expression, or an `include` that is one or has one in its list; or the "not a valid permission level" text for one of the five names.

**Part 3: the edges of the repairs**, as inputs in `fixtures/repair-inputs.ts`, with the expected result in the test file. The inputs are a file of their own so that `before.json` is made from the same text. They are needed: I broke the prototype in four ways, and two of the four (counting the new names as writes, accepting any string in `fail-fast`) passed all 183 case files there were then and failed only here. [M]

| Input | Old | New |
|---|---|---|
| Three counted writes and `code-quality: write` | false scope error, `permissions-broad-write` "3 write scopes" | the second only, unchanged |
| Two counted writes and `code-quality: write` | false scope error | none |
| `code-quality: wrte` | false scope error | "not a valid permission level", same line |
| `code-qality: read`; `zzz: read` | error | the same, fix text included |
| Job `uses: $/.github/workflows/x.yml`; the same with `@v1` | `reusable-missing-ref`; `reusable-unpinned-ref` | none; none |
| `$/` job with `secrets: inherit` and `runs-on` | three findings | `reusable-forbidden-keys`, `reusable-secrets-inherit`, unchanged |
| `o/r/.github/workflows/x.yml`, with `@main` and without; `$x/y.yml` | one finding each | the same |
| `fail-fast` and `max-parallel` from an expression | two errors | none |
| `fail-fast: "true"`, `max-parallel: "4"`; `"x ${{ vars.A }}"`, `0` | two errors each | the same |
| `on: image_version`; `on: image_versions` | an error each | none; the same |
| All five new names, `write` for one of them | five false scope errors | none |
| `copilot-requests: read` | false scope error | none |
| `on: pull_request_comment` | `unknown-trigger` | the same |
| `strategy` from an expression, and the job reads `matrix.zzz` | `strategy-shape` | the note, line of `strategy:` |
| `strategy: foo`; `strategy: x ${{ … }}` | `strategy-shape` | the same |
| `include` with a map and an expression; with an expression only | shape error; shape error and `matrix-empty` | the note, line of `include:` |
| `include` with a plain-text item; the same beside an expression | shape error | the same; the same and the note |
| `exclude` with an expression item | shape error | none, and `matrix.*` is still checked |
| An unsafe job whose `strategy` is an expression | `strategy-shape` and the security findings | the note and **the same security findings, word for word** |
| An expression as `on`, `jobs`, a job, `needs`, `steps`, a step, `with` and `secrets` of a call, a permission level | an error each | the same |

The 73 existing engine tests cover the remaining security rules and must pass without a change to any expectation. Before handing over, the engine's builder also runs part 2 on the starter workflows and the 108 real workflows, outside the repository.

## 5. The verdict

Shown for a clean result and below the findings:

> **Checked:** YAML syntax; trigger names; workflow, job and step keys; misspelled GitHub runner names in runs-on; missing action versions; context, step and matrix names in expressions; schedule time zones; common security mistakes.
>
> **Not checked:** shell code in run steps; the inputs of actions; expression syntax and function names; whether a key or context is allowed in its place; step ids in wait and cancel; YAML merge keys (<<); whether actions, secrets and variables exist; whether the workflow succeeds when it runs.

- **Why these words.** "Missing action versions", not "action versions": we do not look whether a version exists. "Context, step and matrix names", not "names": `needs.x`, `inputs.x` and `env.x` are not checked. "In runs-on": names in a matrix are not checked. "Expression syntax and function names", "whether a key or context is allowed in its place" and "step ids in wait and cancel" are there because such mistakes give `No issues found.` (decision 24; examples in section 11, point 18). The `<<` must appear as text, so it depends on `escapeHtml`.
- **Semicolons** between the items, in all five languages, because some items have commas inside.
- **Clean:** `No issues found.` as the title, then both lines instead of today's sentence.
- **With findings:** the groups, then both lines.
- **Parse error:** neither line, because nothing was checked. **`internal-analysis-incomplete` present:** neither line, because we cannot say what was checked.
- **At most 200 findings of the new checks are drawn (decision 28); the summary still counts all, and one line in the page's language says how many are not shown** (`list.more`, after the last group). Findings of today are always drawn. The limit counts over all groups together, errors first. `render.ts` lists the ids it applies to. `matrix-var-undeclared` is not among them, because today's check uses the same id.
- The `role="status"` summary does not change: `No issues`, `Parse error` or the counts, in English.

```html
<div class="gha-scope">
  <p class="gha-scope__row"><span class="gha-scope__label">Checked:</span> YAML syntax, …</p>
  <p class="gha-scope__row"><span class="gha-scope__label">Not checked:</span> shell code …</p>
</div>
```

When clean, this block replaces `.gha-success__sub` inside `.gha-success`. Design rules for Lena: prose at 13px in `inverse-mute`, labels in `inverse-fg` with weight 600, no capitals, no amber, a hairline and 16px above it when it follows findings. Both lines must be readable at 360px width without sideways scrolling.

## 6. Time zone

For each entry of `on.schedule` that has the key `timezone`: it fires if the value is not a string, or `zoneExists(value)` is false. Line: the key `timezone`. An empty value uses `timezone.titleEmpty`.

```ts
export function zoneExists(zone: string): boolean {
  if (/^[+-]/.test(zone)) return false; // Intl takes "+05:30"; it is not an IANA name
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}
```

If `zoneExists('UTC')` is false, the browser cannot answer: skip the check.

| Value | Node 24.16 and Chrome 159 [M] | Result |
|---|---|---|
| `America/New_York`, `UTC`, `Etc/UTC`, `Etc/GMT+5` | accepted | silent |
| Aliases: `US/Eastern`, `Asia/Calcutta`, `Asia/Kolkata`, `Europe/Kyiv`, `EST` | accepted | silent |
| Any case: `america/new_york`, `utc` | accepted | silent: we cannot show that GitHub refuses it |
| `Amercia/New_York`, `Mars/Olympus`, `UTC+2`, `Local` | refused | fires |
| `+05:30` | accepted | fires, by the first line |
| `${{ vars.TZ }}` | refused | fires: GitHub allows no expression here |
| `PST` | accepted | silent, although it is no IANA name |

- **Never use `Intl.supportedValuesOf('timeZone')`.** It leaves out `UTC` and `Asia/Kolkata`, in Node and in Chrome. [M]
- **Same page for everybody.** The seeded example has no `schedule`, so the check does not run at build time and the page does not depend on any machine. Keep it so: a test expects that `examples[0]` contains no `timezone`. Tests use only names whose status will not change, not new zones.
- An old browser may not know a new zone and warns wrongly. [E] The detail text therefore says where the list comes from.

## 7. Languages

- **Files:** `src/lib/gha-validator/messages/{en,de,es,fr,pt-br}.ts`, each with one flat object. `en.ts` holds the type; the others are `export const de: Messages = {…}`, so a missing key is also a type error.
- **Placeholders:** `{name}`. `format(template, params)` replaces all of them in one pass with a function, so visitor text that contains `{x}` or `$&` is never read as a template. A name without a value stays as written.
- **Translated:** all new findings and the whole verdict box, its title included. **English everywhere:** today's findings, `Errors`, `Warnings`, `Info`, `Fix`, `Line N`, the summary and the buttons.
- **Engine:** `validate(yamlText, messages)`. The second argument is **required**. A default would put the English file into the engine chunk, and every German visitor would download it. **Render:** `resultsHtml(result, messages)`.
- **Build:** the frontmatter takes the language from `Astro.currentLocale` and the texts from `messages/all.ts`, and writes `data-lang` on the `.gha` section. **Browser:** the script reads `root.dataset.lang` and calls `loadMessages`, which has one dynamic `import()` for each language, so only one file is fetched, from our own address.
- **Fallback:** an unknown language, or a language file that does not load, gives English. If that fails too, today's "The validator engine failed to load" appears.
- **Style:** [GLOSSARY.md](../../../src/i18n/GLOSSARY.md): de "Sie" and „…“, es neutral "tú", fr "vous" and « … », pt-br "você". Workflow, job, step ids, keys, labels and code stay in English. I write the four translations; Julien reviews them in the Content stage.
- **`messages.test.ts`:** all five languages have exactly the keys of `en`; for each key the set of placeholders is equal; no value is empty or starts or ends with a space; backticks stand only in fix texts; the verdict lines have 8 and 8 items between semicolons; except for `verdict.cleanTitle` nothing in de, es, fr or pt-br is equal to English when longer than 25 characters; `loadMessages('xx')` returns English; the seven-mistake file gives the same ids, lines and severities in all five.

`messages/en.ts`, complete:

```ts
export const en = {
  'unknownKey.workflow': 'The workflow has a top-level key GitHub does not accept: “{key}”.',
  'unknownKey.job': 'Job “{job}” has a key GitHub does not accept: “{key}”.',
  'unknownKey.step': 'Step {step} in job “{job}” has a key GitHub does not accept: “{key}”.',
  'unknownKey.nested': '“{path}” has a key GitHub does not accept: “{key}”.',
  'unknownKey.detail': 'Only a fixed set of keys is allowed here. One wrong key makes GitHub reject the whole workflow file, so nothing in it runs.',
  'unknownKey.fixNear': 'Did you mean `{near}`?',
  'unknownKey.fixList': 'Remove the key or correct its spelling. Keys accepted here: {keys}.',
  'runner.title': 'Job “{job}” asks for the runner “{label}”, which looks like a misspelling of “{near}”.',
  'runner.detail': 'GitHub has no hosted runner with this name. Unless you have a self-hosted or custom runner called exactly this, the job waits in the queue and never starts.',
  'runner.fix': 'Write `{near}`. If the name in your file is your own runner, ignore this warning.',
  'actionRef.title': 'Step {step} in job “{job}” uses “{action}” without a version.',
  'actionRef.detail': 'An action from another repository needs a version after the @ sign. Without it GitHub rejects the workflow file, so nothing in it runs.',
  'actionRef.fix': 'Write `{action}@<full-commit-SHA>`. A version tag also works, but its owner can move it to other code.',
  'actionRef.fixLocal': 'For an action in this repository, start the path with `./`: `./{action}`.',
  'context.title': '“{name}” is not a name GitHub knows in an expression.',
  'context.detail': 'An expression can read only the contexts GitHub provides. An unknown first name makes the whole workflow file invalid, so nothing in it runs.',
  'context.fixNear': 'Did you mean `{near}`?',
  'context.fixList': 'Use one of: {names}. Put plain text in single quotes.',
  'property.title': '“{ref}” does not exist: the {context} context has no “{name}”.',
  'property.detail': 'The value is an empty string, and GitHub shows no error for the wrong name itself.',
  'property.fixNear': 'Did you mean `{context}.{near}`?',
  'property.fixList': 'Correct the name. The {context} context has: {names}.',
  'stepRef.title': 'Job “{job}” reads “{ref}”, but no step in this job has the id “{name}”.',
  'stepRef.detail': 'The steps context holds only the steps of the same job that have an id. Any other name becomes an empty string.',
  'stepRef.fixNear': 'Did you mean `steps.{near}`?',
  'stepRef.fix': 'Add `id: {name}` to the step you mean, or correct the name.',
  'matrixNone.title': 'Job “{job}” uses “{ref}”, but the job has no matrix.',
  'matrixNone.detail': 'Without strategy.matrix the value is an empty string. Where GitHub needs a value, as in runs-on, it stops the job with an error; elsewhere the job runs with a blank value.',
  'matrixNone.fix': 'Add `strategy:` with a `matrix:` that declares `{name}`, or remove the reference.',
  'timezone.title': 'The schedule time zone “{zone}” does not exist.',
  'timezone.titleEmpty': 'The schedule has a timezone without a name.',
  'timezone.detail': 'A schedule accepts only names from the IANA time zone database, written out in full. This check uses the time zone list built into your browser.',
  'timezone.fix': 'Use a name such as `America/New_York`, `Europe/Berlin` or `UTC`.',
  'repeat.lines': 'The same mistake is also on: {lines}.',
  'repeat.line': 'line {n}',
  'verdict.cleanTitle': 'No issues found.',
  'verdict.checkedLabel': 'Checked:',
  'verdict.checked': 'YAML syntax; trigger names; workflow, job and step keys; misspelled GitHub runner names in runs-on; missing action versions; context, step and matrix names in expressions; schedule time zones; common security mistakes.',
  'verdict.notCheckedLabel': 'Not checked:',
  'verdict.notChecked': 'shell code in run steps; the inputs of actions; expression syntax and function names; whether a key or context is allowed in its place; step ids in wait and cancel; YAML merge keys (<<); whether actions, secrets and variables exist; whether the workflow succeeds when it runs.',
};

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, string>;
```

`remediationHtml` already turns backticks into `<code>` after escaping; titles and details would show the marks. So **new titles, details and verdict texts have no backticks**; only fix texts do. Today's English findings keep theirs.

**Escaping.** Everything from `Finding` and `Messages` goes through `escapeHtml` in `render.ts`, the verdict lines and titles too. Tests, in `render.test.ts`: the verdict's `<<` arrives as `&lt;&lt;`; the step key `<img src=x onerror=alert(1)>` and a runner, time zone and step id with `<`, `"` and `&`, through `resultsHtml`.

## 8. Files, owners and interfaces

| File, under `src/lib/gha-validator/` unless given | New | Owner |
|---|---|---|
| `messages/en.ts`, `de.ts`, `es.ts`, `fr.ts`, `pt-br.ts`, `all.ts`, `load.ts`, `format.ts` | yes | Rohan |
| `github-names.ts`: the lists | yes | Rohan |
| `near-miss.ts`: edit distance, nearest name, runner rule | yes | Rohan |
| `positions.ts`: lines from the YAML parser | yes | Rohan |
| `expressions.ts`: find expressions, list the names in them; remembers the names of a shared text | yes | Rohan |
| `name-checks.ts`: `runNameChecks`, `zoneExists`, `meantKeys`; each map once | yes | Rohan |
| `engine.ts`: signature, step list, sections 2 and 3, suppression | | Rohan |
| `engine.test.ts`, `name-checks.test.ts`, `cases.test.ts`, `baseline.test.ts`, `messages.test.ts`, `fixtures/` | partly | Rohan |
| `render.ts`, `render.test.ts`: the result; the limit of 200 | | Lena; the limit Mia |
| `src/components/gha-validator-verdict.css`: `.gha-scope*` only | yes | Lena |
| `src/components/GhaValidatorPlayground.astro` | | Mia |
| `tests/e2e/j9-gha-privacy.spec.ts`, `tests/e2e/j10-gha-names-language.spec.ts` | yes | Mia |

`types.ts` and `examples.ts` do not change. Pages, FAQs, `CLAUDE.md` and `CONTRIBUTING.md` belong to the Content stage (section 9).

**Order.** First Rohan adds `messages/en.ts` (the text above), `all.ts`, `load.ts` and the new signature of `validate`. After that nobody waits: Lena needs only `Messages`, Mia only the signatures below. The type check is red between Rohan's first step and Mia's change; run it together at the end.

```ts
// engine.ts
export function validate(yamlText: string, messages: Messages): ValidateResult;

// render.ts. SUCCESS_HTML goes away; the other exports keep their signatures.
export function resultsHtml(result: ValidateResult, messages: Messages): string;

// messages/all.ts, for the build and the tests only. Never import it in a browser script.
export const allMessages: Record<Locale, Messages>; // Locale from src/i18n/config.ts

// messages/load.ts, for the browser
export function loadMessages(lang: string | undefined): Promise<Messages>;

// messages/format.ts
export function format(template: string, params: Record<string, string | number>): string;

// positions.ts. Lines are 1-based; undefined when the parser gave no position.
export interface Positions {
  keyLine(map: object, key: string): number | undefined;
  itemLine(list: object, index: number): number | undefined;
  /** First and last line of a key with its value, or of a list item. */
  range(parent: object, key: string | number): [number, number] | undefined;
}

// expressions.ts
export interface NameRef { root: string; prop?: string; text: string } // text as written: "github.evnt"
export function expressionBodies(value: string, isIf: boolean): string[];
export function references(body: string): NameRef[];

// name-checks.ts
export function runNameChecks(
  doc: Record<string, unknown>,
  jobs: { id: string; raw: unknown; line?: number; steps: StepEntry[] }[],
  lines: string[],
  positions: Positions,
  messages: Messages,
  add: (finding: Finding) => void,
): void;
```

**Fixtures.** The build copies these, unchanged, from `docs/plans/gha-validator-2026-12/` to `src/lib/gha-validator/fixtures/`: `baseline-findings.json`, and the folders `cases-names/` and `cases-steps/`, each with its `expected.json`. `before.json` (section 4) is made there.

`expected.json` is one object. Key: file name without `.yml`. Value: the complete list of findings after the change, today's findings included, as `{ id, severity, line }` in the engine's order: error, warning, info, then line. `line` is left out when the finding has none. A file without findings has `[]`.

`cases.test.ts` does this for both folders:

1. The `.yml` files and the keys of `expected.json` must be the same set, so that no case is forgotten.
2. For each file, `validate(text, en)` must give `ok: true`, and its findings, reduced to `id`, `severity` and `line`, must be equal to the expected list.
3. Findings with the same severity **and** the same line are sorted by id on both sides first. Their order among themselves is not part of the case tables; section 4 protects it for today's findings.

**Notes for the engine**

- **Positions.** `yaml.load(text, { listener })` calls the listener with `'open'` and `'close'` for every node; `state.line` is 0-based, and at `'close'` `state.result` is the value. Keep a stack; on `'close'`, store the node under its result in a `WeakMap`, the first one only. The children of a map are key, value, key, value. The option is in `@types/js-yaml`. The listener must not throw, or a good file becomes a parse error. Checked for block style, flow style, quoted keys, empty values, anchors and merge keys. [M]
- **Line of a name:** the next line within `range`, after the name before it in the same value, that contains `ref.text` as a whole name (`matrix.os` is not in `matrix.os_version`), else the first line of the range. After the first name that is not found (it is written with a YAML escape), the search in that text ends. A name with a space or line break in it (`github .⏎ event`) is looked up by its first word.
- **Expressions:** use `lex` from `../github-actions-expression-tester/expr-lexer`; do not write a second lexer. A name counts if it is an `ident` that does not follow a dot, is not followed by `(`, and does not touch a number before it (`0o17` is read as `0` and `o17`). Vite may move the lexer (598 bytes gzip [M]) into a chunk that both pages load. The expression tester's behaviour does not change.
- **Limits.** No walk may follow an alias again and again: visit each object once for each job (`WeakSet`), and never use `JSON.stringify` or a recursive join on a parsed value. Remember the answer for each time zone. Compare names letter by letter only when their lengths allow a near miss.
- **A map that contains itself** still ends in `internal-analysis-incomplete`, as today.

**Hostile files, engine alone [M].** Milliseconds, one run each in Node, three at a time on a busy computer, so compare the columns and do not read them as exact. "Before" is this change without the repairs of decision 28.

| File | Main | Before | Now | Findings before → now |
|---|---|---|---|---|
| Normal workflow 24 KB | 191 | 487 | 329 | 0, unchanged |
| Normal workflow 200 KB | 5,472 | 7,105 | 6,681 | 0, unchanged |
| One container by alias 2 KB | 14 | 343 | 58 | 1,320 → 88 |
| One container by alias 4 KB | 46 | 718 | 84 | 5,177 → 167 |
| One container by alias 6 KB | 53 | 1,036 | 107 | 11,562 → 246 |
| One container by alias 8 KB | 131 | 1,189 | 124 | 20,150 → 325 |
| One container by alias 24 KB | 324 | 10,946 | 681 | 176,675 → 955 |
| One services by alias 8 KB | 82 | 3,746 | 252 | 18,850 → 325 |
| One environment by alias 8 KB | 69 | 1,114 | 217 | 19,500 → 325 |
| One strategy by alias 8 KB | 85 | 1,594 | 147 | 20,475 → 325 |
| One defaults by alias 8 KB | 83 | 536 | 123 | 20,475 → 325 |
| One concurrency by alias 8 KB | 46 | 1,219 | 121 | 19,500 → 325 |
| Tech Lead: 80 keys, 200 jobs by alias 3 KB | 142 | 5,734 | 315 | 16,081 → 81 |
| One steps list by alias 24 KB | 551 | 1,748 | 613 | 0, unchanged |
| Steps list by alias, names unknown 24 KB | 306 | 7,758 | 631 | 111,838 → 398 |
| One step by alias, names known 24 KB | 142 | 4,045 | 386 | 0, unchanged |
| One runs-on list by alias 24 KB | 265 | >12,000 | 360 | not reached → 126 |
| Unknown top-level keys 24 KB | 27 | 832 | 231 | 1,968, unchanged |
| Unknown top-level keys 100 KB | 55 | 2,104 | 858 | 7,955, unchanged |
| Unknown top-level keys 200 KB | 88 | 4,486 | 1,777 | 15,415, unchanged |
| One long expression, names unknown 24 KB | 6 | 746 | 175 | 1,968, unchanged |
| One long expression, names unknown 200 KB | 11 | 2,490 | 1,135 | 15,415, unchanged |
| Names with an escape 24 KB | 18 | 349 | 47 | 1, unchanged |
| Names with an escape 200 KB | 58 | 6,200 | 98 | 1, unchanged |
| Runner names of 40 letters 24 KB | 6 | 301 | 20 | 0, unchanged |
| Runner names of 40 letters 200 KB | 16 | 1,554 | 90 | 0, unchanged |
| Correct time zones 24 KB | 18 | 778 | 67 | 0, unchanged |
| Correct time zones 200 KB | 63 | 2,153 | 136 | 0, unchanged |
| Wrong time zones 24 KB | 17 | 376 | 173 | 524, unchanged |
| Wrong time zones 200 KB | 89 | 1,814 | 981 | 4,288, unchanged |
| Different unknown steps.x 200 KB | 137 | 724 | 273 | 4,574, unchanged |
| Unknown contexts 24 KB | 37 | 727 | 122 | 724, unchanged |
| Actions without a version 24 KB | 29 | 192 | 46 | 1,164, unchanged |
| Unknown triggers 24 KB | 2,443 | 4,611 | 3,067 | 2,135, unchanged |
| Alias tree in env 0.7 KB | >12,000 | >12,000 | 13 | not reached → 11 |
| Alias tree, another job has permissions | >12,000 | >12,000 | 16 | not reached → 10 |
| Alias tree under parallel | >12,000 | >12,000 | 33 | not reached → 10 |
| Unknown keys in one step 24 KB | 29 | 699 | 84 | 1,219, unchanged |
| Unknown keys in one step 200 KB | 92 | 1,108 | 606 | 9,801, unchanged |
| Unknown job keys of 59 letters 24 KB | 24 | 83 | 35 | 366, unchanged |
| Unknown job keys of 59 letters 200 KB | 43 | 258 | 146 | 3,056, unchanged |
| 200 step ids and unknown steps.x 200 KB | 85 | 5,300 | 2,133 | 4,162, unchanged |
| The same wrong name many times 200 KB | 71 | 428 | 451 | 1, unchanged |
| Matrix names, job without a matrix 200 KB | 132 | 257 | 250 | 5,417, unchanged |
| One key, or one runner name, as long as the file, 200 KB | 9 / 8 | 55 / 27 | 24 / 32 | 1 / 0, unchanged |
| Nesting deeper than 100 levels | 3 | 2 | 3 | parse error |
| Six more files, described in the private follow-up and the private security report | >12,000 | >12,000 | >12,000 | not reached |

**In the built page [M]**, opened as a shared link in Chrome with the analytics hosts blocked, three runs each, the longest time the page did not answer: F1 (290 wrong keys, 64 jobs, 7.7 KB) **137 to 224 ms**, before 6.3 to 13.9 s; F5 (alias tree in `env`, 0.6 KB) **69 to 96 ms**, before over 20 s.

YAML merge keys (`<<`) cannot multiply without end: js-yaml stops at 10,000 merged keys with a parse error.

**Notes for the playground.** Load the messages in the existing `Promise.all`, pass them to `engine.validate` and `resultsHtml`, change `EngineModule` and the header comment. Import the CSS file in the frontmatter. No new control, so keyboard use does not change; check it all the same.

**Weight budget, gzip.** Method: Node, `zlib.gzipSync(file, { level: 9 })`, each built file by itself, without the file name.

| Part | Today | Limit | Reason |
|---|---|---|---|
| Engine chunk, with the lexer if it is split off | 10,208 | 16,500 | The engine has 15,988 [M]; 512 bytes spare |
| One language file | 0 | 2,200 | French, the longest, has 1,914 [M] |
| Playground script | 4,187 | 4,700 | Loader, one more argument, the limit of 200. It has 4,655 [M]; 45 bytes spare |

At the limits a visitor loads about 9,000 bytes more, 7% of the 126,560 bytes the page names today. The engine is loaded after the page is shown, as today, so the first view does not wait for it. The build must show that no other language file is fetched. No new dependency.

## 9. Addresses, and what becomes untrue

**No address, title, description, H1 or language link changes. No redirect is needed.** The HTML of the five pages grows by the two verdict lines, about 0.5 KB each [E], and their dates change once the founder commits. Twelve more sitemap addresses get a new date with the same commit: the five homepages, the five `/tools/` pages, `/tools/ci-cd/` and `/changelog/`. The text of `/changelog/` and `llms-full.txt` changes too. 

**Search guard (`npm run seo:diff`).** Added words never fail it; only a page that loses more than 20% of its words does. The planned text changes below **do** fail it, because three blocks of structured data are made from that text. On each of the five pages:

| Text that changes | Structured data that changes |
|---|---|
| `featureList` | `SoftwareApplication` |
| How-it-works steps | `HowTo` |
| FAQ answers | `FAQPage` |

**That is 15 planned differences**, three on each of five pages. [E: read in the guard's code; the Verify stage counts them.] The Content stage names exactly these 15 in a new file in `scripts/seo-allow/`. Any other difference is a fault.

**What stays:** FAQ questions, page headings, internal links and robots rules, in all five languages. Only answers and body text change.

**Tests that must change**

| File and line | Why |
|---|---|
| `engine.test.ts:14` | `validate` needs the second argument. Import it under another name and define `const validate = (y: string) => validateWith(y, en)`. No expectation changes [M] |
| `render.test.ts:13` and `:24`, `:33`, `:41`, `:47`, `:53` | The same for `validate` and `resultsHtml`. `No issues found.` stays true |

**Text, for the Content stage.** Lines in `src/pages/github-actions-validator.astro`, then de, es, fr, pt-br:

| Lines | Today | Problem |
|---|---|---|
| en 77 · 76 · 76 · 76 · 76 | "Each security rule walks the model" | Names, keys and runners are checked too |
| en 81 · 80 · 80 · 80 · 80 | "graded high, medium, or low" | Already wrong: the tool says error, warning, info |
| en 52–59 · 51 · 51 · 51 · 51 (`featureList`) | Only structure and security | Incomplete |
| en 260 · 263 · 263 · 262 · 263 | "checks both — the YAML and the security misconfigurations" | Incomplete |
| en 123 and 304–306 · 122 and 307–309 · 122 and 307–309 · 122 and 306–308 · 122 and 307–309 | "High severity" for script injection | The tool reports a **warning**. See the badges below |
| en 332 · 335 · 334 · 333 · 334 | "with more coming soon" | Nothing is planned; remove |
| en 348 · 351 · 350 · 349 · 350 | "Treat a clean result as strong pre-push confidence" | Stronger than the new verdict |

**The four severity badges, against `engine.ts`.** The page says High and Medium; the tool knows only error, warning and info.

| Badge, line in en · de, es, fr, pt-br | Page | Tool | Right? |
|---|---|---|---|
| `pull_request_target` + checkout, 94 · 93 | High | `pull-request-target-checkout`: error (`…-review`: warning, when the checkout is not clearly unsafe) | Level yes, word no |
| **Script injection, 123 · 122** | **High** | `script-injection`: **warning** | **No** |
| Unpinned third-party actions, 139 · 138 | Medium | `unpinned-action`: warning (GitHub's own actions: info) | Level yes, word no |
| Over-broad permissions, 154 · 153 | Medium | `permissions-write-all`, `permissions-missing`: warning | Level yes, word no |

Decision: the page uses the tool's words, error for the first and warning for the other three. The tool's level for script injection does not change; it is a security finding of today. The badge text is built in lines 304–306 (de, es, pt-br 307–309, fr 306–308); French has its own words there, "élevée" and "moyenne".

**Two samples on the page are wrong**, found by running them through the tool. [M] They are code, not headings, and are repaired with the badges in all five languages:

| Line in en · de, es, fr, pt-br | Fault | Repair |
|---|---|---|
| 128 and 134 · 127 and 133 | `run: echo "Title: …"` is not valid YAML, because of the `: ` inside plain text. Whoever pastes the "Risky" or the "SAFE" sample gets a parse error | Put the command in a block: `run: \|`, and `echo "Title: …"` on the next line |
| 149 · 148 | The "SAFE" SHA of `another-org/setup` has 39 characters, so the tool still reports `unpinned-action` | A SHA with 40 characters |

| FAQ, `src/data/tool-faqs/` | en | de, es, fr, pt-br | Problem |
|---|---|---|---|
| What does it check? | 39 | 33 | "Two things at once"; the names are missing |
| Different from actionlint? | 41 | 35 | Gives expression checks to actionlint only |
| Validate without pushing? | 46 | 40 | "the full check set (YAML structure plus security misconfigurations)" |
| Common errors? | 47 | 41 | Still true; wrong keys and missing versions belong in the list |
| Free online linter? | 48 | 42 | "checks both"; the names are missing |

**Added after the check of the Content stage** (decision 25). All are on each of the five pages, or in each of the five FAQ files:

| No. | Text | Change | State |
|---|---|---|---|
| N1 | FAQ "Does my workflow ever leave my browser?" | "Not unless you share it" instead of "No": "Copy link" and the page address hold the whole workflow | Accepted |
| N2 | FAQ "Why is pull_request_target so dangerous?" | Says that GitHub blocks the trigger by default in public repositories and that newer `actions/checkout` versions refuse fork code | Accepted |
| N3 | Paragraph on actionlint in "The Gap" | Says what both tools check, like the FAQ | Accepted |
| N4 | Labels of the two samples for unpinned actions | "steps" instead of "step" | Accepted |
| N5 | The two permissions samples | `on: push` added, so that they are complete workflows | Accepted |
| R1 | Intro below the result (`ToolLede`) | No longer says that ordinary linters skip these security faults: actionlint reports script injection | Repaired |
| R2 | Text of the card "pull_request_target + checkout" | Says that GitHub now blocks this by default in public repositories and that the block can be switched off, like the FAQ | Repaired |
| R3 | FAQ "What common errors break a GitHub Actions workflow?" | "Each of these makes GitHub refuse the whole file", not only the first two | Repaired |

N1, N2 and R3 are inside the `FAQPage` block that is already planned, so the count of 15 stays.

Also `CLAUDE.md:436` and `CONTRIBUTING.md:87` say that playground text is English in every language. Add the exception for this tool's new messages, and who keeps `github-names.ts`.

## 10. Where the result differs from the case tables

Nowhere: all 261 case files (129 for names, 132 for steps) give what the two `expected.json` files say, and `cases.test.ts` fails on any difference. [M]

## 11. Not in this change

Everything here is decided: later, or never. Only point 19 waits for an answer, from the founder.

1. **Wrong line for a finding of today when the job's name also stands earlier in the file.** Not approved: the repair would move the lines of security findings, and those stay exactly as they are. Tried on 327 files, it moves four findings, all to the right line, three of them `reusable-secrets-inherit` in LangChain. [M] New findings have the right line already. The founder may lift this; the repair is to use `positions.keyLine` first in `indexJobs`.
2. **Merge keys (`<<`).** No finding. The verdict names them under "Not checked".
3. A misspelt runner name in a matrix (`os: [ubuntu-latst]`). The verdict says "in runs-on".
4. **Wrong values that pass as clean today**, from the research (audit, B1): `type: choise` in a `workflow_dispatch` input, a `schedule` on 31 February, and `fetch-dept: 0` under `with:`. [M] The first two need checks of values, not of names. The third needs the input list of every action; the verdict says that inputs are not checked.
5. `$/…` with an `@`, in a job or a step: GitHub refuses it, we stay silent.
6. Count `write` for the five new permission names, and suggest them for typos. It changes the text of true security findings.
7. Retired runners (`ubuntu-20.04`, `macos-13`): the job never starts. It needs a list of retired names and its own text.
8. Wrong use of the new step forms, all L cases in `cases-steps.md`: unknown ids in `wait:` or `cancel:`, `if:` on a `wait` step, groups inside groups, `parallel:` that is not a list.
9. A real context where it is not available, unknown functions, names below the first property, and `inputs.<name>` or `needs.<job>` that do not exist.
10. `uses: checkout` or `checkout@v4` without an owner, and an expression in `uses:`.
11. The `lang` attribute for English findings on translated pages.
12. **`copilot-requests: read`.** GitHub is stricter than we are: it allows only `write` and `none`. The same holds for `id-token`, today and after.
13. `permissions: ${{ … }}` and `on.schedule: ${{ … }}`: GitHub refuses both, we stay silent, as today.
14. An expression as a **key** in a matrix (`${{ insert }}: …`). The parser takes it, no GitHub page describes it, and we may warn wrongly about a `matrix` name in that job, as today. None of 4,016 real workflows has one. Later (decision 21).
15. A quoted word such as `'secrets.bot'` or `'needs.review'` in an expression gives a false `secrets-in-if` or `needs-ref-not-listed`, as today. In none of 4,016 real files. Later (decision 20).
16. **The offline cache keeps a workflow opened from a shared link** (decision 23). The service worker stores the page under its full address, `#gha=…` included, and "Delete remembered inputs" on `/privacy/` does not remove it. Known, older than this change, the same on the whole site, and the text stays on the visitor's computer. Reported to the founder; details in [privacy.md](privacy.md).
17. A date without quotes as the whole command, `run: 2026-12-26`: our YAML reader makes a date of it, so `step-missing-action` stays, as today. [M] Decision 19 names yes/no values and numbers only, and nobody has a command like that.
18. **Known gaps from the Build check** (decision 24). No new checks; the verdict names the first four under "Not checked". Each example stands in an otherwise clean workflow. Our validator returns no finding for any of them, so the page shows `No issues found.` [M] GitHub's parser (`@actions/languageservice` 0.3.62, with its switch for background steps on) refuses all of them. [M]

    | Gap | Example | What GitHub's parser says |
    |---|---|---|
    | Broken expression syntax | `if: github.ref = 'x'` | `Unexpected symbol: '='` |
    | | `run: echo ${{ 1 + }}` | `Unexpected symbol: '+'` |
    | Misspelled function | `if: contians(github.ref, 'x')` | `Unrecognized function: 'contians'` |
    | Step id in `wait` or `cancel` that does not exist | `wait: nope`, `cancel: nope` | `Step references unknown step ID 'nope'` |
    | Key or context not allowed in its place | `wait: s` with `if: always()` | `Unexpected value 'if'` |
    | | `shell: bash` beside `uses:` | `Unexpected value 'shell'` |
    | | `if: runner.os == 'Linux'` on a job | `Unrecognized named-value: 'runner'` |
    | Permission level GitHub does not offer | `vulnerability-alerts: write` | `Unexpected value 'write'`: only `read` and `none` are allowed ([cases-names.md](cases-names.md)). The verdict does not name this one |
19. **Two kinds of hostile file still freeze the page, on `main` too (F5 rest and F8). They are described in the private security report,** which stays out of this public repository until they are repaired. Decision 29: only if the founder says yes, and then both together, because "Done means" 4 protects the older findings. On 2026-12-27 the founder said: not now (decision 31).
20. **Low points of the last check. Decision 30: not in this change,** because only a hostile or extremely faulty file gets there. F numbers are in [verify-privacy-security.md](../../qa/verify-privacy-security.md), N1 in [verify-accessibility-speed.md](../../qa/verify-accessibility-speed.md).
    - **F2, rest:** `matrix-var-undeclared` in a job without a matrix does not count towards the 200 drawn findings, because an older finding has the same id. A file of 200 KB draws 5,148 rows and keeps the page busy for about 11 s; `main` takes 2 s and has no such finding.
    - **F9:** the names in one large `env` shared by hundreds of jobs are filtered again for each job. From about 45 KB this takes 2.7 to 2.9 s, on `main` 0.3 to 0.9 s.
    - **F10:** a merge key (`<<`) copies wrong keys into many jobs. A file of 6 KB gives 9,767 findings and costs the engine 1 to 2 s, on `main` 0.1 s; the parser stops at 10,000 merged keys.
    - **F11:** when one job uses the same map as `env` and as a step, a wrong name in its `if:` is missed, in a file of any size. `main` does not check these names at all.
    - **N1:** with 200 or more errors of the new checks, the heading "Warnings" can stand without a row, above a number that also counts hidden errors. Seen with 120 jobs of three mistakes each. New in this change; `main` has no limit and so no such line.
21. **Slow at 200 KB, on `main` too:** tens of thousands of `${{` without an end in one line (about 8 s), and one map, list or job shared by thousands of jobs (over 12 s). Both times are the older checks.

## 12. What must never leave the browser

Measured in [privacy.md](privacy.md) (Tunde): in 44 visits with 4,568 requests, no pasted text left the browser. [M] The rules:

1. **No pasted or typed text in any request, at any time**, analytics included: not in the address, the headers or the body, not coded, not cut off. That covers text taken from the workflow, such as a job name in a finding.
2. **The validator sends no request while somebody types or runs it.** The engine and one language file are loaded once, from our own address, when the page starts. This change adds no `fetch`, no beacon and no analytics event.
   - **Not the same as "no request at all".** The site's usage reports do go out while somebody types, today and after: Google's `tool_engaged` once, and Cloudflare's page view after each change of the address, so after each Enter. They hold no input. [M] To stop them too would be a change to the whole site's reports (privacy.md, "Repairs"), not to this tool.
3. **Our code never hands `location.href`, `location.hash` or the editor's text to `gtag`.** `location.pathname` is allowed.
4. **The address of the page holds the workflow** (`#gha=…`, base64, so readable for anybody). It is written by Ctrl+Enter, "Run now", an example, a loaded snapshot, and by **every plain Enter in the editor**, so for almost everybody who types more than one line. Other keys do not write it. [M] Copy link puts the same address on the clipboard. What follows from that:
   - The text is in the browser history, in a bookmark of the page and in every link the visitor shares.
   - A browser never sends the part after `#` to a server, so our host does not see it. **A script on the page can read it.** Google's and Cloudflare's scripts cut it off before they report. [M] That is their doing, not ours: the same address, handed to Google on purpose, went out with the whole workflow in it. [M] Hence rule 3 and the test.
5. The last input and the snapshots stay in `localStorage`, on the visitor's own machine, as today. So does the offline copy of a page opened from a shared link: section 11, point 16.

**The automatic test.** A browser test in `tests/e2e/`, written by Mia in the next round, because unit tests have no browser. It replaces Google's script with an empty one and records every request with address, headers and body.

- **Steps:** open a `#gha=` link with a marker word in the workflow, type, press Enter and Ctrl+Enter, use Copy link, go to another page. Once with analytics allowed, once refused.
- **It passes when** the marker is in no request and not in `window.dataLayer`: not plain, not URL-encoded, not in base64; and when nothing is requested while typing except usage reports.
- **It must be able to fail:** a control run hands `location.href` to `gtag`, and the test must find it.

It proves our own code. A change in Google's or Cloudflare's script is found only by `check.mjs` in privacy.md, before each release of the tool.

## 13. Done when

- [ ] The seven-mistake file gives seven findings and the six-mistake file six, in all five languages.
- [ ] `cases.test.ts`: all 261 case files give exactly the findings of the two `expected.json` files.
- [ ] `baseline.test.ts`: parts 1 to 3 pass. No finding of today disappears without a condition in section 4, and none changes its text, severity, line or order.
- [ ] The approved repairs work: `$/` on a job; `strategy`, `fail-fast`, `max-parallel`, `include`, `exclude` and their items from an expression; the event `image_version` and the five permission names; `run: true`, `run: false` and a number.
- [ ] No new title, detail or verdict text has a backtick, in any language.
- [ ] The 73 engine tests pass with no expectation changed; `name-checks.test.ts`, `messages.test.ts` and `render.test.ts` pass.
- [ ] Outside the repository: part 2 of section 4 finds nothing unexplained in the starter workflows and the 108 real workflows, docker-library included.
- [ ] `npm run check` has 0 errors; the full test run has no new failure; `npm run build` passes.
- [ ] Built page in Chrome, all five languages, light and dark: seven findings for the seven-mistake file, the verdict in the page's language with `<<` readable, one language file fetched, no request to another address, `[data-cm-fallback]` gone.
- [ ] The browser test of section 12 passes, its control run fails as it should, and `check.mjs` of privacy.md finds no marker on the final build.
- [ ] The search guard reports exactly the 15 planned differences of section 9.
- [ ] Without JavaScript the seeded result shows the findings and the verdict.
- [ ] By keyboard: chip, editor, Ctrl+Enter, Escape, Copy link. At 360px: no sideways scrolling.
- [ ] Decision 28: the shared-map, alias-tree and work tests in `name-checks.test.ts` and `engine.test.ts` pass; in the built page the 8 KB file of F1 and the 0.7 KB file of F5 leave the page usable within about 2 seconds.
- [ ] Weights within the budget, measured in `dist/`: engine at most 16,500 bytes gzip.
