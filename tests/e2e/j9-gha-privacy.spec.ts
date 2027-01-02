/**
 * J9 — Nothing a visitor pastes leaves the browser (GitHub Actions validator).
 *
 * The address of a shared link holds the whole workflow (`#gha=<base64url>`), so one
 * line such as `gtag('event', x, { page_location: location.href })` in OUR code
 * would send it to Google. No unit test can see that. This journey opens a
 * shared link whose workflow carries a marker word, types, runs, copies the
 * link and goes to another page; then it looks for the marker in every request
 * (address, headers, body) and in everything our code put into
 * `window.dataLayer`, the queue Google's script reads.
 *
 * What it proves and what it does not: Google's script is replaced by an empty
 * one and Cloudflare's is blocked, so this covers OUR code. A change inside
 * those two scripts is found only by `check.mjs` in
 * docs/plans/gha-validator-2026-12/privacy.md, run before a release.
 *
 * Nothing can get out while this runs. Two separate locks: every outside host
 * name is unresolvable (`--host-resolver-rules`, which also holds for the
 * service worker and for a report sent while a page closes), and the route
 * below answers or aborts every outside request.
 *
 * It must be able to fail: the last tests hand `location.href` to `gtag` and to
 * `fetch`, and the SAME `findLeaks()` has to report them.
 */
import { expect, test, type BrowserContext, type Page, type Request } from '@playwright/test';
import {
  SEL,
  consentPayloads,
  gaEventNames,
  readDataLayer,
  seedConsent,
  toolPath,
  type ConsentState,
} from './_shared';

test.use({
  launchOptions: {
    args: ['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'],
  },
  permissions: ['clipboard-read', 'clipboard-write'],
});

const SLUG = 'github-actions-validator';
const EDITOR = '#gha-editor .cm-content';

/** Near the start of the workflow, so a link that was cut off still holds it. */
const MARKER = 'OCMARKQ7ZX';
const WORKFLOW = `name: ${MARKER}
on: push
permissions:
  contents: read
jobs:
  ${MARKER}:
    runs-on: ubuntu-latst
    steps:
      - run: echo ${MARKER}
`;
const SHARED_LINK = `${toolPath(SLUG)}#gha=${Buffer.from(WORKFLOW).toString('base64url')}`;

/**
 * The ONE request allowed after the page is ready, and only once. The first
 * change of the text removes the old link from the address, and Chrome then
 * fetches the tab icon again by itself. It comes from our own address and
 * carries no input. Named exactly, not as a group such as "images" or "our own
 * files". A run does not change the address, so it may ask for nothing at all.
 */
const TAB_ICON = 'GET /favicon.ico';

/* ---- The detector --------------------------------------------------------- */

/**
 * What the marker looks like inside base64, one form for each of the three
 * positions it can have in a 3-byte group. Characters that also depend on the
 * bytes beside the marker are left out.
 */
function base64Forms(word: string): string[] {
  return [0, 1, 2].map((offset) => {
    const coded = Buffer.from('\0'.repeat(offset) + word).toString('base64');
    const from = Math.ceil((offset * 8) / 6);
    const to = Math.floor(((offset + word.length) * 8) / 6);
    return coded.slice(from, to);
  });
}

/** Undo URL encoding, up to four layers, without failing on a stray `%`. */
function percentDecode(text: string): string {
  let out = text;
  for (let i = 0; i < 4; i += 1) {
    out = out.replace(/%([0-7][0-9a-f])/gi, (_all, hex: string) =>
      String.fromCharCode(parseInt(hex, 16)),
    );
  }
  return out;
}

/** The ways `text` gives the visitor's input away; empty when it does not. */
function findLeaks(text: string): string[] {
  const plain = percentDecode(text);
  // base64url and base64 differ in two characters only: compare in one alphabet.
  const coded = plain.replace(/-/g, '+').replace(/_/g, '/');
  const found: string[] = [];
  if (plain.toUpperCase().includes(MARKER)) found.push('plain');
  base64Forms(MARKER).forEach((form, offset) => {
    if (coded.includes(form)) found.push(`base64, offset ${offset}`);
  });
  // The share key itself: catches a link cut off before the marker.
  if (/[#?&]gha=/.test(plain)) found.push('share link');
  return found;
}

/* ---- The recorder --------------------------------------------------------- */

interface Sent {
  /** `GET /path` for our own address, `GET https://host/path` for any other. */
  label: string;
  /** Address, headers and body, as one text. */
  content: string;
}

class Recorder {
  readonly #pending: Promise<Sent>[] = [];
  readonly #origin: string;

  constructor(context: BrowserContext, baseURL: string) {
    this.#origin = new URL(baseURL).origin;
    // On the context, not on the page: this includes the service worker.
    context.on('request', (request) => this.#pending.push(this.#read(request)));
  }

  get count(): number {
    return this.#pending.length;
  }

  /** Everything sent since `from` (a former `count`). */
  since(from = 0): Promise<Sent[]> {
    return Promise.all(this.#pending.slice(from));
  }

  /** Wait until no request was sent for `quietMs`. */
  async settle(page: Page, quietMs = 1500): Promise<void> {
    let last = -1;
    await expect
      .poll(
        async () => {
          const quiet = this.count === last;
          last = this.count;
          if (!quiet) await page.waitForTimeout(quietMs);
          return quiet;
        },
        { message: 'the page never stopped sending requests', timeout: 30_000 },
      )
      .toBe(true);
  }

  async #read(request: Request): Promise<Sent> {
    // A browser never sends the part after `#`; Playwright may report it.
    const url = request.url().replace(/#.*$/s, '');
    const body = request.postDataBuffer()?.toString('latin1') ?? '';
    // `allHeaders()` adds what the network layer sent (referer, cookie). It is
    // not available for every blocked request, and it may never settle for one
    // that was cut off by a navigation.
    const headers = await Promise.race([
      request.allHeaders().catch(() => request.headers()),
      new Promise<Record<string, string>>((resolve) =>
        setTimeout(() => resolve(request.headers()), 3000),
      ),
    ]);
    const label = `${request.method()} ${url.startsWith(`${this.#origin}/`) ? url.slice(this.#origin.length) : url}`;
    return { label, content: [url, JSON.stringify(headers), body].join('\n') };
  }
}

/**
 * Empty script instead of Google's, nothing for everybody else outside. Unlike
 * `blockAnalytics()`, the page sees Google's script load, as in real life.
 */
async function sealOff(context: BrowserContext, baseURL: string): Promise<void> {
  const { origin } = new URL(baseURL);
  await context.route(
    (url) => url.origin !== origin,
    (route) =>
      /^https:\/\/www\.googletagmanager\.com\/gtag\/js\?/.test(route.request().url())
        ? route.fulfill({ contentType: 'text/javascript', body: '' })
        : route.abort(),
  );
}

/* ---- The journey ---------------------------------------------------------- */

interface Run {
  recorder: Recorder;
  /** `dataLayer` of the validator page, read just before leaving it. */
  onTool: unknown[][];
  /** `dataLayer` of the page visited next. */
  onNext: unknown[][];
  whileTyping: Sent[];
  whileRunning: Sent[];
}

async function openSharedLink(
  page: Page,
  context: BrowserContext,
  baseURL: string,
  consent: ConsentState,
): Promise<Recorder> {
  const recorder = new Recorder(context, baseURL);
  await seedConsent(context, consent);
  await sealOff(context, baseURL);
  await page.goto(SHARED_LINK);
  // The link was really read: the finding quotes the marker.
  await expect(page.locator('#gha-results')).toContainText(MARKER);
  await recorder.settle(page);
  return recorder;
}

async function visit(
  page: Page,
  context: BrowserContext,
  baseURL: string,
  consent: ConsentState,
): Promise<Run> {
  const recorder = await openSharedLink(page, context, baseURL, consent);
  const rows = page.locator('#gha-results .gha-row');
  const readHash = () => page.evaluate(() => window.location.hash);

  // 1. Type without Enter: a new top-level key at the end of the file. The
  //    second finding proves that the check ran on what was typed.
  await expect(rows).toHaveCount(1);
  await page.locator(EDITOR).click();
  await page.keyboard.press('ControlOrMeta+End');
  const beforeTyping = recorder.count;
  await page.keyboard.type(`zzz: ${MARKER} typed`, { delay: 40 });
  await expect(rows).toHaveCount(2);
  await page.waitForTimeout(1500);
  const afterTyping = recorder.count;

  // 2. Enter, then Ctrl+Enter: both run the check, which draws the panel anew,
  //    so the marked row goes. Neither writes the address, and the part of the
  //    link is gone since the text changed.
  expect(await readHash(), 'the old link no longer fits the text').toBe('');
  const marked = page.locator('[data-before-run]');
  const markRow = () => rows.first().evaluate((row) => row.setAttribute('data-before-run', ''));
  await markRow();
  await page.keyboard.press('Enter');
  await expect(marked).toHaveCount(0);
  await page.keyboard.type(`# ${MARKER}`, { delay: 40 });
  await page.waitForTimeout(1000);
  await markRow();
  await page.keyboard.press('ControlOrMeta+Enter');
  await expect(marked).toHaveCount(0);
  expect(await readHash(), 'a run must leave the address empty').toBe('');

  // 3. Copy link. The clipboard, unlike every request, holds the workflow.
  await page.locator(SEL.copyLink).click();
  await expect(page.locator(SEL.copyStatus)).toContainText(/copied/i);
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(findLeaks(copied)).not.toEqual([]);
  await recorder.settle(page);
  const afterRunning = recorder.count;
  const onTool = await readDataLayer(page);

  // 4. Go to another page, from an address that holds the workflow: the copied
  //    link, opened in this tab.
  await page.goto(copied);
  expect(findLeaks(await readHash())).not.toEqual([]);
  await page.locator('a[href="/tools/"]:visible').first().click();
  await page.waitForURL('**/tools/');
  await expect(page.locator('h1')).toBeVisible();
  await recorder.settle(page);

  const all = await recorder.since();
  return {
    recorder,
    onTool,
    onNext: await readDataLayer(page),
    whileTyping: all.slice(beforeTyping, afterTyping),
    whileRunning: all.slice(afterTyping, afterRunning),
  };
}

const leaksInRequests = (sent: Sent[]): string[] =>
  sent.flatMap(({ label, content }) =>
    findLeaks(content).map((how) => `${label.slice(0, 120)} (${how})`),
  );

const leaksInDataLayer = (dataLayer: unknown[][]): string[] =>
  dataLayer.flatMap((entry) => {
    const text = JSON.stringify(entry);
    return findLeaks(text).map((how) => `${text.slice(0, 120)} (${how})`);
  });

test.describe('J9 privacy', () => {
  for (const consent of ['granted', 'denied'] as const) {
    test(`${SLUG}: no input in any request or in dataLayer (consent: ${consent})`, async ({
      page,
      context,
      baseURL,
    }) => {
      // Mostly waiting for silence: 20 s when idle, 35 s seen on a busy machine.
      test.setTimeout(120_000);
      const run = await visit(page, context, baseURL!, consent);
      const all = await run.recorder.since();

      // First that there was something to look at: an empty record proves nothing.
      expect(all.map((r) => r.label)).toEqual(
        expect.arrayContaining([
          `GET ${toolPath(SLUG)}`,
          'GET /tools/',
          expect.stringContaining('https://www.googletagmanager.com/gtag/js?'),
        ]),
      );
      expect(gaEventNames(run.onTool)).toEqual(
        expect.arrayContaining(['tool_engaged', 'result_copied']),
      );
      expect(consentPayloads(run.onTool, 'update')).toEqual([{ analytics_storage: consent }]);

      expect(leaksInRequests(all), 'the workflow is in a request').toEqual([]);
      expect(leaksInDataLayer(run.onTool), 'the workflow is in dataLayer').toEqual([]);
      expect(leaksInDataLayer(run.onNext), 'the workflow is in the next page’s dataLayer').toEqual(
        [],
      );

      const typing = run.whileTyping.map((r) => r.label);
      expect(
        typing.filter((label) => label !== TAB_ICON),
        'the validator must send nothing while somebody types',
      ).toEqual([]);
      expect(typing.length, 'the tab icon, at most once').toBeLessThanOrEqual(1);
      expect(
        run.whileRunning.map((r) => r.label),
        'the validator must send nothing when it runs',
      ).toEqual([]);

      // Google's tag loader is the only outside address our pages ask for.
      expect(
        all
          .map((r) => r.label)
          .filter((label) => !/^[A-Z]+ \//.test(label))
          .filter((label) => !label.startsWith('GET https://www.googletagmanager.com/gtag/js?')),
      ).toEqual([]);
    });
  }

  test('control: an address handed to gtag is found', async ({ page, context, baseURL }) => {
    await openSharedLink(page, context, baseURL!, 'granted');
    expect(leaksInDataLayer(await readDataLayer(page))).toEqual([]);
    await page.evaluate(() => {
      const { gtag } = window as unknown as { gtag: (...args: unknown[]) => void };
      gtag('event', 'oc_control', { page_location: location.href });
    });
    const leaks = leaksInDataLayer(await readDataLayer(page));
    expect(leaks.length).toBeGreaterThan(0);
    expect(leaks.every((leak) => leak.includes('oc_control'))).toBe(true);
    // Both ways to notice it: the coded marker and the share key.
    expect(leaks.join('\n')).toMatch(/base64, offset/);
    expect(leaks.join('\n')).toContain('share link');
  });

  test('control: input in the address, a header or the body of a request is found', async ({
    page,
    context,
    baseURL,
  }) => {
    const recorder = await openSharedLink(page, context, baseURL!, 'granted');
    const before = recorder.count;
    await page.evaluate(async (marker) => {
      const send = (path: string, init?: RequestInit) => fetch(path, init).catch(() => undefined);
      await send(`/robots.txt?u=${encodeURIComponent(location.href)}`);
      await send('/robots.txt?header', { headers: { 'x-control': marker } });
      await send('/robots.txt?body', { method: 'POST', body: btoa(`{"job":"${marker}"}`) });
      navigator.sendBeacon('https://www.google-analytics.com/g/collect', location.href);
    }, MARKER);
    await expect.poll(() => recorder.count - before).toBeGreaterThanOrEqual(4);

    const leaks = leaksInRequests(await recorder.since(before)).join('\n');
    expect(leaks).toContain('GET /robots.txt?u=');
    expect(leaks).toContain('GET /robots.txt?header (plain)');
    expect(leaks).toContain('POST /robots.txt?body (base64');
    expect(leaks).toContain('POST https://www.google-analytics.com/g/collect');
  });

  test('control: every coded form is found, a clean report is not', () => {
    for (const pad of ['', 'a', 'ab', 'abc']) {
      const text = `${pad}${MARKER} and more`;
      for (const form of [
        text,
        text.toLowerCase(),
        encodeURIComponent(encodeURIComponent(`?>${text}`)),
        Buffer.from(text).toString('base64'),
        Buffer.from(`\u00fb\u00ff${text}`, 'latin1').toString('base64url'),
        encodeURIComponent(Buffer.from(text).toString('base64')),
      ]) {
        expect(findLeaks(`v=2&dl=${form}`), form).not.toEqual([]);
      }
    }
    // The real link, cut off after 70 characters as an analytics field would be.
    expect(findLeaks(new URL(SHARED_LINK, 'https://opscanopy.com').href.slice(0, 70))).not.toEqual([]);
    expect(
      findLeaks('v=2&en=page_view&dl=https%3A%2F%2Fopscanopy.com%2Fgithub-actions-validator%2F'),
    ).toEqual([]);
  });
});
