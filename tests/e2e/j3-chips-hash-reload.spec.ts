/**
 * J3 — Example chips → deep-link hash → reload.
 *
 * Three rules from CLAUDE.md ("Deep-link hashes") that are easy to regress:
 *
 *   1. NEVER WRITE ON BOOT. The boot seed (shared hash → restored last input →
 *      first example) evaluates with `userInitiated = false` and must leave the
 *      URL untouched. A boot-seed write would make every first visit produce a
 *      shareable URL for input the visitor never typed, and would poison the
 *      back button.
 *   2. Write only on a valid, user-initiated eval — tapping a chip counts.
 *   3. Reload restores from the fragment.
 *
 * Rules 2 and 3 hold for tools with one short value (`writesAddress: true`).
 * Where the visitor pastes a whole file, a log or free text for a program
 * (`writesAddress: false`), an example, typing and Run leave the address EMPTY;
 * only Copy link makes a link, and that link, opened in a fresh page, shows the
 * same result.
 *
 * Tools with `hashKey: null` (5/7/10 — inputs exceed the ~2000-char cap, so
 * they omit `data-copy-link` entirely) must never write a fragment at all.
 *
 * A junk fragment must degrade into the calm diagnostic, never a blank
 * playground — the fragment is attacker/typo-controlled input like any other.
 */
import { expect, test } from '@playwright/test';
import {
  SEL,
  SETTLE_MS,
  errorSignals,
  expectAddressStaysEmpty,
  expectSameResultInFreshPage,
  inputOf,
  isCalm,
  openTool,
  pressCopyLink,
  readHash,
  resultsOf,
  setInput,
  toolPath,
  waitForEngineReady,
  diagnosticsOf,
} from './_shared';
import { TOOL_FIXTURES, type ToolFixture } from './tools.fixtures';

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

/** What the second chip promises, for the test's name. */
function chipPromise(fixture: ToolFixture): string {
  if (fixture.hashKey === null) return 'writes no hash';
  return fixture.writesAddress
    ? `writes ${fixture.hashKey} and survives reload`
    : 'leaves the address empty, Copy link opens the same result';
}

test.describe('J3 chips → hash → reload', () => {
  for (const fixture of TOOL_FIXTURES) {
    test(`${fixture.slug}: boot seeds without writing the hash`, async ({ page }) => {
      await openTool(page, fixture);
      await expect(resultsOf(page, fixture)).toContainText(fixture.seededResultString);
      // The boot seed already evaluated (result is on screen) — so an empty
      // fragment here is proof the write was suppressed, not proof of a race.
      expect(await readHash(page), 'boot seed must not write the deep-link hash').toBe('');
    });

    test(`${fixture.slug}: chip 2 evaluates, ${chipPromise(fixture)}`, async ({
      page,
      browser,
    }) => {
      await openTool(page, fixture);

      const chips = page.locator(SEL.chips);
      const chipCount = await chips.count();
      expect(chipCount, 'the contract requires example chips, not a <select>').toBeGreaterThan(1);

      const secondChip = chips.nth(1);
      await expect(secondChip).toBeVisible();
      await secondChip.click();

      const results = resultsOf(page, fixture);
      await expect(results).not.toBeEmpty();
      expect(isCalm(await errorSignals(page, fixture)), 'chip 2 must evaluate cleanly').toBe(true);

      if (fixture.hashKey === null) {
        await page.waitForTimeout(SETTLE_MS);
        expect(
          await readHash(page),
          'this tool ships no payload deep link — it must never write a fragment',
        ).toBe('');
        return;
      }

      if (!fixture.writesAddress) {
        await expectAddressStaysEmpty(page, 'an example');
        const shown = (await results.innerText()).trim();
        expect(shown.length).toBeGreaterThan(0);

        const link = await pressCopyLink(page);
        expect(link.pathname).toBe(toolPath(fixture.slug));
        expect(link.hash, 'the copied link carries the input').toContain(fixture.hashKey);
        await expectAddressStaysEmpty(page, 'Copy link');
        await expectSameResultInFreshPage(browser, link, fixture, shown);
        return;
      }

      await expect
        .poll(() => readHash(page), { message: 'user-initiated eval must write the hash' })
        .toContain(fixture.hashKey);

      // Snapshot the results only AFTER the hash appears. Every playground debounces and holds
      // the previous render while the next value is pending, so reading straight after the click
      // can capture the SEEDED output instead of chip 2's — and then the post-reload comparison
      // fails against a value that was never chip 2's. The hash write is the definitive signal
      // that a valid user-initiated eval finished rendering. (Flaked ~1-in-4 under 4 workers.)
      const resultsBefore = (await results.innerText()).trim();
      expect(resultsBefore.length).toBeGreaterThan(0);

      // Reload: the fragment alone must rebuild input + results.
      await page.reload();
      await waitForEngineReady(page, fixture);
      expect(await readHash(page)).toContain(fixture.hashKey);
      // Compare rendered results rather than the editor's text: CodeMirror
      // virtualizes long documents, so its DOM is not a faithful mirror of the
      // document — the results panel is the user-visible round trip.
      //
      // Polled, not read once: the island boots and re-evaluates asynchronously
      // (dynamic engine import), so a single read right after `reload()` catches
      // the empty-state placeholder — which is non-empty text and would sail
      // past a `not.toBeEmpty()` guard.
      await expect
        .poll(async () => (await results.innerText()).trim(), {
          message: 'the deep-link fragment must rebuild the same results after reload',
        })
        .toBe(resultsBefore);
    });

    if (!fixture.writesAddress) {
      test(`${fixture.slug}: typing and Run leave the address empty`, async ({ page }) => {
        await openTool(page, fixture);
        // `xssPayload` is valid input for the tool, so nothing but the rule
        // itself keeps it out of the address.
        await setInput(page, fixture, fixture.xssPayload);
        await expectAddressStaysEmpty(page, 'typing');
        await inputOf(page, fixture).focus();
        await page.keyboard.press('ControlOrMeta+Enter');
        await expectAddressStaysEmpty(page, 'Run');
      });
    }

    test(`${fixture.slug}: a junk hash renders a diagnostic, not a blank page`, async ({ page }) => {
      const junkKey = fixture.hashKey ?? '#s=';
      const junkHash = junkKey + encodeURIComponent(fixture.invalidInput);
      await openTool(page, fixture, { hash: junkHash });

      const results = resultsOf(page, fixture);
      const diagnostics = diagnosticsOf(page, fixture);
      await expect(
        fixture.hashKey === null ? results : diagnostics,
        'a junk fragment must never blank the playground',
      ).not.toBeEmpty();

      if (fixture.hashKey === null) {
        // No fragment contract: the unknown key is ignored and the normal boot
        // seed still runs. Assert exactly that, so an ignored key cannot
        // silently become a parsed one.
        await expect(results).toContainText(fixture.seededResultString);
        expect(await readHash(page)).toBe(junkHash);
        return;
      }

      // The fragment IS this tool's payload, and it is invalid. Boot-seeded
      // input is not mid-composition, so the diagnostic shows without the hold.
      await expect(diagnostics).toContainText(fixture.calmErrorString);
      await expect(diagnostics).toBeVisible();
      if (fixture.errorSelector) await expect(results).toBeEmpty();
    });
  }
});
