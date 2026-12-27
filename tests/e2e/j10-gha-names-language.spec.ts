/**
 * J10 — The validator's findings about names, in the language of the page.
 *
 * Only what needs a browser: that the page wires engine, messages and rendering
 * together, and that a visitor downloads ONE language file, not five. The rules
 * themselves are unit-tested on every case file in
 * `src/lib/gha-validator/cases.test.ts`.
 */
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { allMessages } from '../../src/lib/gha-validator/messages/all';
import { blockAnalytics, toolPath } from './_shared';

const SLUG = 'github-actions-validator';
const SEVEN_MISTAKES = readFileSync(
  'src/lib/gha-validator/fixtures/cases-names/seven-mistakes.yml',
  'utf8',
);

test.describe('J10 validator: names and languages', () => {
  for (const [locale, messages] of Object.entries(allMessages)) {
    test(`${SLUG}: seven mistakes give seven findings, in one language (${locale})`, async ({
      page,
    }) => {
      // The engine and the renderer name a few message keys too; only a
      // language file holds all of them.
      const isLanguageFile = (code: string) => Object.keys(messages).every((key) => code.includes(key));
      const languageFiles = new Set<string>();
      const reads: Promise<void>[] = [];
      page.on('response', (response) => {
        if (!/\/_astro\/[^?]+\.js$/.test(response.url())) return;
        reads.push(
          response
            .text()
            .then((code) => void (isLanguageFile(code) && languageFiles.add(response.url())))
            // A body can be gone when the page has moved on; the count below would notice.
            .catch(() => undefined),
        );
      });
      await blockAnalytics(page);
      await page.goto(toolPath(SLUG, locale === 'en' ? undefined : locale));
      await expect(page.locator('#gha-editor .cm-content')).toBeVisible();

      await page.locator('#gha-editor .cm-content').fill(SEVEN_MISTAKES);
      const results = page.locator('#gha-results');
      await expect(results.locator('.gha-row')).toHaveCount(7);

      await expect(results.locator('.gha-row__title')).toContainText([
        'actions/checkout',
        'working-dir',
        'nme',
        'ubuntu-latst',
        'github.evnt',
        'steps.nope',
        'matrix.os',
      ]);
      // The new findings and the verdict are both in the page's language.
      const detail = messages['unknownKey.detail'];
      await expect(results.locator('.gha-row__detail', { hasText: detail })).toHaveCount(2);
      await expect(results.locator('.gha-scope__row')).toHaveText([
        `${messages['verdict.checkedLabel']} ${messages['verdict.checked']}`,
        `${messages['verdict.notCheckedLabel']} ${messages['verdict.notChecked']}`,
      ]);

      await Promise.all(reads);
      expect([...languageFiles], 'exactly one language file').toHaveLength(1);
    });
  }
});
