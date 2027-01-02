> **The release of January 2027 is described in [docs/growth/release.md](growth/release.md).** This file describes the release of December 2026.

# Release: the GitHub Actions validator, made right

For the founder. By Camila Duarte (Growth Marketer), 2026-12-27. Branch `fix/github-actions-validator`, compared with `main` at 9925d96. Nothing is committed.
**[M]** measured, **[E]** estimate, **[O]** opinion.

## 1. In short

A visitor who pastes a workflow with a misspelled key, runner, name or time zone, or an action without a version, now gets a finding with the line and a fix. Until now the validator said "No issues found." to a file with seven such mistakes. [M] Valid workflows with GitHub's newer step forms are no longer called broken. Every result says what was checked and what was not, in the language of the page.

## 2. What changed

### New findings

I ran each example through the old and the new validator. The old one found nothing in any of them. [M]

| Mistake | Example | Level |
|---|---|---|
| A key GitHub does not have | `working-dir: app` instead of `working-directory` | Error |
| The same, further inside | `branch: [main]` under `on: push:` | Error |
| An action without a version | `uses: actions/checkout` | Error |
| An unknown first name in an expression | `${{ githb.ref }}` | Error |
| A misspelled GitHub runner | `runs-on: ubuntu-latst` | Warning |
| An unknown name in the `github`, `runner`, `job` or `strategy` context | `${{ github.evnt.name }}` | Warning |
| A step id that the job does not have | `${{ steps.nope.outputs.x }}` | Warning |
| A matrix name in a job without a matrix | `${{ matrix.os }}` | Warning |
| A schedule time zone that does not exist | `timezone: Amercia/New_York` | Warning |

The file with seven mistakes now gives seven findings, and the one with six gives six. [M] Both are in the tests: [seven-mistakes.yml](../src/lib/gha-validator/fixtures/cases-names/seven-mistakes.yml), [six-mistakes.yml](../src/lib/gha-validator/fixtures/cases-names/six-mistakes.yml).

### The verdict

Two lines now stand under every result, clean or not. Only a file that cannot be read, or a check that stopped early, does not get them.

- **Checked:** YAML syntax; trigger names; workflow, job and step keys; misspelled GitHub runner names in runs-on; missing action versions; context, step and matrix names in expressions; schedule time zones; common security mistakes.
- **Not checked:** shell code in run steps; the inputs of actions; expression syntax and function names; whether a key or context is allowed in its place; step ids in wait and cancel; YAML merge keys (<<); whether actions, secrets and variables exist; whether the workflow succeeds when it runs.

### Newer step forms

- `parallel`, `background`, `wait`, `wait-all` and `cancel` are accepted. The old validator called steps with `parallel`, `wait`, `wait-all` or `cancel` an error. [M]
- Steps inside `parallel:` now get the same security checks as all others. Example: `uses: some-org/tool@v1` in a group is now reported as not pinned. [M]

### False errors that are gone

All tested with the old and the new validator. [M]

- `run: true`
- `uses: $/.github/workflows/x.yml` on a job
- `strategy`, `fail-fast`, `max-parallel`, `include` or `exclude` that come from an expression
- the event `image_version` and five newer permission names, such as `code-quality`
- `matrix.OS` when the matrix says `os`, and the plain text `matrix.json` in a command

In 108 real workflows, 257 false findings are gone. There are 70 new findings, none of them a false alarm. [M] Sources: [verify-tests.md](qa/verify-tests.md) and [spec.md](plans/gha-validator-2026-12/spec.md).

### Page texts and languages

- **Corrected:** seven FAQ answers, two how-it-works steps, the severity labels, several paragraphs and the code samples. Example: "Does my workflow ever leave my browser?" now says "Not unless you share it", because a copied link holds the whole workflow. The full list is in [search-surface.md](qa/search-surface.md).
- **Languages:** the new findings, the verdict and the page texts are in English, German, Spanish, French and Portuguese. The older findings stay English everywhere, so a translated page can show both.

### Limit of 200

The page draws at most 200 of the new findings, so that a hostile file cannot freeze it that way. The summary still counts all, and one line says how many are not shown. Older findings are always drawn. Findings about matrix names do not count towards the limit.

### Cost

The page is 8.8 to 9.1 KB heavier when compressed, or 2.3 to 2.4%. [M, [verify.md](qa/verify.md)]

### What did not change

- **Addresses, titles, descriptions, headings, FAQ questions and language links:** no difference on 708 pages. [M, [second check](qa/search-surface-second-check.md)]
- **Security findings:** every correct one keeps its text, level, line and order. [M, [verify-tests.md](qa/verify-tests.md)]
- **`/changelog/`** needs no edit: it builds its list from the tool data and the git dates ([changelog.astro](../src/pages/changelog.astro)), so the new date appears after the commit.

## 3. Text for the pull request

**Title:** `fix(gha-validator): find wrong keys, names, versions and time zones`

**Description:**

```markdown
The validator called a workflow with seven mistakes clean, and valid workflows with
GitHub's newer step forms broken. Both are now right, judged by GitHub's docs and schema.

- New findings: unknown keys, misspelled runners, actions without a version, unknown
  context, step and matrix names, unknown schedule time zones.
- `parallel`, `background`, `wait`, `wait-all` and `cancel` are accepted, and steps
  under `parallel:` get the security checks.
- The result says what was checked and what was not, in all five languages.
- Unchanged: addresses, titles, headings, FAQ questions, correct existing findings.

Checks: 926 validator tests pass, type check has 0 errors, and the search guard shows
only the 15 planned changes. Details: `docs/release.md`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

## 4. Known limits

**What the validator does not check.** The "Not checked" line names most of it. These mistakes give no finding [M]:

- `if: contians(github.ref, 'x')`, a misspelled function
- `wait: nope`, a step id that does not exist. The old validator called every `wait` step an error, so it reported this one for the wrong reason
- `fetch-dept: 0`, a misspelled input of an action
- `os: [ubuntu-latst]`, a misspelled runner inside a matrix
- `runs-on: ubuntu-20.04`, a runner GitHub has retired
- `vulnerability-alerts: write`, a level GitHub does not offer. The old validator reported it, but only because it did not know the name. The verdict does not name this one

More are in [spec.md](plans/gha-validator-2026-12/spec.md), section 11.

**Hostile files.** Somebody can build a file of 0.6 to 8 KB on purpose that hangs the reader's own tab for over 20 seconds. `main` has the same fault, and no data leaves the browser. [M, [verify-privacy-security.md](qa/verify-privacy-security.md)] You decided on 2026-12-27 to repair this later. The files that show it are in [gha-validator-follow-up](plans/gha-validator-follow-up/). Neither that folder nor the security report is published until the repair, so on GitHub these links lead nowhere (section 6).

**What nobody tested:**

- the live site
- Firefox and Safari
- real phones
- real screen readers
- a run on GitHub's own servers

A build made after the commit was tested in throwaway copies by Priya Nair and Marta Kowalczyk: 708 pages, only the 15 planned differences, and new dates on exactly the 17 addresses named in section 6. [M]

## 5. Before you ship

**Write down what Google knows about these nine addresses.** Without this note, the most important sign in section 8 cannot be used. Do it:

- **before the package update ships**, not only before this change. A deploy tells IndexNow and Bing about changed pages by itself, and Google gets the sitemap when its newest date has moved. The package update moves no date, the validator release does. Notes taken before both are safe either way [O];
- **before you press "Request indexing"**, for the same reason.

**Steps for each address** ([Google's help page](https://support.google.com/webmasters/answer/9012289?hl=en)):

1. Open [Search Console](https://search.google.com/search-console) and choose the property `opscanopy.com`.
2. Paste the full address, such as `https://opscanopy.com/de/`, into the search field at the top and press Enter.
3. **Indexed?** Open "Page indexing" and copy the status and the reason word for word.
4. **Last crawl** and **Google-selected canonical** are in the same section. If they are missing, write "none".
5. Do not use "Test live URL" for this table: it shows the page of today, not what Google has stored.

| Address | Last known from our reports [M] | Date of your check | Indexed? (Google's words) | Last crawl | Canonical chosen by Google |
|---|---|---|---|---|---|
| `/` | "Submitted and indexed", crawled 2026-12-14 ([report](../reports/seo/2026-12-19.md), line 33) | | | | |
| `/de/` | In no report | | | | |
| `/es/` | In no report | | | | |
| `/fr/` | In no report | | | | |
| `/github-actions-validator/` | "URL is unknown to Google", never crawled ([report](../reports/gsc/2026-12-24.md), line 47) | | | | |
| `/de/github-actions-validator/` | In no report | | | | |
| `/es/github-actions-validator/` | In no report | | | | |
| `/fr/github-actions-validator/` | In no report | | | | |
| `/pt-br/github-actions-validator/` | In no report | | | | |

**Two more notes:**

| What | Where | Your note |
|---|---|---|
| Errors in structured data on the five validator pages, or "none" | The same result in Search Console, under the detected items. It can be empty for a page Google does not know | |
| The build that is live just before this release | `BUILD_ID` in [sw.js](https://opscanopy.com/sw.js). On 2026-12-27 it is `0768423` [M]; the package update will change it | |

## 6. How to ship

By Ingrid Solberg (CI/CD & Release), 2026-12-27. **There are two releases: first the package update, then the validator.** Without the first, the audit step stops every deploy. Do them one at a time, so that each can be rolled back alone.

I checked the file lists, paths and command syntax. I did not run the commands that change something. Whether both changes work together is in [release-combined.md](qa/release-combined.md), by Sofia Lindqvist. **Read its result first, and ship only if it says PASS.**

All commands are for PowerShell on this computer. You need the GitHub command line tool: `gh auth status` should say "Logged in". The same steps work with the buttons on github.com.

### What runs when

| When | What runs by itself |
|---|---|
| Pull request opened | **Only CodeQL**, a security scan of the code. No tests, no type check, no build |
| Merge to `main` | CodeQL again, and the workflow "Deploy": install, tests, type check, audit, build, deploy to Cloudflare, then the messages to IndexNow and Bing, the sitemap to Google if its newest date has moved, and a check that search engines can reach the site |
| Never | The browser tests |

So the checks you run on this computer are the only ones before the merge. **You do not submit anything to a search engine yourself.** If a step before "Deploy to Cloudflare" fails, the live site stays as it was.

### Step 0. Before anything ships

1. Fill in both tables of section 5. On 2026-12-27 the live build was `0768423`. Check it again:

   ```powershell
   curl.exe -s https://opscanopy.com/sw.js | Select-String "const BUILD_ID"
   ```

   You should see `const BUILD_ID = '0768423';`.

2. Copy the files that stay private to a safe place:

   ```powershell
   Set-Location D:\my-projects\opscanopy.com
   $safe = 'D:\my-projects\opscanopy-private'
   New-Item -ItemType Directory -Force $safe
   Copy-Item docs\plans\gha-validator-follow-up, docs\qa\verify-privacy-security.md -Destination $safe -Recurse -Force
   Get-ChildItem $safe
   ```

   You should see the folder and the file.

**What stays out of both commits.** The repository is public, and git does not ignore these files. So never use `git add -A` or `git add .`.

| Path | Why |
|---|---|
| `docs/plans/gha-validator-follow-up/`, `docs/qa/verify-privacy-security.md` | They describe a fault that is not repaired yet. They stay on your computer until it is |
| `.nexus/`, `docs/team/` | The team's own working files |
| `bash.exe.stackdump` | A crash file. You can delete it |

**How not to lose them:** `git switch` leaves such files alone. `git clean`, `git stash -u`, `git worktree remove --force` and deleting a project folder by hand do not.

### Step 1. The package update

1. Look at the change and commit it:

   ```powershell
   Set-Location D:\my-projects\opscanopy-packages
   git branch --show-current
   git add CLAUDE.md package.json package-lock.json scripts/audit-allowlist.json docs/qa/package-update-2026-12.md
   git status --short
   git commit -m "fix(deps): clear the high and critical security advisories" -m "Moves vite, undici, zod and parse5 to repaired versions. Two advisories in domutils have no usable repair yet and are allowed until 2027-02-10." -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
   ```

   You should see the branch `chore/security-updates-2026-12`, then five lines: four with `M`, one with `A`, none with `??`.

2. Push it and open the pull request. The first two lines take the description from this file:

   ```powershell
   $text = [IO.File]::ReadAllText('D:\my-projects\opscanopy.com\docs\release.md')
   [IO.File]::WriteAllText("$env:TEMP\pr-packages.md", [regex]::Matches($text, '(?sm)^```markdown\r?\n(.*?)^```')[1].Groups[1].Value)
   git push -u origin chore/security-updates-2026-12
   gh pr create --base main --title "fix(deps): clear the high and critical security advisories" --body-file "$env:TEMP\pr-packages.md"
   ```

   You should see the address of the pull request. Its description:

```markdown
The audit step of the deploy workflow is red: nine high or critical advisories in packages
that build the site. Until they are cleared, nothing can be deployed.

- Seven are repaired: `vite` 8.3.7, `undici` 8.12.2, `zod` 4.6.6 and `parse5` 8.1.1.
- Two in `domutils` have no version that `svgo` accepts. They are allowed until 2027-02-10,
  with the reason in `scripts/audit-allowlist.json`.
- Astro and TypeScript do not move. No address, title or visible text changes.

No visitor was at risk: these packages run only on the build computer.
Details and checks: `docs/qa/package-update-2026-12.md`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

3. Wait for CodeQL, then merge. **Use the squash form,** because it makes one commit that is easy to undo:

   ```powershell
   gh pr checks --watch
   gh pr merge --squash
   ```

   You should see "Analyze javascript-typescript" with `pass`, then "Squashed and merged". If it says "no checks reported", wait a minute and repeat.

4. Watch the deploy:

   ```powershell
   $sha = gh pr view --json mergeCommit --jq '.mergeCommit.oid'
   gh run list --commit $sha
   $run = gh run list --workflow deploy.yml --commit $sha --json databaseId --jq '.[0].databaseId'
   gh run watch $run --exit-status
   ```

   The second line should list "Deploy" and "CodeQL"; if it is empty, wait a minute and start again at the first line. At the end every step has a check mark. The workflow is stopped after 20 minutes at the latest.

5. Check the live site and take your notes:

   ```powershell
   curl.exe -s https://opscanopy.com/sw.js | Select-String "const BUILD_ID"
   $sha.Substring(0, 7)
   gh run view $run --log | Select-String "Current Version ID"
   ```

   The first two should show the same seven characters. The third shows Cloudflare's name for this version. **Write both into the table below: this is the build a rollback goes back to.**

| Release | `BUILD_ID` | Commit on `main` (`$sha`) | Cloudflare version ID | Date |
|---|---|---|---|---|
| Package update, **the target of a rollback** | | | | |
| Validator | | | | |

**Do not start step 2 before the package update is live.**

### Step 2. The validator

1. **Check that no committed file explains the open fault.** Three places in `docs/plans/gha-validator-2026-12/` were shortened for this on 2026-12-27: decision 29 in `brief.md`, and in `spec.md` the table in section 8 and point 19 in section 11.

   ```powershell
   Set-Location D:\my-projects\opscanopy.com
   git branch --show-current
   Select-String -Path docs\plans\gha-validator-2026-12\brief.md, docs\plans\gha-validator-2026-12\spec.md -Pattern 'private security report'
   ```

   You should see the branch `fix/github-actions-validator`, one line from `brief.md` and two from `spec.md`. **If you see fewer, the text has not been shortened yet.** Have that done first. To ship without waiting, take the `#` away from the `git reset` line below; some links in the other documents then lead nowhere.

2. Add the files by name and look at the result:

   ```powershell
   $files = @(
     'CLAUDE.md', 'CONTRIBUTING.md'
     'docs/release.md'
     'docs/plans/gha-validator-2026-12'
     'docs/qa/release-combined.md', 'docs/qa/search-surface.md', 'docs/qa/search-surface-second-check.md'
     'docs/qa/verify.md', 'docs/qa/verify-accessibility-speed.md', 'docs/qa/verify-tests.md'
     'reports/seo-surface/2026-12-24-gha-validator-2026-12.md'
     'scripts/seo-allow/gha-validator-2026-12.json'
     'src/components/GhaValidatorPlayground.astro', 'src/components/gha-validator-verdict.css'
     'src/data/tool-faqs/en.ts', 'src/data/tool-faqs/de.ts', 'src/data/tool-faqs/es.ts'
     'src/data/tool-faqs/fr.ts', 'src/data/tool-faqs/pt-br.ts'
     'src/lib/gha-validator'
     'src/pages/github-actions-validator.astro', 'src/pages/de/github-actions-validator.astro'
     'src/pages/es/github-actions-validator.astro', 'src/pages/fr/github-actions-validator.astro'
     'src/pages/pt-br/github-actions-validator.astro'
     'tests/e2e/j9-gha-privacy.spec.ts', 'tests/e2e/j10-gha-names-language.spec.ts', 'tests/e2e/j11-gha-keyboard.spec.ts'
   )
   git add -- $files
   # git reset -q -- docs/plans/gha-validator-2026-12/brief.md docs/plans/gha-validator-2026-12/spec.md
   (git diff --cached --name-only | Measure-Object).Count
   git status --short | Select-String '^\?\?|^.M'
   ```

   You should see `585` (`583` without `brief.md` and `spec.md`), and below that only these five lines:

   ```text
   ?? .nexus/
   ?? bash.exe.stackdump
   ?? docs/plans/gha-validator-follow-up/
   ?? docs/qa/verify-privacy-security.md
   ?? docs/team/
   ```

   Warnings that LF will be replaced by CRLF are harmless.

3. Commit, and bring in what is new on `main` (the package update, and perhaps a weekly report):

   ```powershell
   git commit -m "fix(gha-validator): find wrong keys, names, versions and time zones" -m "The validator called a workflow with seven mistakes clean, and valid workflows with newer step forms broken. Details: docs/release.md" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
   git fetch origin
   git merge --no-edit origin/main
   ```

   You should see "Merge made by …", without a conflict. Both changes touch `CLAUDE.md`, in different places; I tried that merge on copies.

4. Install the new packages and run the three gates and the build. Stop a running `npm run dev` first. One line at a time:

   ```powershell
   npx -y npm@10 ci
   npm run test
   npm run check
   node scripts/audit-gate.mjs
   npm run build
   ```

   | Command | What you should see |
   |---|---|
   | `npx -y npm@10 ci` | "added … packages", no `npm error` |
   | `npm run test` | **On this computer it ends red, on `main` too.** Allowed are only: `cheatsheets.test.ts` cannot load ("docker.md: no frontmatter"), the sitemap filter in `variants.test.ts`, and, on a busy computer, tests with a time limit in `src/lib/cron-tester`, `src/lib/systemd-lint` and `src/lib/grafana-dashboard-validator`. Run such a file alone, for example `npx vitest run src/lib/systemd-lint`; if it passes, go on. Any other failure: stop |
   | `npm run check` | "0 errors", "0 warnings" |
   | `node scripts/audit-gate.mjs` | "PASS — 0 blocking, 2 allowlisted" |
   | `npm run build` | Ends without an error, 708 pages |

5. Compare with the new `main`. The old record of `main` was made before the package update, so make a new one. Both lines together take about 15 minutes:

   ```powershell
   node scripts/seo-surface-diff.mjs --baseline-build origin/main
   node scripts/seo-surface-diff.mjs --allow scripts/seo-allow/gha-validator-2026-12.json --report "$env:TEMP\seo-after-commit.md"
   ```

   You should see "0 must-explain, 15 allowed" and pages 708 → 708. **New dates are expected now:** 17 addresses, which are the five validator pages, the five homepages, the five `/tools/` pages, `/tools/ci-cd/` and `/changelog/`. The rule file expires on 2027-01-26; after that day the command ends with an error.

6. Push, and open the pull request with the text of section 3:

   ```powershell
   $text = [IO.File]::ReadAllText("$PWD\docs\release.md")
   [IO.File]::WriteAllText("$env:TEMP\pr-validator.md", [regex]::Matches($text, '(?sm)^```markdown\r?\n(.*?)^```')[0].Groups[1].Value)
   git push -u origin fix/github-actions-validator
   gh pr create --base main --title "fix(gha-validator): find wrong keys, names, versions and time zones" --body-file "$env:TEMP\pr-validator.md"
   ```

7. Repeat points 3 to 5 of step 1 in this folder: wait, merge with `--squash`, watch, compare `BUILD_ID`. Fill in the second row of the table.

8. Check the five live pages:

   ```powershell
   foreach ($l in '', 'de/', 'es/', 'fr/', 'pt-br/') {
     $url = "https://opscanopy.com/${l}github-actions-validator/"
     $html = (curl.exe -s -w "`nSTATUS=%{http_code}" $url) -join "`n"
     $status = [regex]::Match($html, 'STATUS=(\d+)').Groups[1].Value
     $canonical = [regex]::Match($html, '<link rel="canonical" href="([^"]+)"').Groups[1].Value
     "$status  noindex: $($html -match 'noindex')  canonical right: $($canonical -eq $url)  $url"
   }
   ```

   You should see five lines with `200`, `noindex: False` and `canonical right: True`. Anything else is the first sign in section 8.

9. Try the tool on all five pages. The first line copies the file with seven mistakes, the second opens the pages:

   ```powershell
   Get-Content -Raw src\lib\gha-validator\fixtures\cases-names\seven-mistakes.yml | Set-Clipboard
   foreach ($l in '', 'de/', 'es/', 'fr/', 'pt-br/') { Start-Process "https://opscanopy.com/${l}github-actions-validator/" }
   ```

   Click into the editor on each page, press Ctrl+A and Ctrl+V. You should see **"3 errors · 4 warnings"** and, below the findings, the two lines "Checked" and "Not checked" in the language of the page. If you see "No issues", reload once: the browser may still hold the old page.

### If the workflow turns red

| Failed step | Is the new site live? | What to do |
|---|---|---|
| **Test**, and the only failures are time limits in `src/lib/cron-tester`, `src/lib/systemd-lint` or `src/lib/grafana-dashboard-validator` ("Test timed out in …", or "expected … to be less than …") | No | The build computer was slow. Run it again: `gh run rerun $run --failed`, then `gh run watch $run --exit-status`. Red a second time: stop and ask the Tech Lead |
| **Test**, any other failure | No | Stop. Do not run it again and hope |
| **Audit production dependencies** | No | A new advisory has been published, or an exception has expired. Repair that first; it has nothing to do with this change |
| Any other step before "Deploy to Cloudflare" | No | Read the message: `gh run view $run --log-failed` |
| "Deploy to Cloudflare" | Perhaps | Check `BUILD_ID` |
| A step after it | **Yes** | No reason to roll back. Check `BUILD_ID` and read the message |

### Afterwards

- **Ask Google to index the validator page.** Do this once the table of section 5 is filled in and the validator is live: in Search Console, paste `https://opscanopy.com/github-actions-validator/` into the search field and press "Request indexing". Google does not know this page today, and no workflow can do it for you.
- **Save your notes.** The second row of the table is only on your computer. This does not start a deploy:

  ```powershell
  Set-Location D:\my-projects\opscanopy.com
  git fetch origin
  git switch -c docs/release-notes origin/main
  git add docs/release.md
  git commit -m "docs(release): note the live builds"
  git push -u origin docs/release-notes
  gh pr create --base main --title "docs(release): note the live builds" --body "Fills in the table in section 6."
  gh pr merge --squash
  ```

- **Remove the package folder,** if you like. Git refuses when something in it is not committed; do not force it:

  ```powershell
  Set-Location D:\my-projects\opscanopy.com
  git -C D:/my-projects/opscanopy-packages status --short
  git worktree remove D:/my-projects/opscanopy-packages
  ```

  The second line should print nothing.
- **Optional: publish the two private items.** I advise against it until the fault is repaired. On a branch of its own, with a pull request as above; it does not start a deploy:

  ```powershell
  git add -- docs/plans/gha-validator-follow-up docs/qa/verify-privacy-security.md
  ```

- **Before 11 February 2027,** look at the two `domutils` exceptions. See section 7.

## 7. How to roll back

By Ingrid Solberg, 2026-12-27. **When:** the table "When to roll back" in section 8 decides.

**Which build is the target?** The one **after the package update and before the validator**: the first row of the table in section 6. **Not `0768423`,** which is older than the package update.

**The package update stays.** Without it the audit step blocks every deploy, the rollback by revert included.

Do (a) if visitors must be helped now. Then always do (b): after (a) the validator change is still on `main`, so **the next push that starts a deploy publishes it again.** If there is no hurry, (b) alone is enough.

### (a) Fast: the previous version in Cloudflare

**Not tested.** It needs your Cloudflare account, and trying it would change the live site.

Cloudflare's documentation says that static files belong to a version, also when no Worker script runs, and that a rollback sends all traffic to the chosen version. The 100 newest versions are always kept. Read on 2026-12-27: [Rollbacks](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/), [Static Assets](https://developers.cloudflare.com/workers/static-assets/). I found no page that speaks of a rollback for a site without a script by name.

**In the dashboard:**

1. Open [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages) and choose `opscanopy`.
2. Open **Deployments** and find the version ID from the first row of the table in section 6.
3. Open the menu with three dots on its right and choose **Rollback**.

**Or in PowerShell:**

```powershell
Set-Location D:\my-projects\opscanopy.com
npx wrangler deployments list
$version = 'VERSION-ID'
npx wrangler rollback $version --message "Roll back the validator"
```

Put the version ID from the table in place of `VERSION-ID`. The second line shows the last deployments with their time and version. If wrangler asks you to log in, use `npx wrangler login`. Always give the version: without it, wrangler takes the one before the newest, which may be a different one.

### (b) Lasting: take the change back on `main`

1. Make a branch from the newest `main`:

   ```powershell
   Set-Location D:\my-projects\opscanopy.com
   git status --short
   git fetch origin
   git switch -c revert/github-actions-validator origin/main
   git log --oneline -15
   ```

   The second line should show only the private files of section 6. **If it also shows `docs/release.md`, those are your notes, and point 3 would erase them.** Copy the file to `D:\my-projects\opscanopy-private` first, then run `git restore docs/release.md`.

   In the last list, find the validator's commit; it is also in the second row of the table.

2. Take it back. **Use only one of the two forms:**

   ```powershell
   $change = 'COMMIT'
   git revert --no-commit $change
   ```

   This is the form for a **squash commit**, as section 6 makes it. The next one is for a **merge commit**, titled "Merge pull request …":

   ```powershell
   $change = 'COMMIT'
   git revert --no-commit -m 1 $change
   ```

   Put the commit in place of `COMMIT`.

   If git says "is a merge but no -m option was given", you need the second form. The second form also works on a squash commit, with the same result.

3. Keep the documents, this file included, and commit:

   ```powershell
   git restore --source=HEAD --staged --worktree -- docs reports
   git commit -m "revert: take back the GitHub Actions validator change" -m "Reason: <the sign from section 8>"
   git show --stat HEAD
   ```

   You should see only files of the validator, its pages, FAQ texts and tests, `CLAUDE.md`, `CONTRIBUTING.md` and `scripts/seo-allow/`. **Not** `package.json`, `package-lock.json` or `scripts/audit-allowlist.json`. I tried both forms and the `restore` in a throwaway repository, not in this one.

4. Run the gates as in section 6, step 2, point 4. Then:

   ```powershell
   git push -u origin revert/github-actions-validator
   gh pr create --base main --title "revert: GitHub Actions validator" --body "Takes back the validator change. The package update stays. See docs/release.md, section 7."
   gh pr checks --watch
   gh pr merge --squash
   ```

5. Watch the deploy as in section 6, step 1, point 4. IndexNow, Bing and Google are told by the workflow.

To ship the validator again later, revert this revert.

### Did it work?

| Check | After (a) | After (b) |
|---|---|---|
| `BUILD_ID` in [sw.js](https://opscanopy.com/sw.js) | Exactly the first row of the table in section 6 | **A new one:** the first seven characters of the revert's commit on `main` |
| The file with seven mistakes, pasted in a private browser window | "No issues", and no line "Checked" | The same |
| The five pages, with the loop from section 6, step 2, point 8 | Five times `200`, `False`, `True` | The same |

After (a) the change can need a few minutes to reach every place. A page that was already open can miss files, so reload it.

### Undo the package update alone

- **Before the validator is live:** use (a) with the version that was live before it, `0768423`.
- **After it:** no older version in Cloudflare has the validator without the package update. Repairing the one package that causes trouble is better than going back.
- **In git:** as in (b), with the commit of the first row and the branch name `revert/security-updates-2026-12`, then `npx -y npm@10 ci`. **The audit step is then red with nine advisories, so the workflow does not deploy it.** `npm run deploy` from this computer would go around all the gates. Only you can decide that, and only in an emergency.

### Mind the date: 10 February 2027

The two exceptions for `domutils` expire on 2027-02-10. **From 11 February (UTC) every deploy through the workflow is blocked, a rollback by revert too.** Only (a) still works then.

This is close to the comparison in section 8: after a release on 28 December, the first report comes on 1 February, and a second check one week later on 8 February. A later release moves both past the date. [E]

**So look at the exceptions on the day of the first comparison, and in any case before 11 February:**

```powershell
node scripts/audit-gate.mjs
npm view svgo version dependencies.css-select
```

- **The second line shows `css-select` 7 or later:** update, and remove both entries from `scripts/audit-allowlist.json`.
- **It still shows `^6`:** check that the reason in the file is still true, then set a new date, at most 45 days ahead.

Either way it needs its own small pull request. More in [package-update-2026-12.md](qa/package-update-2026-12.md), which arrives in this folder with the package update.

## 8. What to compare in four weeks

**The five validator pages have no impressions in Google today**, and had none in any of the 22 weekly reports from 2026-07-24 to 2026-12-19. [M] So clicks cannot show harm there. Only the live page and Google's index can.

### The figures before the release

From Search Console, through our weekly reports. Collected by Rafael Monteiro ([source](qa/search-surface-second-check.md)); I checked each one against its report. All [M]. Each cell: impressions · clicks · position.

| Report | Window | `/` | `/fr/` | `/de/` | `/es/` | Five validator pages |
|---|---|---|---|---|---|---|
| [2026-11-28](../reports/seo/2026-11-28.md) | 10-31 to 11-28 | 12 · 0 · 33.7 | 7 · 0 · 3.1 | 6 · 1 · 3.5 | 5 · 0 · 3 | none |
| [2026-12-05](../reports/seo/2026-12-05.md) | 11-07 to 12-05 | 15 · 2 · 31.5 | 8 · 1 · 2.9 | 5 · 0 · 4 | 5 · 0 · 3 | none |
| [2026-12-13](../reports/seo/2026-12-13.md) | 11-15 to 12-13 | 12 · 2 · 36.7 | 5 · 1 · 3.4 | 2 · 0 · 4 | 2 · 0 · 3 | none |
| [2026-12-19](../reports/seo/2026-12-19.md) | 11-21 to 12-19 | 9 · 2 · 26.8 | 4 · 1 · 3.8 | 1 · 0 · 4 | 1 · 0 · 3 | none |
| Lowest and highest impressions in all 22 reports | | 9 to 47 | 1 to 8 | 1 to 9 | 1 to 9 | none |

Do not add the rows up: the windows overlap, so one click can stand in all four.

### Which report, and when

- **Clicks and impressions:** the first report in `reports/seo/` whose window starts after the day of the release. It appears on a Monday, 31 to 37 days after the release. [E, from the usual weekly rhythm] Example: after a release on 28 December, use `2027-01-30.md`, made on 1 February.
- **Google's index:** on the same day, fill in the table of section 5 again. Our reports cover only two of the nine addresses: `/` in `reports/seo/`, and the English validator page in `reports/gsc/`.

### When to roll back

Rafael's proposal, which I support. [O] You decide.

| Sign | Pages | What to do |
|---|---|---|
| The page does not answer with 200, tells Google not to list it (`noindex`), or names another address as canonical | Five validator pages, right after the release | **Roll back** if it is not repaired the same day |
| Indexed before the release, and not indexed in two checks one week apart | All nine | **Roll back.** For `/`, `/de/`, `/es/` and `/fr/`, look for another cause first: this change does not touch their content |
| A new error in structured data in Search Console | Five validator pages | **Repair.** Roll back only if that is not possible |
| `/` without a click, or `/de/`, `/es/` or `/fr/` without an impression, in two windows that do not overlap | The four homepages | **Look into it**, no rollback |
| Somebody reports that a valid workflow is called broken (my addition) | Five validator pages | **Look into it** and repair the rule |
| Still no impressions | Five validator pages | **Nothing.** That is the state of today |

**Why clicks do not decide:** the numbers are too small and move without a release. `/` had no clicks in three reports in a row (2026-11-14, 11-21 and 11-28) and two in the next, with no release in between. [M]

**The gap in this:** Google does not know the English validator page. If your table shows the other four as not indexed too, the second sign cannot fire for the validator.

### Signs of success

All [O]. This change makes the tool right; it is not expected to bring visitors by itself.

- Google lists the English validator page as indexed. Today it does not know the page.
- One of the five validator pages gets its first impression.
- Nobody reports a valid workflow that is called broken.

## 9. Follow-ups outside this change

- **Hostile files** that still hang the reader's tab, plus five low points that also need a hostile or very faulty file (decisions 29 and 30 in the [brief](plans/gha-validator-2026-12/brief.md); files in [gha-validator-follow-up](plans/gha-validator-follow-up/)).
- **The article linked from the validator page** ([github-actions-security-misconfigurations.md](../src/content/blog/en/github-actions-security-misconfigurations.md), decision 26): line 89 dates the tj-actions attack to March 2024, but it was [March 2025](https://github.com/advisories/GHSA-mrrh-fwg8-r2c3); line 86 labels a commit v44.5.7 that belongs to v45.0.5 to v45.0.9; the samples at lines 55 and 63 are not valid YAML. The four translations have the same faults, one line higher. [M]
- **Nine older browser tests** always fail, on `main` too, so a real failure is easy to miss ([verify-tests.md](qa/verify-tests.md), "Known failures").
- **"GitHub schedules are always UTC"** is out of date on three cron pages, `every-minute`, `every-30-minutes` and `every-day-at-midnight` ([cron.ts](../src/data/variants/cron.ts), lines 66, 218 and 303), and in [the time-zone post](../src/content/blog/en/github-actions-cron-timezone-utc.md). GitHub has had a `timezone` field [since March 2026](https://github.blog/changelog/2026-03-26-github-actions-late-march-2026-updates).
- **The offline cache** keeps a workflow opened from a shared link, even after "Delete remembered inputs". It stays on the visitor's computer (decision 23; [privacy.md](plans/gha-validator-2026-12/privacy.md)).
