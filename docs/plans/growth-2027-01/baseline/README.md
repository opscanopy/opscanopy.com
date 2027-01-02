# Baseline: the site before the growth changes

By Rafael Monteiro (Search Rank Analyst), 2027-01-01. Everything here is measured [M] unless marked [E] or [O].

## Summary

- The record is made from commit `3dfb4af` (`origin/main`), built cold by the repository's own guard.
- **708 built pages, 613 addresses in the sitemap.** Each has one row in [addresses.tsv](addresses.tsv).
- No address is missing or doubled. No page that may be indexed lacks a title, description or canonical address.
- **The live site is the same:** ten pages compared, no difference. The live sitemap has the same 613 addresses and dates.
- A page sends 197 to 367 KB at the start, compressed. Fonts are 140 to 155 KB of that on every page. The list is in [page-weight.tsv](page-weight.tsv).
- The guard keeps its own copy in a temporary folder. If Windows empties it, one command builds it again.

## How the baseline was made

| | |
|---|---|
| Commit | `3dfb4afcd613eca8a18bbb9ca5e217529364a482` |
| Built | 2027-01-01, 08:15:41 to 08:20:35 UTC |
| Command | `npm run seo:baseline -- 3dfb4af`, exit code 0. There is no local branch `main`, so use the commit |
| Build | 260.3 seconds, reported cold: old content store moved aside, a new one written, `[content] Synced content` in the log |
| Packages | `package-lock.json` unchanged, so the installed packages were used. Their versions match the lockfile |
| Kept in | `%TEMP%\opscanopy-seo\.seo-baseline\3dfb4afcd613eca8a18bbb9ca5e217529364a482\` with `dist`, `surface.json`, `meta.json` |
| Log | `%TEMP%\opscanopy-seo\.seo-baseline\build-3dfb4afcd613.log` |
| Node | 24.16.0 on Windows 11 |

## What is in it

"Built / in the sitemap":

| Page type | English | German | Spanish | French | Portuguese | All |
|---|---|---|---|---|---|---|
| Home | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 | 5 / 5 |
| Tool list `/tools/` | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 | 5 / 5 |
| Tool category | 13 / 13 | – | – | – | – | 13 / 13 |
| Tool | 42 / 42 | 42 / 42 | 42 / 42 | 42 / 42 | 42 / 42 | 210 / 210 |
| Number page (subnet, chmod, cron, LLM memory) | 68 / 35 | 4 / 0 | 1 / 0 | 4 / 0 | 4 / 0 | 81 / 35 |
| Blog list | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 | 1 / 1 | 5 / 5 |
| Post | 36 / 36 | 30 / 30 | 30 / 30 | 30 / 30 | 30 / 30 | 156 / 156 |
| Blog tag | 45 / 13 | – | – | – | – | 45 / 13 |
| Learn and guides | 24 / 24 | – | – | – | – | 24 / 24 |
| Mission 90 | 105 / 104 | – | – | – | – | 105 / 104 |
| Practice tests | 20 / 12 | – | – | – | – | 20 / 12 |
| Changelog | 1 / 1 | – | – | – | – | 1 / 1 |
| Information, cheat sheets, search, offline | 12 / 10 | 6 / 5 | 6 / 5 | 6 / 5 | 6 / 5 | 36 / 30 |
| Error pages 404 and 500 | 2 / 0 | – | – | – | – | 2 / 0 |
| **All** | **371 / 293** | **85 / 80** | **82 / 80** | **85 / 80** | **85 / 80** | **708 / 613** |

The 95 pages outside the sitemap are exactly the 95 pages marked `noindex`. In `addresses.tsv` tools and number pages are both called `tool`, because the guard names them so; number pages have one more part in the address.

**Columns of `addresses.tsv`** (tab-separated, UTF-8, one line per page): address, in the sitemap, language, page type, title, description, canonical address, language links as `language=address`, x-default, robots value, first heading, types of structured data, sitemap date. An empty field means that the page does not have it. An empty robots value means "may be indexed".

**Good to know before comparing:**
- 172 indexable pages have no language links. They exist in English only.
- 35 sitemap addresses have no date, and had none before: the number pages.
- Two titles appear twice, each in two languages: "Contact · OpsCanopy" and "Validar gitlab-ci.yml online — Linter de GitLab CI".

**Other files search engines and assistants read.** First 16 characters of the SHA-256, after changing Windows line ends to `\n`:

| File | SHA-256 | Bytes |
|---|---|---|
| `robots.txt` | `c84259538f64f938` | 1,903 |
| `_redirects` | `142c9ef056af42d0` | 4,350 |
| `sitemap-index.xml` | `f07010474f1b7ef5` | 227 |
| `sitemap-0.xml` | `b13d9ff269b4b5d2` | 309,919 |
| `rss.xml` | `720120270c1c925b` | 24,878 |
| `llms.txt` | `1da2c17248038053` | 47,682 |
| `llms-full.txt` | `5df3c8a25ef3e655` | 1,878,797 |

## Checks

| Check | Result |
|---|---|
| Cold build, exit code 0 | Yes |
| `git worktree list` and `git status --short` before and after the build | The same |
| Second script with its own reader (Python, not the guard's functions) reads all 708 pages and the sitemap again and compares every column | 0 differences |
| Every built page and every sitemap address has exactly one row | Yes, 708 and 613 |
| Indexable pages without title, description or canonical address | 0 |
| Indexable pages whose canonical address is another page | 0 |
| Language links that lead to a page that does not exist | 0 |
| `noindex` pages in the sitemap, or indexable pages outside it | 0 |
| The second script on a damaged copy (one row removed, one doubled, one title emptied, one canonical changed) | All four found |
| The guard compares the baseline with itself | 0 differences, exit code 0 |

## The live site on 2027-01-01

Live build `bf74ec6` (from `/sw.js`). Each page was read once. I compared title, description, canonical address and language links, and also robots value, headings, structured data, links and word count.

| Page | Language | Difference |
|---|---|---|
| `/` | English | None |
| `/de/` | German | None |
| `/es/tools/` | Spanish | None |
| `/fr/subnet-calculator/` | French | None |
| `/github-actions-validator/` | English | None |
| `/pt-br/blog/github-actions-if-condition-always-true/` | Portuguese | None |
| `/blog/github-actions-cron-timezone-utc/` | English | None |
| `/learn/guides/kubernetes-for-devops/` | English | None |
| `/mission-90/day/30/` | English | None |
| `/tests/aws-ai-practitioner/aif-c01-mock-exam-2/review/` | English | None |

The live sitemap has the same 613 addresses with the same dates. `robots.txt`, `llms.txt`, `rss.xml` and `sitemap-index.xml` are identical.

**One difference, without meaning:** `llms-full.txt` has 32,141 Windows line ends in the baseline and none on the live site. Without them the two are identical. Git writes Windows line ends on this computer; the live site is built on Linux.

## Page weight before the change

KB (1,024 bytes), compressed with Brotli level 4. In brackets: number of files. The last column is the same with gzip level 9.

| Page | HTML | JavaScript | Styles | Fonts | **Sum** | Sum, gzip |
|---|---|---|---|---|---|---|
| `/` | 28.2 | 12.1 (16) | 21.8 (2) | 154.5 (5) | **216.6** | 221.2 |
| `/tools/` | 31.1 | 6.8 (7) | 18.7 (1) | 140.0 (4) | **196.6** | 202.2 |
| `/cidr-checker/` | 26.3 | 18.7 (22) | 20.3 (2) | 154.5 (5) | **219.8** | 224.0 |
| `/docker-run-to-compose/` | 28.3 | 164.1 (28) | 19.8 (2) | 154.5 (5) | **366.7** | 366.4 |
| `/regex-log-tester/` | 28.8 | 132.7 (27) | 20.5 (2) | 154.5 (5) | **336.5** | 337.3 |
| `/llm-token-counter/` | 27.3 | 13.9 (19) | 19.8 (2) | 154.5 (5) | **215.6** | 219.6 |
| `/aws-iam-policy-generator/` | 30.3 | 47.3 (21) | 20.3 (2) | 154.5 (5) | **252.4** | 255.9 |
| `/blog/github-actions-cron-timezone-utc/` | 23.4 | 6.9 (9) | 20.1 (2) | 154.5 (5) | **204.9** | 206.5 |
| `/learn/guides/kubernetes-for-devops/` | 42.8 | 8.0 (9) | 20.8 (2) | 154.5 (5) | **226.0** | 229.1 |
| `/mission-90/day/30/` | 26.8 | 9.7 (13) | 20.6 (2) | 154.5 (5) | **211.6** | 214.6 |

Every file with its size stands in [page-weight.tsv](page-weight.tsv): page, kind, file, bytes, gzip 9, Brotli 4. What stands out:

- **Fonts:** Fraunces 65.7 KB, IBM Plex Sans 44.6, IBM Plex Mono 400, 500 and 600 with 14.4, 14.5 and 15.3. `/tools/` does not load Mono 500.
- **Styles:** `Shell….css` with 18.7 KB on every page, and mostly one small file for the page itself.
- **JavaScript:** the editor (CodeMirror) makes the Docker and regex pages heavy; its largest file has 63.8 KB. On the AWS page it is the list of services, 26.1 KB. The token counter does not load its two big word lists at the start.

### Method, for Devika Menon

1. Take a finished `dist` folder. Serve it from the same computer. Open each page in a fresh Chrome profile at 1280 × 900, with the service worker off and every other host blocked. Only `www.googletagmanager.com` was asked for; its script is not in the figures, but real visitors load it.
2. Wait for `load`, then for a quiet network, then three more seconds. Touch nothing.
3. List every file the page asked for. Compress each file from disk: Brotli level 4 and gzip level 9. Font files are already compressed and count as they are.
4. The sum holds HTML, JavaScript, styles and fonts. Pictures are in the file list as "other", but not in the sum.

**How sure:** a second run gave the same list. At 360 × 740 only some small pictures are left out; HTML, JavaScript, styles and fonts are the same. Cloudflare sends nearly the same sizes: home page 28,952 bytes against 28,834 here, largest script 65,321 against 65,344. File names change with every build, so compare sums and kinds, not names.

Save this as `weight.mjs` outside the repository and run `node weight.mjs <repository> <dist> <result.tsv> 1280 900`. It takes about 16 seconds.

```js
// node weight.mjs <repo> <dist> <out.tsv> [width] [height]
import { createServer } from 'node:http';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import { createRequire } from 'node:module';
import { gzipSync, brotliCompressSync, constants as C } from 'node:zlib';
const [repo, dist, out, w = 1280, h = 900] = process.argv.slice(2);
const { chromium } = createRequire(join(repo, 'package.json'))('playwright');
const PAGES = ['/', '/tools/', '/cidr-checker/', '/docker-run-to-compose/', '/regex-log-tester/', '/llm-token-counter/', '/aws-iam-policy-generator/',
  '/blog/github-actions-cron-timezone-utc/', '/learn/guides/kubernetes-for-devops/', '/mission-90/day/30/'];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png', '.webp': 'image/webp' };
const file = (u) => join(dist, decodeURIComponent(u.endsWith('/') ? u + 'index.html' : u));
const srv = createServer((q, r) => {
  const f = file(new URL(q.url, 'http://x').pathname);
  if (!existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': MIME[extname(f)] ?? 'application/octet-stream' }).end(readFileSync(f));
}).listen(0);
const base = `http://localhost:${srv.address().port}`;
const size = (f) => { const b = readFileSync(f); return f.endsWith('.woff2') ? [b.length, b.length, b.length]
  : [b.length, gzipSync(b, { level: 9 }).length, brotliCompressSync(b, { params: { [C.BROTLI_PARAM_QUALITY]: 4 } }).length]; };
const br = await chromium.launch({ channel: 'chrome' }), res = {};
const one = async (p) => {
  const rows = (res[p] = []);
  const ctx = await br.newContext({ viewport: { width: +w, height: +h }, serviceWorkers: 'block' });
  const pg = await ctx.newPage(), seen = new Map(), outside = new Set();
  await pg.route((u) => u.origin !== base, (r) => { outside.add(new URL(r.request().url()).host); return r.abort(); });
  pg.on('response', (r) => { const u = new URL(r.url()); if (u.origin === base) seen.set(u.pathname, [r.request().resourceType(), r.status()]); });
  await pg.goto(base + p, { waitUntil: 'load' });
  await pg.waitForLoadState('networkidle'); await pg.waitForTimeout(3000);
  for (const [u, [t, st]] of seen) {
    const e = extname(u), kind = u.endsWith('/') ? 'html' : e === '.js' ? 'script' : e === '.css' ? 'style' : e === '.woff2' ? 'font' : 'other';
    rows.push([p, kind, u, ...(st === 200 ? size(file(u)) : [0, 0, 0]), st === 200 ? t : 'status ' + st]);
  }
  console.error(p, seen.size, 'files; blocked:', [...outside].join(' ') || 'none');
  await ctx.close();
};
for (let i = 0; i < PAGES.length; i += 5) await Promise.all(PAGES.slice(i, i + 5).map(one));
await br.close(); srv.close();
writeFileSync(out, ['page\tkind\tfile\tbytes\tgzip9\tbrotli4\trequest', ...PAGES.flatMap((p) => res[p].sort((a, b) => (a[1] + a[2] < b[1] + b[2] ? -1 : 1))).map((r) => r.join('\t'))].join('\n') + '\n');
```

## How the search-safety stage repeats the comparison

1. Write the allowlist first, from the brief: `scripts/seo-allow/<batch>.json`, rules in `scripts/seo-allow/README.md`. Expected from `decisions.md`: two descriptions, FAQ data where answers change, and 20 new addresses (four posts in five languages).
2. Nobody else may build, run `npm run check` or start the development server at the same time: the guard moves `node_modules/.astro` aside.
3. Name the baseline, so that a later one is not taken by mistake:

   `npm run seo:diff -- --baseline 3dfb4af --allow scripts/seo-allow/<batch>.json`

   It builds this tree, replaces `dist`, and writes `reports/seo-surface/<date>-<batch>.md`. Exit code 0: only planned differences. 1: something unplanned, or a build that was not cold. 2: the allowlist has expired.
4. Second look, independent of the allowlist: make the table again from the new `dist` with the script below and compare it with `addresses.tsv`: `git diff --no-index --word-diff addresses.tsv new.tsv`.
5. Expected afterwards: 728 built pages and 633 sitemap addresses. [E] It can be more if a new post lifts a blog tag to three posts, because that tag page then enters the sitemap.

**Three traps**
- Changes that are not committed have no date in git. Most sitemap dates come from there (`scripts/gen-lastmod.mjs:57`), so the guard shows the new dates only after a commit. Repeat it on the commit that will be released.
- The guard compares `llms-full.txt` byte by byte. Files with other line ends are enough to make it differ. Remove `\r` before reading anything into it.
- Without `--date` the guard takes the date of the last commit for the report name and for the expiry of the allowlist.

Save this as `rows.mjs` outside the repository and run `node rows.mjs <repository> <dist> <result.tsv>`:

```js
// node rows.mjs <repo> <dist> <out.tsv>
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const [repo, dist, out] = process.argv.slice(2);
const { extractPage, extractSitemap, pathFromFile, classify, ORIGIN } = await import(pathToFileURL(join(repo, 'scripts/seo-surface-core.mjs')).href);
const map = new Map();
for (const f of readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f)))
  for (const e of extractSitemap(readFileSync(join(dist, f), 'utf8'))) map.set(e.path, e.lastmod ?? '');
const files = readdirSync(dist, { recursive: true }).map((f) => f.replace(/\\/g, '/')).filter((f) => f.endsWith('.html') && !/^(_astro|pagefind)\//.test(f));
const c = (v) => String(v ?? '').replace(/[\t\r\n]+/g, ' ');
const head = ['address', 'in_sitemap', 'language', 'page_type', 'title', 'description', 'canonical', 'language_links', 'x_default', 'robots', 'first_heading', 'structured_data', 'sitemap_date'];
const rows = files.map((f) => {
  const p = pathFromFile(f), s = extractPage(readFileSync(join(dist, f), 'utf8'), p);
  return [ORIGIN + p, map.has(p) ? 'yes' : 'no', s.lang, classify(p, s), s.title, s.description, s.canonical,
    Object.entries(s.hreflang).map(([l, h]) => `${l}=${h}`).join(' '), s.xDefault, s.robots, s.h1[0], s.ld.map((x) => x.type).join(', '), map.get(p)].map(c);
}).sort((a, b) => (a[0] < b[0] ? -1 : 1));
writeFileSync(out, [head, ...rows].map((r) => r.join('\t')).join('\n') + '\n');
console.log(`${rows.length} pages, ${map.size} sitemap addresses`);
```

## If the temporary folder is emptied

- Run `npm run seo:baseline -- 3dfb4af` again. It takes about five minutes and changes nothing in the repository. Use the installed packages of this lockfile; if the lockfile has changed by then, the guard installs the old ones in its own folder.
- Then make the table again with `rows.mjs` and compare it with `addresses.tsv`. They must be identical. If they are not, trust `addresses.tsv`: it was checked against the live site.
- `addresses.tsv` is enough to find a lost address, title, description, canonical address or language link even without the build. It does not hold page texts, links or the content of the structured data; for those the build is needed.
- These files are not committed. Until they are, this folder is the only copy.
