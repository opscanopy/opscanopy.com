/**
 * Reference cases: every file in fixtures/cases-names (keys, names, time zones)
 * and fixtures/cases-steps (step forms, runners, actions, matrix, security)
 * must give exactly the findings its expected.json lists. The sources on
 * GitHub's pages are in docs/plans/gha-validator-2026-12/cases-*.md.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { validate } from './engine';
import { en } from './messages/en';

interface Expected {
  id: string;
  severity: string;
  line?: number;
}

const dir = (name: string) => new URL(`./fixtures/${name}/`, import.meta.url);

/** Order between findings with one severity AND one line is not part of the cases. */
const rows = (list: Expected[]): string[] =>
  list
    .map((f, i) => ({ f, i }))
    .sort((a, b) =>
      a.f.severity === b.f.severity && a.f.line === b.f.line ? a.f.id.localeCompare(b.f.id) : a.i - b.i,
    )
    .map(({ f }) => `${f.severity} ${f.id} line ${f.line ?? '-'}`);

for (const folder of ['cases-names', 'cases-steps']) {
  describe(folder, () => {
    const expected = JSON.parse(readFileSync(new URL('expected.json', dir(folder)), 'utf8')) as Record<
      string,
      Expected[]
    >;
    const files = readdirSync(dir(folder))
      .filter((f) => f.endsWith('.yml'))
      .map((f) => f.slice(0, -4));

    it('has an expected result for every file, and a file for every result', () => {
      expect(Object.keys(expected).sort()).toEqual([...files].sort());
      expect(files.length).toBeGreaterThan(90);
    });

    it.each(files)('%s', (name) => {
      const result = validate(readFileSync(new URL(`${name}.yml`, dir(folder)), 'utf8'), en);
      expect(result.ok).toBe(true);
      expect(rows(result.findings)).toEqual(rows(expected[name]));
    });
  });
}
