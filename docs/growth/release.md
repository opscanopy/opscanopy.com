# Release: growth, January 2027

For the founder. By Ingrid Solberg (CI/CD & Release), 2027-01-02. Branch `growth/2027-01`, compared with `main` at 3dfb4af. Nothing is committed yet.
**[M]** measured, **[E]** estimate, **[O]** opinion.

**The short way:** fill in your notes (section 2), set the dates, then work through section 3 line by line. Plan about an hour for push, merge and watching. If something breaks, go to section 5 or 6.

All commands are for PowerShell on this computer and start in this folder:

```powershell
Set-Location D:\my-projects\opscanopy.com
```

## 1. What changed

1. **Four new posts in five languages** (20 pages): Let's Encrypt's 64-day certificates, wrong host names, a YAML error and a jq error.
2. **25 older posts corrected**, in every language they have. Two more gained a link.
3. **Certificate decoder:** a renewal check says whether a cron line renews in time, and a table explains what clients say about a wrong host name.
4. **Base64:** reads a whole Kubernetes Secret.
5. **chmod calculator:** shows what a umask does to new files and folders.
6. **Subnet splitter:** writes a Terraform `cidrsubnet()` line for each block.
7. **Small repairs in most tools:** wrong answers that looked right, keyboard, phone and screen reader use, and robustness repairs.
8. **Finding a tool:** the tool search offers the site search when it finds nothing. Lessons link to fitting tools.
9. **Privacy:** pasted files no longer land in the address bar. The privacy page names everything a tool remembers.
10. **Package:** `js-yaml` 4.4.0. Without it, the audit step stops every deploy.

**What stays:** all 613 addresses in the sitemap, all titles and all redirects. The sitemap grows to 635. [M, [search-surface.md](../qa/growth-2027-01/search-surface.md), section 9]

### Commit message

```text
feat: four posts, a renewal check and repairs across the tools

Adds four posts in five languages, a renewal check in the certificate
decoder, Kubernetes Secrets in the Base64 tool, a umask field and
Terraform lines. Corrects 25 older posts and many small tool faults.
Raises js-yaml to 4.4.0.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
```

### Text for the pull request

```markdown
## What a visitor gets

- **Four new posts in five languages:** 64-day certificates, certificate name mismatch,
  "mapping values are not allowed in this context" and "Cannot index array with string".
- **Four additions to tools:** a renewal check and client messages in the certificate decoder,
  whole Kubernetes Secrets in the Base64 tool, umask in the chmod calculator, and Terraform
  `cidrsubnet()` lines in the subnet splitter.
- **25 older posts corrected**, in every language they have. Two more gained a link.
- **Small repairs across the tools:** wrong answers that looked right, keyboard, phone and
  screen reader use, and robustness repairs.

## What stays

- Every address, title and redirect. The sitemap grows from 613 to 635 addresses.
- Everything runs in the browser. Nothing a visitor pastes is sent anywhere.

## Packages

`js-yaml` goes to 4.4.0. Nothing else moves.

## Checks

Unit tests, type check, audit gate, build and the search comparison ran locally, and so did the
browser tests. The reports are in `docs/qa/growth-2027-01/`. Release and rollback:
`docs/growth/release.md`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

## 2. Before shipping

### Save the private files, and make a copy for your notes

```powershell
$safe = 'D:\my-projects\opscanopy-private'
New-Item -ItemType Directory -Force $safe
Copy-Item .nexus, docs\team, docs\plans\gha-validator-follow-up, docs\qa\verify-privacy-security.md, docs\growth\release.md -Destination $safe -Recurse -Force
Get-ChildItem $safe -Force
```

You should see three folders and two files. **Write your notes into the copy** `D:\my-projects\opscanopy-private\release.md`. So they stay out of the public repository and survive a branch switch.

`git switch` leaves the private files alone. `git clean` and `git stash -u` do not: do not use them here.

### Note 1: what Google knows today

Do this before the deploy. Without it, one of the levels in section 6 cannot be used. In [Search Console](https://search.google.com/search-console), paste each full address into the field at the top and press Enter. Copy Google's words. Do not use "Test live URL".

| Address | Date | Indexed? (Google's words) | Last crawl |
|---|---|---|---|
| `https://opscanopy.com/de/` | | | |
| `https://opscanopy.com/es/` | | | |
| `https://opscanopy.com/fr/` | | | |
| `https://opscanopy.com/tools/encoding/` | | | |
| `https://opscanopy.com/tools/kubernetes/` | | | |
| `https://opscanopy.com/tools/networking/` | | | |
| `https://opscanopy.com/tools/observability/` | | | |

### Note 2: the version to go back to

```powershell
curl.exe -s https://opscanopy.com/sw.js | Select-String "const BUILD_ID"
$run = gh run list --workflow deploy.yml --status success --limit 1 --json databaseId --jq '.[0].databaseId'
gh run view $run --log | Select-String "Current Version ID"
```

You should see `const BUILD_ID = 'bf74ec6';` [M, 2 January] and one line with a long version ID.

| Version | BUILD_ID | Cloudflare version ID | Time |
|---|---|---|---|
| **Before this release: the target of a rollback** | `bf74ec6` | | |
| This release (fill in after section 3) | | | |

### Set the real dates

| What | Where | Today |
|---|---|---|
| `pubDate` of the 64-day post | `src/content/blog/{en,de,es,fr,pt-br}/lets-encrypt-64-day-certificates.md`, line 4 | 2027-01-02 |
| `pubDate` of the YAML post | `…/yaml-mapping-values-are-not-allowed.md`, line 4 | 2027-01-01 |
| `pubDate` of the name post | `…/certificate-name-mismatch.md`, line 4 | 2026-12-31 |
| `pubDate` of the jq post | `…/jq-cannot-index-array-with-string.md`, line 4 | 2026-12-30 |
| `updatedDate` of the corrected posts | 106 files in the same five folders | 2027-01-02 |
| The day on the privacy and security pages | `UPDATED_PRIVACY` in `src/i18n/pages/{en,de,es,fr,pt-br}.ts` | 2027-01-02 |

The tests allow one English post a day and no date in the future. So the 64-day post gets the day of the release, and the others get the three days before it. **If you ship on 2 January, skip this.** Otherwise put the day into the first line:

```powershell
$day = '2027-01-04'
$back = @{ 'lets-encrypt-64-day-certificates' = 0; 'yaml-mapping-values-are-not-allowed' = 1; 'certificate-name-mismatch' = 2; 'jq-cannot-index-array-with-string' = 3 }
Get-ChildItem src\content\blog\*\*.md | ForEach-Object {
  $old = [IO.File]::ReadAllText($_.FullName)
  $new = ([regex]'(?m)^updatedDate: 2027-[\d-]+').Replace($old, "updatedDate: $day", 1)
  if ($back.ContainsKey($_.BaseName)) {
    $pub = ([datetime]$day).AddDays(-$back[$_.BaseName]).ToString('yyyy-MM-dd')
    $new = ([regex]'(?m)^pubDate: [\d-]+').Replace($new, "pubDate: $pub", 1)
  }
  if ($new -cne $old) { [IO.File]::WriteAllText($_.FullName, $new); $_.Name }
} | Measure-Object | ForEach-Object { "$($_.Count) files changed" }
Select-String -Path src\content\blog\en\*.md -Pattern '^pubDate: 2027-' | ForEach-Object { "$($_.Filename)  $($_.Line)" }
```

You should see `126 files changed` and the new days. Then the privacy and security pages, in the same window:

```powershell
Get-ChildItem src\i18n\pages\*.ts | ForEach-Object {
  $old = [IO.File]::ReadAllText($_.FullName)
  $new = ([regex]"(?m)^const UPDATED_PRIVACY = '[\d-]+'").Replace($old, "const UPDATED_PRIVACY = '$day'", 1)
  if ($new -cne $old) { [IO.File]::WriteAllText($_.FullName, $new); $_.Name }
} | Measure-Object | ForEach-Object { "$($_.Count) files changed" }
```

You should see `5 files changed`. You can run both again with another day if the release moves.

**The day counts in UTC.** In India a new day starts at 05:30. Before that, the test `blog-dates.test.ts` is red, here and on GitHub.

**Afterwards:**

```powershell
npx vitest run src/lib/blog-dates.test.ts src/lib/blog-translations.test.ts src/lib/blog-cover.test.ts
```

You should see three files passed. Covers and share images hold no date, so they stay. The sitemap takes the new dates from the build in section 3.

### Check two versions in the 64-day post

```powershell
'certbot/certbot', 'acmesh-official/acme.sh' | ForEach-Object { $r = Invoke-RestMethod "https://api.github.com/repos/$_/releases/latest"; "$_  $($r.tag_name)  $($r.published_at)" }
```

On 2 January: Certbot `v5.12.1` and acme.sh `3.1.8`. [M] The post says "Certbot 4.1 and newer" and "acme.sh from 3.1.4", so both fit. **If a number is higher,** read its release notes for a change to the time of renewal. Only then does the table "Which client version do you have?" need a correction, in five languages.

## 3. Ship

**What runs by itself:** a pull request starts only CodeQL, a security scan. The merge starts the workflow "Deploy": install, tests, type check, audit, build, Cloudflare, then the messages to IndexNow, Bing and Google. **No browser tests run there.** So the checks on this computer are the only ones before the merge.

### Commit

1. Are you on the right branch?

   ```powershell
   git branch --show-current
   ```

   `growth/2027-01`

2. Add the files by the list. **Never `git add -A` or `git add .`:** the repository is public, and git does not ignore the private files.

   ```powershell
   git add --pathspec-from-file=docs/growth/release-files.txt
   ```

   Many warnings "LF will be replaced by CRLF" are normal.

3. How many files?

   ```powershell
   git diff --cached --shortstat
   ```

   About `578 files changed`. The number grows by one for each report that is added later.

4. What stays out?

   ```powershell
   git status --short | Where-Object { $_ -notmatch '^[AM]  ' }
   ```

   Exactly these five lines:

   ```
   ?? .nexus/
   ?? bash.exe.stackdump
   ?? docs/plans/gha-validator-follow-up/
   ?? docs/qa/verify-privacy-security.md
   ?? docs/team/
   ```

   Another line means that a file came after the list was made. Look at it, and add it by name if it belongs to the release.

5. Is nothing private in?

   ```powershell
   git diff --cached --name-only | Select-String '^\.nexus/|^docs/team/|gha-validator-follow-up|verify-privacy-security|stackdump'
   ```

   No line at all. If there is one, take it out with `git restore --staged <path>`.

6. Take both texts from this file, then commit:

   ```powershell
   $text = [IO.File]::ReadAllText("$PWD\docs\growth\release.md")
   [IO.File]::WriteAllText("$env:TEMP\growth-commit.txt", [regex]::Match($text, '(?sm)^```text\r?\n(.*?)^```').Groups[1].Value)
   [IO.File]::WriteAllText("$env:TEMP\growth-pr.md", [regex]::Match($text, '(?sm)^```markdown\r?\n(.*?)^```').Groups[1].Value)
   $body = ([IO.File]::ReadAllText("$env:TEMP\growth-commit.txt") -split '\r?\n\r?\n', 2)[1]
   [IO.File]::WriteAllText("$env:TEMP\growth-body.txt", $body)
   git commit -F "$env:TEMP\growth-commit.txt"
   ```

   `[growth/2027-01 …] feat: four posts, a renewal check and repairs across the tools`

### Bring in a newer main

7. The weekly reports may have moved `main`:

   ```powershell
   git fetch origin
   git log --oneline HEAD..origin/main
   ```

   No line: go to step 9. [M: none on 2 January]

8. Only if there were lines:

   ```powershell
   git merge --no-edit origin/main
   ```

   "Merge made by …", and only files in `reports/` are listed.

### Check

Close a running `npm run dev` first. One line at a time:

9. ```powershell
   npx -y npm@10 ci
   ```

   "added … packages" and no `npm error`. Use npm 10, because GitHub does.

10. ```powershell
    npm run test
    ```

    `Test Files  2 failed`. **Only these two may be red on this computer,** because of Windows line endings:
    - `src/lib/cheatsheets.test.ts`: "docker.md: no frontmatter"
    - `src/data/variants/variants.test.ts`: "sitemap filter … drops exactly the noindex URLs"

    A cron test can also run out of time when the computer is busy. Then `npx vitest run src/lib/cron-tester` must pass alone. Anything else: stop.

11. ```powershell
    npm run check
    ```

    `0 errors`

12. ```powershell
    node scripts/audit-gate.mjs
    ```

    `audit-gate: PASS — 0 blocking, 2 allowlisted`

13. ```powershell
    npm run build
    ```

    No error, and `$LASTEXITCODE` is `0`.

14. The search comparison. It builds again, from scratch. Its allowlist **expires on 15 February 2027**:

    ```powershell
    npm run seo:baseline -- origin/main
    npm run seo:diff -- --allow scripts/seo-allow/growth-2027-01.json --report "$env:TEMP\growth-seo.md"
    ```

    `0 must-explain` and `pages 708 → 728`. **About 380 addresses get a new date,** not 129 as in the older report: that one ran before the commit, and tool pages take their date from the commit. [M, counted in a copy]

### Push, merge and watch, in one sitting

**Start only if you have time to merge and watch the deploy within the same hour.** From the push on, everything is public, but the live site is still the old one.

15. ```powershell
    git push -u origin growth/2027-01
    ```

    "branch 'growth/2027-01' set up to track …"

16. ```powershell
    gh pr create --base main --title "feat: four posts, a renewal check and repairs across the tools" --body-file "$env:TEMP\growth-pr.md"
    ```

    The address of the pull request.

17. ```powershell
    gh pr checks --watch
    ```

    "Analyze javascript-typescript" with `pass`. If it says "no checks reported", wait a minute and repeat.

18. Merge as **one** commit. That makes it easy to undo:

    ```powershell
    gh pr merge --squash --subject "feat: four posts, a renewal check and repairs across the tools" --body-file "$env:TEMP\growth-body.txt"
    ```

    "Squashed and merged pull request"

19. Watch the deploy:

    ```powershell
    $sha = gh pr view growth/2027-01 --json mergeCommit --jq '.mergeCommit.oid'
    $run = gh run list --workflow deploy.yml --commit $sha --json databaseId --jq '.[0].databaseId'
    gh run watch $run --exit-status
    ```

    Every step has a check mark. The last two deploys took about three minutes. [M] If `$run` is empty, wait a minute and repeat the second line.

20. Is the new build live?

    ```powershell
    curl.exe -s https://opscanopy.com/sw.js | Select-String "const BUILD_ID"
    $sha.Substring(0, 7)
    gh run view $run --log | Select-String "Current Version ID"
    ```

    The first two show the same seven characters. **Only this proves the deploy.** Note the number and the version ID in the second row of note 2, and the day of the release.

## 4. After the deploy

### Pages

```powershell
$site = 'https://opscanopy.com'
$posts = 'lets-encrypt-64-day-certificates', 'certificate-name-mismatch', 'yaml-mapping-values-are-not-allowed', 'jq-cannot-index-array-with-string'
foreach ($l in '', 'de/', 'es/', 'fr/', 'pt-br/') { foreach ($p in $posts) {
  $html = (curl.exe -s -w "`n%{http_code}" "$site/${l}blog/$p/") -join "`n"
  $closed = $html -match '<meta name="robots"[^>]*noindex'
  $own = $html.Contains("<link rel=""canonical"" href=""https://opscanopy.com/${l}blog/$p/""")
  "$($html.Substring($html.Length - 3))  closed: $closed  own address: $own  /${l}blog/$p/"
} }
([regex]::Matches((curl.exe -s "$site/sitemap-0.xml") -join '', '<loc>')).Count
```

You should see 20 times `200  closed: False  own address: True`, then `635`.

### Tools

Open a private browser window, so that no old input comes back.

| Page | Do this | You should see |
|---|---|---|
| [Certificate decoder](https://opscanopy.com/certificate-decoder/#renewal-check) | In the renewal check: issued on 15 April 2027, cron line `0 3 1,15 */3 * root certbot renew --force-renewal -q` | 90 days: in time. 64 days: too late. 45 days: too late |
| [Base64](https://opscanopy.com/base64-encoder-decoder/) | Choose the example "Kubernetes Secret" | "Secret shop-db", with hidden values and a "Show" button for each |
| [chmod calculator](https://opscanopy.com/chmod-calculator/) | Type `027` into the umask field | "new files 640 · new directories 750" |
| [Subnet splitter](https://opscanopy.com/subnet-splitter/) | Nothing, the example is there | `cidrsubnet("10.0.0.0/24", 2, 1)` under `10.0.0.64/26` |

### Ask Google to index

The workflow already tells IndexNow, Bing and Google about the changes. In Search Console, inspect each address and press **Request indexing**. It allows about ten a day, so this is one day:

| Order | Address | Why |
|---|---|---|
| 1 | `https://opscanopy.com/blog/lets-encrypt-64-day-certificates/` | Its date is 10 February |
| 2 | `https://opscanopy.com/blog/certificate-name-mismatch/` | New |
| 3 | `https://opscanopy.com/blog/yaml-mapping-values-are-not-allowed/` | New |
| 4 | `https://opscanopy.com/blog/jq-cannot-index-array-with-string/` | New |
| 5 | `https://opscanopy.com/github-actions-validator/` | Google does not know it yet ([report](../../reports/gsc/2026-12-31.md)) |
| 6 | `https://opscanopy.com/base64-encoder-decoder/` | The same, and it has an addition |
| 7 | `https://opscanopy.com/systemd-unit-validator/` | The same |
| 8 | `https://opscanopy.com/prometheus-relabel-tester/` | The same |
| 9 | `https://opscanopy.com/slugify/` | The same |
| 10 | `https://opscanopy.com/url-encoder-decoder/` | The same |

Skip a page that Google already shows as indexed. The next day, if you like: certificate decoder, JSON/YAML converter and jq playground.

## 5. If a step turns red

**A red step before "Deploy to Cloudflare" leaves the live site as it was.** So there is no hurry.

| What you see | What to do |
|---|---|
| `git add`: "pathspec … did not match any files" | A file of the list is gone. Nothing was added. Ask why it is gone, then take its line out of the list |
| `npm ci`: EPERM or EBUSY | A program holds the folder. Close `npm run dev` and the editor's terminal, then repeat |
| `npm run build` stops with a message from Pagefind | `npm ci` sometimes leaves out the search indexer without an error, once in four installs in the rehearsal. Nothing was published. Here: repeat step 9. On GitHub: `gh run rerun $run --failed` |
| `npm ci`: "Missing: … from lock file" | Run `npx -y npm@10 install --package-lock-only`, then repeat. Commit the lockfile |
| Test `blog-dates` | A date is in the future in UTC. Wait until 05:30 or set the day again |
| A cron test, only a time limit, on GitHub | `gh run rerun $run --failed` |
| Any other test, type check or build | Stop. Do not merge. Send the first error to the team |
| Audit: `BLOCKING`, a new advisory | It can appear without any change of ours. Raise that package in its own small pull request, then deploy again |
| **Audit: "expired on 2027-02-10"** | See below |
| `seo:diff`: exit 1 | The report in `$env:TEMP\growth-seo.md` names the page. Stop and ask Marta Kowalczyk |
| `seo:diff`: exit 2 | The allowlist has expired (15 February) |
| CodeQL on the pull request | Read the finding before you merge. It does not stop the merge by itself |
| Red **after** "Deploy to Cloudflare" | The new site is live. Check `BUILD_ID`, then `gh run rerun $run --failed` |

**Remember 10 February 2027.** Two exceptions for the package `domutils` end that day. **From 11 February (UTC) the audit step stops every deploy, a rollback with `git revert` too.** Look before then:

```powershell
npm view svgo version dependencies.css-select
```

`css-select` 7 or later: update, and remove both entries from `scripts/audit-allowlist.json`. Still `^6`: check that the reason in that file is still true, then set a new date, at most 45 days ahead. Both need their own small pull request.

## 6. Roll back

### When

From [search-ranking.md](../qa/growth-2027-01/search-ranking.md), section 5, by Rafael Monteiro. Compare with the first weekly report whose window starts after the release; for a release on 4 January that is the one of 6 February. [O] You decide.

**Today's figures, to compare with.** Window of 28 November to 26 December 2026, from section 11 of [REPORT.md](REPORT.md), which also says what to expect.

| Figure | Today |
|---|---|
| Clicks from Google | 5 |
| Impressions in Google | 12 (never under 11 in 23 reports) |
| Average position | 20.3 |
| Visits from Bing, and from ChatGPT | 57 and 21 |
| Indexed in the weekly sample | 1 of 21, the home page |

**Watch two dates that nearly meet.** The report of 6 February is made on Monday, 8 February. From 11 February the audit step blocks way (b). So deal with the two `domutils` exceptions **before 8 February** (section 5), and both ways stay open when you read the figures.

| Sign | What to do |
|---|---|
| The site or many pages do not load, right after the deploy | **(a) at once**, then (b) |
| The home page is no longer indexed, and a second check the next day confirms it | **Go back,** then look for the cause |
| One tool gives wrong answers or does not load | Repair or take back **only that tool** |
| A command in a new post does harm | Take that post back at once |
| `/de/`, `/es/`, `/fr/` or one of the four `/tools/…/` pages was indexed before (note 1) and is not in two checks a week apart | Look for the cause, no rollback |
| Under 5 impressions in a full window, or Bing and ChatGPT together under 39 visits in two reports that do not overlap | Look for the cause, no rollback |
| The new posts bring no visitors | Nothing. Look again after 90 days |
| A corrected post loses its place | Never back to the old text, because it was wrong |

### Which way

| | (a) Cloudflare | (b) `git revert` |
|---|---|---|
| What it undoes | Only what visitors see. The release is still on `main`, so **the next deploy brings it back** | The release on `main`, and then the live site |
| How fast | No build, no checks | All checks and a deploy |
| After 10 February | Works | Blocked until the exceptions are renewed |
| Tested | **No.** It would change the live site | Yes, in a copy. Not the push and the merge |

In a hurry: (a), then (b). Otherwise (b) alone.

### (a) Fast: the previous version in Cloudflare

In the dashboard: [Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages), choose `opscanopy`, then **Deployments**. Find the version ID from the first row of note 2, open the three dots on its right and choose **Rollback**.

Or in PowerShell, with the ID from note 2:

```powershell
$version = 'VERSION-ID'
npx wrangler rollback $version --message "Roll back the January release"
```

If it asks you to log in: `npx wrangler login`. Always give the version. Cloudflare keeps the [100 newest](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/) and says that [static files belong to a version](https://developers.cloudflare.com/workers/static-assets/). I found no page that names a rollback for a site without a script, as ours is.

### (b) Clean: take the commit back

The release is one commit on `main`, so it can be undone alone. Later commits stay.

1. ```powershell
   git fetch origin
   git switch -c revert/growth-2027-01 origin/main
   git log --oneline -15
   ```

   Find "feat: four posts, a renewal check …". If git refuses to switch, a file has changes: save it in the private folder first.

2. Put its number in place of `COMMIT`:

   ```powershell
   $change = 'COMMIT'
   git revert --no-commit $change
   ```

   If git says "is a merge but no -m option was given", use `git revert --no-commit -m 1 $change`.

3. **Keep the packages and the documents:**

   ```powershell
   git restore --source=HEAD --staged --worktree -- package.json package-lock.json docs reports
   git commit -m "revert: take back the January release" -m "Reason: <the sign from section 6>"
   git show --name-only --format= HEAD | Select-String '^package'
   ```

   The last line shows nothing. **Without the first line, `js-yaml` 4.3.2 comes back and the audit step blocks the rollback.**

4. Run steps 9 to 13 of section 3. Then:

   ```powershell
   git push -u origin revert/growth-2027-01
   gh pr create --base main --title "revert: take back the January release" --body "See docs/growth/release.md, section 6."
   gh pr checks --watch
   gh pr merge --squash
   ```

5. Watch it as in steps 19 and 20, with `revert/growth-2027-01` in the first line of step 19.

To ship again later, revert this revert.

### Did it work?

| Check | After (a) | After (b) |
|---|---|---|
| `BUILD_ID`, as in step 20 | `bf74ec6` | A new one: the first seven characters of the revert on `main` |
| The page loop of section 4 | 20 times `404`, then `613` | The same |
| The certificate decoder | No renewal check | The same |

**What happens to the 22 new addresses:** the 20 post pages answer 404. The tag pages `/blog/tag/tls/` and `/blog/tag/yaml/` existed before; they stay online and are closed to Google again. Links to the new posts from other websites lead to the 404 page.

**Visitors need to do nothing.** The service worker carries the `BUILD_ID`. It renews itself at the next visit and deletes the old copies. A page that is already open needs one reload.

## 7. What I ran, and what I only read

| Ran, and where | Only read or checked for syntax |
|---|---|
| The file list: with a temporary index, and again with `git add` in a copy. The project's own index did not change | `git push`, `gh pr create`, `gh pr checks`, `gh pr merge`, `gh run watch`, `gh run rerun` |
| The date command, in a copy, with two different days: 126 files, only the date lines | `npx wrangler rollback` (its help page, version 4.147.0) and the dashboard steps |
| Commit, squash, revert and "revert the revert", in a copy. The revert gives the code of 3dfb4af with the new packages | The merge of a newer `main`: there is none today |
| On that reverted copy: the audit gate passes; of 2,103 tests around YAML only the two known ones are red | – (Sofia Lindqvist ran the whole suite, type check and build of the reverted state: all pass) |
| The page loop: on the local build of today (20 times 200, 635) and on the live site (404 and 613) | The steps in Search Console |
| The four tool checks: in a browser on the local build | The same on the live site |
| The checks of `BUILD_ID`, version ID and client versions, and the safe copy | |

Sofia Lindqvist ran section 3 up to the build on a fresh Linux copy: **PASS**, see [release-rehearsal.md](../qa/growth-2027-01/release-rehearsal.md).
