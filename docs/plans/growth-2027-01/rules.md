# Growth, January 2027: rules for everybody

By Daniel Brooks (Product Manager), 2027-01-01. Branch `growth/2027-01`, made from `origin/main` 3dfb4af. The live site is build `bf74ec6`, which has the same pages.

## The lanes

| Lane | What the founder gets | Shared files and their one owner |
|---|---|---|
| 1. The site | A ranked list of what is missing, weak or broken; the clear and small points repaired | Header, footer, `src/styles/global.css`, `src/i18n/`: Mia Torres |
| 2. Blog | Outdated posts updated, three new posts | `src/content/blog/`: one writer for each post. `scripts/blog-hero-icons.mjs` and the cover generator: Daniel Okafor |
| 3. Existing tools | Small faults repaired with a test that failed first; larger ones listed with an estimate | `src/data/tools.ts`, `src/lib/ip-core.ts`, `src/components/playground/`: Rohan Deshmukh. `src/data/tool-faqs/`: Julien Moreau |
| 4. New tools | Five proposals in an order, nothing built | No code |
| 5. Openings (since round 2, by the founder's order) | One ranked list of what brings the most visitors for the least work: new tools, repairs, new and refreshed articles, features nobody else has | `docs/growth/opportunities.md`: Zanele Dlamini, and nobody else |

`CLAUDE.md`, `package.json` and the lockfile: nobody, unless Daniel Brooks gives it to one person. In the build stage one person owns each tool folder.

## Always

1. Work in `D:\my-projects\opscanopy.com` on branch `growth/2027-01`. **No commit, stash, branch switch, push, pull request or deploy.** Everything stays uncommitted.
2. Never run `deploy`, `versions:upload`, `indexnow`, `bing:submit`, `gsc:sync`, `gsc:inspect`, `devto:sync` or `syndicate`. Do not post, comment or sign up anywhere. Reading public pages is fine.
3. Leave `.env` files and `.secrets/` alone.
4. Nothing a visitor pastes may leave the browser. That holds for every change and every proposal.
5. **The repository is public.** If you find a new security fault, do not write it into any file. Put it in your reply to Daniel Brooks only, under the heading "Security".
6. Titles, descriptions, canonical addresses, structured data, sitemap and redirects of existing pages stay as they are, unless the brief lists the change with its reason.
7. Do not touch `.nexus/`, `docs/team/` or `bash.exe.stackdump`. Write only the files your task names.
8. Ten people share one computer. One headless browser each, one heavy command at a time, temporary files in your own folder outside the repository. Do not stop processes you did not start.
9. In every browser run on the live site or a build, block `googletagmanager.com`, `google-analytics.com` and `cloudflareinsights.com`, and use a fresh profile, because tools restore the last input.

## The limits every proposal must fit (the founder, 2027-01-01)

Fully static pages on Cloudflare Static Assets, every tool running in the browser. **No server, API, backend, database, account or paid service, and nothing a visitor pastes leaves the browser.** An idea that needs one of these is listed as out of reach, with the reason. It is not recommended.

Every proposal states what it costs against these limits:

| Cost | What to compare with |
|---|---|
| Download | Measured, compressed size. Largest today: the token counter's `o200k_base` about 1.03 MB and `cl100k_base` about 440 KB, loaded only on first use; jq about 324 KB. Cloudflare allows 25 MiB for each file |
| Build time | One English tool page also means four translated pages |
| Translations | Each tool ships in English, German, Spanish, French and Brazilian Portuguese: the page and its FAQ in `src/data/tool-faqs/` |
| Upkeep | What ages: versions, field lists, prices, vendor rules. Say who must look, and how often |
| Checks | Type check, tests, audit gate, footer, sitemap, search guard, the security rules in `public/_headers` (`connect-src 'self'`, no framing) |

**The ranking is visitors gained for each hour this team really spends.** The five tool proposals and the three new posts come from the top of Zanele Dlamini's list, and `docs/growth/REPORT.md` says so.

## The research of December 2026

It is on the local branch `research/2026-12` and was made on 2026-12-25 to 26, on the build before the validator repair. Read it with `git show research/2026-12:docs/research/site-audit.md`, and the same for `keywords.md`, `competitors.md`, `traffic.md` and `opportunities.md`. **Do not repeat what still holds: refer to its number (B4, S1, rank 24).** Say where it is out of date. Do not copy those files into this branch.

Known to have changed since: the GitHub Actions validator was repaired (B1, B2 and the verdict, rank 2), the packages were updated, and there are two newer reports (`reports/seo/2026-12-26.md`, `reports/gsc/2026-12-31.md`).

## How to write a finding

One row for each: number, page or tool, exact input or steps, what happens, what should happen, proof (the real program, an RFC or the vendor's page, with link and date), cause as `file:line` if you found it, severity (High: a wrong result or a broken task; Medium: confusing or missing in a common task; Low), size (**S** under half a day, **M** one to two days, **L** more), and one proposed repair. Mark **[M]** measured, **[E]** estimate, **[O]** opinion. Never invent a figure. Start each file with a summary of at most ten lines, in plain words.
