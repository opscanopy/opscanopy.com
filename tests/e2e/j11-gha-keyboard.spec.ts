/**
 * J11 — The GitHub Actions validator by keyboard alone.
 *
 * After the first focus nothing here uses the mouse or moves focus by script:
 * every control is reached with Tab, so a control that drops out of the tab
 * order fails too. J5 checks the same contract for the tools in
 * `tools.fixtures.ts`; this one is not in that table.
 */
import { expect, test, type Locator, type Page } from '@playwright/test';
import {
  SEL,
  blockAnalytics,
  expectAddressStaysEmpty,
  focusIsInCodeMirror,
  toolPath,
} from './_shared';

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

const SLUG = 'github-actions-validator';
const WORKFLOW = `name: ci
on: push
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latst
    steps:
      - run: npm test
`;

const editor = (page: Page) => page.locator(SEL.cmContent);
const summary = (page: Page) => page.locator(SEL.summaryStatus);
const rows = (page: Page) => page.locator('#gha-results .gha-row');

/** Open the page and put focus on the first example chip, the start of the tool. */
async function openAtFirstChip(page: Page): Promise<void> {
  await blockAnalytics(page);
  await page.goto(toolPath(SLUG));
  // Copy link appears after the first check, so the island is ready for keys.
  await expect(page.locator(SEL.copyLink)).toBeVisible();
  await page.locator(SEL.chips).first().focus();
}

/** Press Tab until `target` has focus; fail when it is not among the next stops. */
async function tabTo(page: Page, target: Locator, maxStops = 8): Promise<void> {
  for (let i = 0; i < maxStops; i += 1) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error(`Tab did not reach ${target} in ${maxStops} stops`);
}

/** Go to the editor by Tab and replace its text. */
async function writeInEditor(page: Page, text: string): Promise<void> {
  await tabTo(page, editor(page));
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.insertText(text);
}

test.describe('J11 validator by keyboard', () => {
  test(`${SLUG}: Enter on an example chip loads and checks that example`, async ({ page }) => {
    await openAtFirstChip(page);
    const chip = page.locator(SEL.chips).filter({ hasText: 'Secure workflow' });
    await expect(chip).toHaveAttribute('aria-pressed', 'false');
    await expect(summary(page)).not.toHaveText('No issues');

    await tabTo(page, chip);
    await page.keyboard.press('Enter');

    await expect(chip).toHaveAttribute('aria-pressed', 'true');
    await expect(summary(page)).toHaveText('No issues');
    await expect(rows(page)).toHaveCount(0);
  });

  test(`${SLUG}: Ctrl+Enter runs, Escape leaves the editor and Tab goes on`, async ({ page }) => {
    await openAtFirstChip(page);
    await writeInEditor(page, WORKFLOW);
    await expect(rows(page)).toHaveCount(1);
    await expectAddressStaysEmpty(page, 'typing');

    // A run draws the panel anew, so the marked row goes. The text stays as it
    // is (no blank line was added), and the address stays empty.
    await rows(page).first().evaluate((row) => row.setAttribute('data-before-run', ''));
    await page.keyboard.press('ControlOrMeta+Enter');
    await expect(page.locator('[data-before-run]')).toHaveCount(0);
    await expect(rows(page)).toHaveCount(1);
    await expectAddressStaysEmpty(page, 'Run');
    const link = (await page.locator(SEL.copyLink).getAttribute('data-copy')) ?? '';
    expect(new URL(link).hash).toBe(`#gha=${Buffer.from(WORKFLOW).toString('base64url')}`);

    // In the editor Tab indents; without Escape a keyboard user is stuck here.
    await page.keyboard.press('Tab');
    expect(await focusIsInCodeMirror(page), 'Tab stays in the editor').toBe(true);
    await page.keyboard.press('Escape');
    expect(await focusIsInCodeMirror(page), 'Escape leaves the editor').toBe(false);
    await page.keyboard.press('Tab');
    await expect(page.locator(SEL.snapSave), 'Tab goes on to the next control').toBeFocused();
  });

  test(`${SLUG}: Enter on Copy link copies a link that holds the workflow`, async ({ page }) => {
    await openAtFirstChip(page);
    await writeInEditor(page, WORKFLOW);
    await page.keyboard.press('ControlOrMeta+Enter');
    await expect(rows(page)).toHaveCount(1);
    await page.keyboard.press('Escape');

    await tabTo(page, page.locator(SEL.copyLink));
    await page.keyboard.press('Enter');

    await expect(page.locator(SEL.copyStatus)).toContainText(/copied/i);
    const link = new URL(await page.evaluate(() => navigator.clipboard.readText()));
    expect(link.pathname).toBe(toolPath(SLUG));
    expect(Buffer.from(link.hash.replace('#gha=', ''), 'base64url').toString()).toBe(WORKFLOW);
  });
});
