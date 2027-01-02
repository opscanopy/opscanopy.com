# Search safety: growth, January 2027

**Result: PASS.** Marta Kowalczyk, Technical SEO Specialist, 2 January 2027. Branch `growth/2027-01`, nothing committed.

- The last cold build ends with **0 unexplained differences, 0 unused rules, exit 0** [M]. 708 pages became 728.
- All 613 old sitemap addresses still exist and are still in the sitemap. 23 are new: 20 posts and 3 tag pages.
- The 17 lost-link points: the GitHub Actions security post lost no English page. Eight translated posts now link to their own language. The rest were places in automatic lists.
- I added 15 sentences and 6 links on existing words in 21 post files. No template, list or date was changed for it.
- 129 addresses have a new date in this build. On the day of the commit it will be **379 of 613** (simulated).
- No dead internal link, no broken structured data, no change to `robots.txt`, `_redirects` or the rules in `_headers`.
- Open: the real dates exist only after the commit. What Google does with them can only be seen later.

> **The numbers in this summary and in sections 1 to 8 are from the first finished build. Section 9 has the final ones: 22 new addresses, 635 in the sitemap, 748 allowed differences.** (Added by Daniel Brooks after Priya Nair's check.)
>
> Planned changes of headings also removed a few link targets inside posts: two in `/blog/github-actions-cron-timezone-utc/` and one in each language of the if-condition post. No link of ours used them. A link from outside with such a target opens the post at its top.

Marks: **[M]** measured, **[E]** estimate, **[O]** opinion. "Brief" is `docs/plans/growth-2027-01/brief.md`.

## 1. Lost internal links

The number is the count of pages that link to the address. It includes the language menu, so each other language counts as one page.

### Causes [M]

| Post | Live | Before my work | Now | What was lost |
|---|---:|---:|---:|---|
| `github-actions-security-misconfigurations` (en) | 22 | 14 | 16 | Real text links, but wrong ones: `common-gitlab-ci-mistakes` and `github-actions-workflow-not-triggering-filters` in de, es, fr and pt-br linked to the **English** post. They now link to their own language. |
| The same post in de, es, fr and pt-br | 11 | 12 | 13 | Nothing. It gains what the English post loses. |
| `terraform-forces-replacement` (de, es, fr, pt-br) | 17 | 12 | 13 | Only places under "Related posts". The jq post and `learn-devops-in-90-days` now link from their text. |
| `github-actions-if-condition-always-true` (de, es, fr, pt-br) | 12 | 10 | 11 | Only places under "Related posts". It had no link from a text in its own language. Now it has two. |
| `convert-docker-run-to-compose` (de, es, fr, pt-br) | 9 | 8 | 8 | One place under "Related posts". The link from the text of `docker-run-vs-compose` stays. |
| `how-to-read-cidr-notation` (de, es, fr, pt-br) | 9 | 8 | 8 | One place under "Related posts". The link from the text of the private address post stays. |

"Related posts" shows three posts with the same tags, newest first (`src/i18n/blog.ts`, `getRelatedPosts`). Four new posts push older ones out.

### Repairs

| Post | Languages | Added | Links to |
|---|---|---|---|
| `common-gitlab-ci-mistakes` | 5 | "If a GitHub job runs although its condition looks false, read why an `if:` can always be true." | if-condition post |
| `github-actions-workflow-not-triggering-filters` | 5 | "With `${{ }}`, put the whole condition inside the braces, or the `if:` is always true." | if-condition post |
| `learn-devops-in-90-days` | 5 | "Read every plan before you apply it: `# forces replacement` means that a resource is destroyed and created again." | Terraform post |
| `validate-gitlab-ci-yml` | 5 | Link on the words "security issues" | Security post |
| `test-github-actions-locally` | English only | Link on the words "security mistakes" | Security post |

- **Security post:** three English posts linked to it from their text, now five do. I did not restore the count of 22. That would mean sending German, Spanish, French and Portuguese readers to an English page again.
- **If-condition post:** its Portuguese version is on the brief's list of pages Google has shown (section 6, number 13). That is why it got two links.
- **Docker and CIDR posts:** harmless, no repair. Neither has impressions in the weekly reports in the repository. Each keeps its link from a text.
- **No new `updatedDate` for a link.** All five posts already had 2 January 2027 from their corrections.

## 2. Rules

The list now has 78 rules. It had 75.

| Rule | What was wrong | What I did |
|---|---|---|
| #64, dates of 25 posts | It looked for `2027-01-02` at the end of the value. The sitemap writes `2027-01-02T00:00:00.000Z`, so it never matched. | Corrected. It is now #65 and matches 101 addresses. Its reason named a wrong date for one post, also corrected. |
| #74, dates of the privacy and security pages | These pages take their date from git. Nothing is committed, so the build still shows the old date. | Removed. Section 3 names the dates that come with the commit. |

New rules: the security post (at most 6 links fewer), the Docker and CIDR posts in four languages (at most 1), the date of `unable-to-get-local-issuer-certificate`, and one heading (section 4). Every limit equals the measured value. There is no blanket rule.

## 3. New dates

### In this build: 129 [M]

| Kind | Number | Reason |
|---|---:|---|
| Posts | 106 | 26 in English, 20 in each other language. 101 belong to the 25 posts the brief lists (section 7, "Changed dates"). 5 are `unable-to-get-local-issuer-certificate`. |
| Tag pages | 13 | They take the date of their newest post: ci-cd, containers, cron, debugging, developer-experience, devops, docker, github-actions, linux, networking, observability, prometheus, security. |
| Blog lists | 5 | Same reason, one per language. |
| Home pages | 5 | Same reason, one per language. |

`unable-to-get-local-issuer-certificate` is not in the brief's list of dates. Aoife decided it (`content-aoife.md`): the post gained a fact of its own, next to its new link. I left it.

### On the day of the commit: 379 [M, simulated]

I ran the site's own date scripts outside the repository, with 2 January as the git date of every changed file. A later commit gives the git-dated pages that later day. No address loses its date.

| Added by the commit | Number | Addresses |
|---|---:|---|
| Tools | 185 | 37 tools in five languages. Not: `reverse-dns-ptr`, `hash-generator`, `case-converter`, `data-size-converter`, `llm-vram-calculator` |
| Info pages | 25 | `/about/`, `/contact/`, `/privacy/`, `/security/`, `/terms/` in five languages |
| Tool categories | 13 | All of `/tools/<category>/` |
| Course days | 11 | 10, 24, 27, 30, 32, 33, 47, 50, 69, 71, 76 |
| Learn | 8 | `/learn/`, `/learn/roadmaps/` and the six roadmaps |
| Tool lists | 5 | `/tools/` in five languages |
| Course pages | 2 | `/mission-90/`, `/mission-90/job-ready/` |
| Changelog | 1 | `/changelog/` |
| **Sum** | **250** | 129 + 250 = 379 |

- **35 of the 379 show the same text as before** (dates not counted). They are `/about/` and `/contact/` in five languages, `/tools/` in five languages and its 13 categories, four roadmaps (aws, docker, kubernetes, linux), the tag pages containers and docker, and the changelog. They share a source file with a changed page, or list changed tools. This is how the date rule works, not a new fault.
- **119 addresses change a little and keep their date.** Examples: a line of contact under a tool, a new place under "Related posts", a command shown as code. Course day 5 and two guides carry a fixed date in their own file. That is right: these are not new texts [O].

## 4. All differences

### Allowed by a rule: 756 [M]

| Kind | Number | Example | Reason | Place |
|---|---:|---|---|---|
| Hidden elements | 301 | The line "Snapshot saved" | Status lines on tool pages. 5 are the line "Search the whole site" on `/tools/` | Brief 7, "Hidden and shared text"; spec section 4 |
| Dates of posts | 106 | `/blog/reading-promql/` | Section 3 | Brief 7, "Changed dates" |
| Words | 100 | If-condition post, 1800 to 1593 | 90 are limits on corrected posts. 5 are the if-condition post, whose false passages are gone. 5 are the privacy page | Brief section 3; `texts.md` section 3 |
| FAQ data | 86 | `/jwt-decoder/` | F1 to F21, the count of systemd names, `/mission-90/` | Brief 7, "FAQ answers" |
| Links | 40 | "Wrong result? Tell us…" | P9, P11, P12 | Brief 7, "Changed links" |
| Links to an address | 29 | `chmod-command-linux`, 42 to 36 | Section 1, and three posts that leave the lists of newest posts | Section 1 |
| New pages | 20 | `/de/blog/certificate-name-mismatch/` | Four posts in five languages | Brief 7, "New addresses" |
| Step data | 15 | `/systemd-unit-validator/` | P10, P14, P19, P20 | Brief 7, "Structured data" |
| Tag pages open to search | 15 | `/blog/tag/tls/` | 3 pages, 5 differences each: robots, sitemap, site search and two blocks of site data | Brief 7, "New addresses" |
| Author link | 12 | `/blog/` | The author link of the new posts in the lists | Brief 7, "New addresses" |
| Descriptions | 10 | `/blog/github-actions-cron-timezone-utc/` | 3 posts from the brief. 7 tag pages that count their posts | Brief 7, "Three descriptions"; `decisions.md` |
| Sharing descriptions | 10 | The same pages | Follow the description | The same |
| Headings | 8 | See below | See below | See below |
| Article data | 3 | The same three posts | Repeats the description | Brief 7, "Structured data" |
| Watched link text | 1 | The link to `/mission-90/` | P6 | Brief section 2 |

### Without a rule: 633 [M]

**The guard's report shows only the first 200 groups.** 31 of 231 groups are missing there, all about words. I computed the full list with the guard's own functions and read that.

| Kind | Number | What it is | Verdict |
|---|---:|---|---|
| Words | 398 | Nearly all grow. The largest growth is `/certificate-decoder/` with 27 to 30 percent. 11 pages lose 1 to 11 words: `/mission-90/` 11 (P6), `/learn/` 1 (P6), nine others 1 to 5 because a shorter title stands in a list | Planned |
| Links | 133 | New links from the brief, and places in automatic lists. The only text links that changed their target are the eight in section 1 and one GitHub address that moved | Planned |
| Hidden elements | 34 | Posts: one per code block added or removed (if-condition post 5 fewer). Lists: three per new post. Roadmap: two per new lesson, 11 lessons (P5). `env-example-drift` in four languages: one more related post | Harmless |
| Dates | 23 | The lists in section 3 | Planned |
| New in the sitemap | 20 | The new posts | Planned |
| Headings | 12 | `/blog/` in five languages and 7 tag pages gain the titles of new posts. None is lost | Planned |
| Links to an address | 11 | Each loses 10 percent or less: if-condition post in four languages, `kubernetes-service-has-no-endpoints` in four languages, and in English cron time zone 30 to 27, test locally 14 to 13, `unable-to-get…` 16 to 15. All are places in lists | Harmless |
| Assistant files | 2 | `llms.txt` names the new posts and the three new descriptions. `llms-full.txt` also carries the corrected texts | Planned |

### Changed headings

Eight existing pages have a changed section heading. All have a rule [M].

- **Planned in the brief:** the if-condition post in five languages ("stays" instead of "vanishes"), two headings in the cron time zone post, one on `/mission-90/`.
- **Not planned, explained:** `/blog/debug-alertmanager-routing/`, "the alerts labels" became "the alert’s labels". It corrects the spelling in a post that was corrected anyway. I kept it and gave it a rule. No internal link used the old anchor.

## 5. New addresses: 23

| Post | Languages | Date |
|---|---|---|
| `/blog/certificate-name-mismatch/` | en, de, es, fr, pt-br | 31 December 2026 |
| `/blog/jq-cannot-index-array-with-string/` | en, de, es, fr, pt-br | 30 December 2026 |
| `/blog/lets-encrypt-64-day-certificates/` | en, de, es, fr, pt-br | 2 January 2027 |
| `/blog/yaml-mapping-values-are-not-allowed/` | en, de, es, fr, pt-br | 1 January 2027 |

The other languages use the same last part, for example `/de/blog/certificate-name-mismatch/`. Three pages existed before and are new in the sitemap: `/blog/tag/certificates/`, `/blog/tag/tls/`, `/blog/tag/yaml/`.

## 6. My own check of the built site

My script reads the HTML itself and does not use the guard's page reader. All results [M].

| Check | Result |
|---|---|
| Old addresses | 613 of 613 exist and are in the sitemap. It now has 636 |
| robots and noindex | Changed on the three tag pages only, as planned. Pages with noindex: 95 before, 92 now. No page is both noindex and in the sitemap |
| Canonical | Every page open to search names itself |
| Language links | The 20 new pages name all five languages and x-default (English). On the whole site every link is returned and none leads to a missing page |
| Titles of the 20 new pages | 49 to 60 characters. Unique within each language. The YAML title is the same in en, de, es and pt-br, because it is the error message itself. The language links tell these pages apart, so I see no harm [O] |
| Descriptions of the 20 | 144 to 160 characters, all unique |
| Structured data | 3133 blocks, all readable. No block lost or gained a field |
| The 20 new posts | Article data complete, the picture exists, title and description match the page, no date in the future |
| FAQ and steps | 2766 FAQ answers and 915 steps compared with the visible text, typography and code marks aside. 5 steps on `/mission-90/setup/` differ. They are the same on the live version and not part of this goal |
| Redirects, robots | `_redirects` and `robots.txt` are the same as live. `_headers` differs only in the script hashes that each build writes |
| Assistant files and RSS | `llms.txt`, `llms-full.txt` and `rss.xml` name all four new posts |
| Internal links | 134,899 links followed, 9,517 of them with an anchor. None is dead |

Two other pairs of pages share a title: `/contact/` with `/fr/contact/`, and the GitLab validator in Spanish with Portuguese. No title of an existing page changed.

## 7. Last run of the guard

`npm run seo:diff -- --allow scripts/seo-allow/growth-2027-01.json`, 2 January 2027, 07:57 to 08:00, cold build:

```
seo-surface: 0 must-explain, 756 allowed, 633 informational; 129 URL(s) re-dated; pages 708 → 728
  re-dated: 129 URL(s) (LOUD: > 50)
  timing: candidate build 137.5 s
  timing: extract + diff 14.7 s (708 + 728 pages)
  timing: total 152.2 s
  report: reports/seo-surface/2026-12-31-growth-2027-01.md
exit 0
```

Unused rules: 0. The report's file name carries the date of the last commit, not today's.

Tests after the edits: `blog-translations`, `blog-dates`, `rehype-blog-thumb` and `seo-surface-diff`, 229 passed.

## 8. Not checked, and open

- **The real dates.** They come from git and exist only after the commit. Section 3 is a simulation.
- **Google.** Whether it indexes the new pages, and how it treats 379 new dates, can only be seen after the release. I ran no script that talks to an outside service.
- **Structured data in Google's own test tool.** It needs a public address.
- **External links.** I did not open them.
- **The translations.** The added sentences in de, es, fr and pt-br are mine. Nobody else has read them yet.
- **Any later change to `src/`** makes this result out of date. Then the guard must run again.

## 9. After this check: last text corrections, 2 January 2027 (Daniel Brooks)

Rafael Monteiro and the three reviewers of the texts asked for small corrections. They are in, and the guard ran again on a cold build of the final state:

```text
seo-surface: 0 must-explain, 748 allowed, 629 informational; 129 URL(s) re-dated; pages 708 → 728
exit 0
```

No unused rule. These numbers replace the ones above. `npm run check`: 0 errors. All unit tests: 12,968 of 12,970 pass; red are the two known ones.

| Change | Effect on search |
|---|---|
| The tag `certificates` is gone from the name mismatch post and the 64-day post, five languages | `/blog/tag/certificates/` keeps its two posts and stays closed to Google, as on the live site. It would have been a copy of `/blog/tag/tls/`. The allowlist no longer names it |
| Sitemap | **635 addresses: all 613 old ones and 22 new ones**, the 20 posts and the tag pages `tls` and `yaml` (compared line by line) |
| Cron tester page, GitLab page, FAQ of the certificate decoder, five languages; 64-day post, CVE post, five languages; IPv6 post; Linux guide | Single sentences or cells. No title, description, heading or address |
| The sentences Marta Kowalczyk added in four languages | Read by me. They say what the English says |
