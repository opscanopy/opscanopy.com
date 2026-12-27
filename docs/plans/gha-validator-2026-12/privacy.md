# What leaves the browser on the GitHub Actions validator page

By Tunde Bakare, 2026-12-26, for [brief.md](brief.md). [M] = measured, [E] = estimate, [O] = opinion.
Line numbers are those of `main` at 9925d96.

## Answer

**No pasted text left the browser, in any step, with analytics allowed, refused or not chosen.** [M] 44 visits, 4,568 requests, none with the marker: not plain, not URL-encoded, not in the coded form of the link, not cut off.

- **Google Analytics** reports the address **without** the part after `#`. A changed `#` part does not cause a page view. [M]
- **Cloudflare** also cuts the `#` part off. But it counts **every** change of it as a new page view, so it sends a report each time. [M]
- **Subnet calculator and cron tester:** the same result. [M] All tools share the same layout and the same two scripts, so I expect it for the whole site. [E]

Two warnings:

1. **The protection is not ours.** Google's and Cloudflare's scripts cut the address; our code does not. When I passed `location.href` to Google myself, as a control, the **whole workflow** went into the report. [M] One such line in our code would break the promise, and no test of today would notice.
2. **"No request while typing" is not true today.** Reports do go out while somebody types. They hold no typed text. [M] See the rule.

## The rule

1. No pasted or typed text, and nothing made from it (code, hash, cut-off part), may be in any request at any time: not in the address, the headers or the body, analytics included.
2. The validator itself sends nothing while somebody types or runs it. The only requests allowed then are usage reports without any input.
3. Our code never hands `location.href`, `location.hash` or the text of the editor to `gtag`; `location.pathname` is allowed.

The stricter "no request at all while typing" needs a change to the usage reports: `tool_engaged` goes out once, about 5 seconds after the first key, and Cloudflare reports each Enter. [M]

## Where the text stays, on the visitor's own computer

| Place | When it is written | Line | "Delete remembered inputs" on `/privacy/` removes it |
|---|---|---|---|
| Address, `#gha=` and the whole workflow as base64url | After Ctrl+Enter, "Run now", loading a snapshot, choosing an example, **and after a plain Enter in the editor**, so also during normal typing. Not by other keys [M] | `GhaValidatorPlayground.astro:974`; Enter: `:772` | No. It is gone when the tab closes, but stays in the browser's history [E] |
| `localStorage`, `oc-last-v1` | While typing, after each check; up to 16 KB | `:961` | Yes [M] |
| `localStorage`, `oc-snap-v1` | "Save snapshot"; up to 24 KB each | `:1014` | Yes [M] |
| Offline cache `oc-pages-<build>`, as the **name** of the stored page | When a page is opened or reloaded with `#gha=` and the service worker is active | `scripts/sw.template.js:114` | **No** [M] |
| Page memory, `window.dataLayer` | After the address changes: Google's script notes the full address there | Google's script | Gone with the page |
| Clipboard | "Copy", "Copy link" | | No |

**The offline cache is a separate, small fault.** `/security/` says that the button "erases all of it", but a workflow opened from a shared link stays in that cache until the next version of the site, or until 60 other pages push it out. It does not leave the computer.

## Every request seen

"Reports" are the measuring requests. "No" means: marker not found in address, headers or body. All rows [M]. Results for allowed, refused and no choice were the same, so one column is enough.

| Step on the validator page | Our server | Google Analytics, `www.google-analytics.com/g/collect` | Cloudflare, `/cdn-cgi/rum` | Marker? |
|---|---|---|---|---|
| Load | 46 files | `page_view` | load report | No |
| Typing 32 to 35 s without Enter, then 8 to 12 s of waiting | none | `tool_engaged`, once | none | No |
| Typing 32 s with 12 or 13 times Enter | none | `tool_engaged`, once | one page view and one speed report for each Enter | No |
| Ctrl+Enter | none | none (`tool_engaged` if it is the first action) | page view, speed report | No |
| "Run now" after a change | none | none | page view, speed report | No |
| "Copy" | none | `result_copied` | none | No |
| "Copy link" (the clipboard holds the whole link) | none | `result_copied` | none | No |
| Save a snapshot | none | none | none | No |
| Load a snapshot with another text, or choose an example | none | none | page view, speed report | No |
| Typing after a run, with `#gha=` in the address | none | none | none | No |
| Reload, saved input comes back | 31 files | `user_engagement`, `page_view` | speed report, load report | No |
| Open a link with `#gha=` | 46 files | `page_view` | load report | No |
| From there to `/tools/` | 19 files | `user_engagement`, `page_view`; referrer without `#` | speed report, load report; referrer without `#` | No |
| Back button | 26 files | `user_engagement`, `page_view`, sometimes `scroll` | load report | No |
| Close the validator page | none | `user_engagement` | speed report | No |
| Workflow of 5.8 KB (address of 7,763 characters), Ctrl+Enter, close | none | as above | as above | No |

| Other tools | When the address changes | Google Analytics | Cloudflare | Input found? |
|---|---|---|---|---|
| Subnet calculator, `#ip=` | while typing | as above | one report or more for each change | No |
| Cron tester, `#cron=` | while typing | as above | the same | No |

- **Other Google requests:** in 3 of 44 visits `www.googletagmanager.com` got technical reports (`/td`, `/a`, and `/gtag/js` with `is_td=1`). They name the page without `#`. Marker: no.
- **The test browser's own requests:** `accounts.google.com`, `clients2.google.com`, `www.google.com/async/folae`, `content-autofill.googleapis.com`. They come from Chromium, not from the site. Marker: no.
- **Email and phone:** Google's configuration for this site has automatic detection of both switched on. The test workflow held an invented address and number. Neither was sent, plain or hashed. [M]
- **Refusing analytics does not stop the reports.** The same events go out, marked `gcs=G100` instead of `G101`. That fits the privacy page, which speaks of a cookieless mode.
- **The new build** (`dist/` of 13:43, with the new checks) gave the same: 353 requests, no marker. The engine has changed since, so repeat this on the final build.

## How it was measured

- **Nothing could get out.** Chromium 159 got the rule `MAP * 127.0.0.1` for every host name, so all requests, also those sent while closing, ended at a recording server on this computer. It wrote down address, headers and body and then cut the connection. Only Cloudflare's preflight (`OPTIONS`) got an answer, because its report is not sent otherwise.
- **Proof:** test requests to `example.com`, the bare address `1.1.1.1`, Google and Cloudflare, two of them sent while closing, all arrived at `127.0.0.1`. [M] The connection list of Windows, read during the visits, showed only `127.0.0.1`.
- **One doubt, cleared:** in the first batch, two process numbers of my closed browsers showed up with an outside address. 61 processes that were not mine used the same address. I repeated those visits with times for each process: no outside connection while a browser lived. [M]
- **The two scripts** were downloaded once with `curl` and served from disk. SHA-256: `gtag.js` `17640d58…`, `beacon.min.js` `637381256…` (version 2026.10.1).
- **Address:** the page ran as `https://opscanopy.com` with the headers of `_headers`, content policy included. On `127.0.0.1` both scripts report as well. [M]
- **Cloudflare's tag** is not in the built copy, because Cloudflare adds it on the way. I added it with a token of zeros, in both forms the script knows: reports to `cloudflareinsights.com` and to our own `/cdn-cgi/rum`.
- **Each visit** used a new, empty profile.
- **The search was tested:** it found all nine faked leaks (whole link, double encoding, link cut after 70 characters, a 16-character piece of the code, plain text, other offset, header, hashed email, key only) and stayed silent on a clean request. In the real page it found all three control leaks.
- **Repeats:** a report whose connection is cut may be sent up to three times, so the table names kinds of reports, not numbers.

### Not measured

- The live site. Which form of Cloudflare's tag it uses, and other settings there, are unknown.
- Firefox, Safari and phones.
- A Chrome with an account, extensions or the enhanced spell check. Those can send text by themselves, and history sync may include the full address. [E] The site cannot prevent that.
- Google's own rule for the EU, which depends on the visitor's country. I tested its effect through the stored choice "denied".
- The other tools that write to the address, about 30.
- Tomorrow's scripts. Google and Cloudflare can change theirs at any time.

## Repeat it

You need a built copy, Node, `openssl`, and Playwright from the repository. Work in an empty folder **outside** the repository. From Git Bash:

```bash
curl -sS --compressed -o gtag.js 'https://www.googletagmanager.com/gtag/js?id=G-EGNWVFWMP0'
curl -sS --compressed -o beacon.js 'https://static.cloudflareinsights.com/beacon.min.js'
MSYS_NO_PATHCONV=1 openssl req -x509 -newkey rsa:2048 -nodes -days 2 -keyout key.pem -out cert.pem -subj '/CN=opscanopy.com'
export REPO=D:/my-projects/opscanopy.com CHROME="C:/path/to/chromium/chrome.exe"
node check.mjs $REPO/dist denied            # expect: with marker 0
node check.mjs $REPO/dist granted           # expect: with marker 0
node check.mjs $REPO/dist granted control   # expect: with marker 1 or more
```

`check.mjs`, the short form of the test. It opens a shared link, types, runs, copies the link, goes to the next page and back, and closes:

```js
import https from 'node:https'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { createRequire } from 'node:module';
const [, , DIST, CONSENT, CONTROL] = process.argv;
const { chromium } = createRequire(process.env.REPO + '/package.json')('playwright-core');
const SITE = 'opscanopy.com', PAGE = `https://${SITE}/github-actions-validator/`, MARK = 'OCMARKQ7ZX';
const WF = `name: ${MARK}\non: push\njobs:\n  a:\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo ${MARK}\n`;
const SCRIPTS = { 'www.googletagmanager.com/gtag/js?id=G-EGNWVFWMP0': 'gtag.js', 'static.cloudflareinsights.com/beacon.min.js': 'beacon.js' };
const TAG = `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"${'0'.repeat(32)}"}'></script></body>`;
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json' };
const csp = fs.readFileSync(DIST + '/_headers', 'utf8').match(/Content-Security-Policy: (.*)/)[1].trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = [];
const server = https.createServer({ key: fs.readFileSync('key.pem'), cert: fs.readFileSync('cert.pem') }, (req, res) => {
  const parts = []; req.on('data', (c) => parts.push(c)); req.on('end', () => {
    const url = req.headers.host + req.url; let file = path.join(DIST, decodeURIComponent(req.url.split('?')[0])); if (req.url.split('?')[0].endsWith('/')) file += 'index.html';
    log.push({ method: req.method, url, headers: JSON.stringify(req.headers), body: Buffer.concat(parts).toString() });
    if (SCRIPTS[url]) { res.writeHead(200, { 'content-type': 'text/javascript', 'access-control-allow-origin': '*', 'cross-origin-resource-policy': 'cross-origin' }); return res.end(fs.readFileSync(SCRIPTS[url])); }
    if (req.method === 'OPTIONS') { res.writeHead(204, { 'access-control-allow-origin': req.headers.origin, 'access-control-allow-credentials': 'true', 'access-control-allow-headers': 'content-type' }); return res.end(); }
    if (req.headers.host !== SITE || req.method !== 'GET' || !fs.existsSync(file)) return req.socket.destroy(); // recorded, never forwarded
    let data = fs.readFileSync(file); if (file.endsWith('.html')) data = data.toString().replace('</body>', TAG);
    res.writeHead(200, { 'content-type': TYPE[path.extname(file)] ?? 'application/octet-stream', 'content-security-policy': csp }); res.end(data);
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'oc-privacy-'));
const ctx = await chromium.launchPersistentContext(profile, { executablePath: process.env.CHROME, ignoreHTTPSErrors: true,
  args: [`--host-resolver-rules=MAP * 127.0.0.1:${server.address().port}`, '--ignore-certificate-errors', '--disable-quic', '--no-proxy-server'] });
await ctx.addInitScript((c) => localStorage.setItem('oc-analytics-consent', c), CONSENT);
const page = ctx.pages()[0];
await page.goto(PAGE + '#gha=' + Buffer.from(WF).toString('base64url')); await page.waitForSelector('.cm-content'); await sleep(9000);
await page.click('.cm-content'); await page.keyboard.press('Control+End'); await page.keyboard.type(`# ${MARK} typed`, { delay: 200 }); await sleep(7000);
await page.keyboard.press('Control+Enter'); await sleep(8000);
await page.click('#gha-share'); await sleep(7000);
if (CONTROL) { await page.evaluate(() => window.gtag('event', 'oc_control', { page_location: location.href })); await sleep(7000); }
await page.locator('a[href="/tools/"]').first().click(); await page.waitForURL('**/tools/'); await sleep(8000);
await page.goBack(); await sleep(8000); await page.close({ runBeforeUnload: true }); await sleep(4000);
await ctx.close(); server.closeAllConnections(); server.close(); fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });

const unquote = (s) => { for (let i = 0; i < 4; i++) s = s.replace(/%([0-7][0-9a-f])/gi, (_, h) => String.fromCharCode(parseInt(h, 16))); return s; };
const decode = (s) => (s.match(/[\w+/-]{12,}/g) ?? []).flatMap((run) => [0, 1, 2, 3].map((k) => Buffer.from(run.slice(k), 'base64').toString('latin1'))).join('\n');
const hits = log.filter((r) => { const t = unquote([r.url, r.headers, r.body].join('\n')); return (t + decode(t)).toUpperCase().includes(MARK) || /[#?&]gha=/.test(t); });
const reports = log.filter((r) => /g\/collect|cdn-cgi\/rum/.test(r.url) && r.method === 'POST');
for (const r of hits) console.log('LEAK', r.url.slice(0, 120));
console.log(`requests ${log.length}, reports ${reports.length}, with marker ${hits.length}`);
process.exitCode = reports.length < 5 || hits.length ? 1 : 0; // few reports: the scripts did not run, so the result proves nothing
```

It takes about a minute. Never remove the `MAP *` rule: Playwright's `page.route` alone is not enough, because a report sent while the page closes can slip past it. [E]

## An automatic test

Not built; proposals. [O]

1. **On every push, without any download.** A Playwright test in `tests/e2e/` replaces `gtag/js` with an empty script, runs the steps above and expects no marker in any request and none in `window.dataLayer`. It catches mistakes in **our** code, such as the control leak. Today's tests block Google's script (`tests/e2e/_shared.ts:98`) but do not look at `dataLayer`.
2. **Before each release of a tool, and once a month.** `check.mjs` with the scripts of that day. It catches a change at Google or Cloudflare. Not on every push: it depends on files that others change.

Both must have the control case, and must fail when no report was seen.

## Repairs

Nothing leaves, so no repair is needed for this change. Three small ones for the site, smallest first; the founder decides. [O]

1. **Do not depend on Google for it.** Let `ocRedact` (`Layout.astro:160`) also act when the address has a `#` part, not only when it has `q`. It already empties the `#` part (`:165`). One test in `src/lib/ga-redact.test.ts` expects today's behaviour for `#ip=` and must change with it. This covers the address at load. An address that changes later stays Google's job, so test 2 is still needed.
2. **Offline cache:** store pages without the `#` part (`scripts/sw.template.js:114`), and let the button on `/privacy/` empty `oc-pages-*`.
3. **Fewer reports while typing:** Cloudflare's setting `"spa": false` stops its report for each change of the address. [M] It also ends a wrong count: every Enter is a page view today. The setting is part of the tag that Cloudflare adds, so it would be changed there, not in our code. [E]
