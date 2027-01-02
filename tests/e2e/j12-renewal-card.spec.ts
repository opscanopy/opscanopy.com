/**
 * J12 — The renewal card of the certificate decoder costs nothing until it is
 * in reach. The browser's first answer about its own time zone blocks a slow
 * phone for about 200 ms, so the page may not ask while it loads.
 */
import { expect, test } from '@playwright/test';
import { blockAnalytics, toolPath } from './_shared';

test.use({ timezoneId: 'Asia/Calcutta', viewport: { width: 360, height: 740 } });

test('J12 renewal card: the time zone is asked for when the card comes near', async ({ page }) => {
  await blockAnalytics(page);
  await page.addInitScript(() => {
    const counted = window as unknown as { zoneCalls: number };
    counted.zoneCalls = 0;
    const real = Intl.DateTimeFormat.prototype.resolvedOptions;
    Intl.DateTimeFormat.prototype.resolvedOptions = function (this: Intl.DateTimeFormat) {
      counted.zoneCalls += 1;
      return real.call(this);
    };
  });
  const calls = () => page.evaluate(() => (window as unknown as { zoneCalls: number }).zoneCalls);

  await page.goto(toolPath('certificate-decoder'));
  await page.waitForLoadState('networkidle');
  const own = page.locator('#cdr-zone-chips .chip', { hasText: 'Browser (Asia/Kolkata)' });
  expect(await calls()).toBe(0);
  await expect(own).toHaveCount(0);

  await page.locator('#cdr-title').scrollIntoViewIfNeeded();
  await expect(own).toBeVisible();
  await own.click();
  await expect(own).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#cdr-zone')).toHaveValue('Asia/Kolkata');
});

test('J12 renewal card: a shared link still opens with its zone', async ({ page }) => {
  await blockAnalytics(page);
  await page.goto(
    `${toolPath('certificate-decoder')}#renew=1&d=2027-02-10&l=64&r=cron&c=0%203%201%20*%20*&z=Asia%2FKolkata&j=always`,
  );
  await expect(page.locator('#cdr-zone')).toHaveValue('Asia/Kolkata');
  await expect(page.locator('#cdr-zone-chips .chip', { hasText: 'Browser (' })).toHaveAttribute('aria-pressed', 'true');
});

test('J12 renewal card: no word about the link when there is no link', async ({ page }) => {
  await blockAnalytics(page);
  await page.goto(toolPath('certificate-decoder'));
  const share = page.locator('#cdr-share');
  const caption = page.locator('#cdr-results').locator('xpath=preceding-sibling::p[1]');
  await expect(caption).toBeVisible();

  // The decoder's first example is valid for years: no link can hold that.
  await page.locator('#cdr-date').focus();
  await expect(share).toBeVisible();
  await page.locator('[data-start="certificate"]').click();
  await expect(share).toBeHidden();
  await expect(caption).toBeHidden();

  await page.locator('#cdr-chips .chip').first().click();
  await expect(share).toBeVisible();
  await expect(caption).toBeVisible();
});
