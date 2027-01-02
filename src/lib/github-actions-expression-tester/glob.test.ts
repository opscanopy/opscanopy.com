/**
 * Filter patterns: every pattern answers in a time that grows evenly with its
 * length, and broken or unusual patterns keep a fixed answer.
 */
import { describe, expect, it } from 'vitest';
import { matchList, matchOne } from './glob';

/** Generous for a busy computer; a pattern here takes a few milliseconds. */
const LIMIT_MS = 400;

describe('package 0', () => {
  const patterns: [string, string, string][] = [
    ['1', '*a'.repeat(9) + 'b', 'a'.repeat(44)],
    ['2', '**a'.repeat(9) + 'b', 'a'.repeat(44)],
    ['3', '**/'.repeat(9) + 'c', 'a/'.repeat(24) + 'b'],
    ['4', '[a-z]+'.repeat(9) + '1', 'a'.repeat(44)],
  ];
  for (const [id, pattern, name] of patterns) {
    it(`pattern ${id} answers in time`, () => {
      const started = performance.now();
      expect(matchOne(name, pattern)).toBe(false);
      expect(performance.now() - started).toBeLessThan(LIMIT_MS);
    });
  }

  it('long patterns answer in time', () => {
    const started = performance.now();
    for (const [, pattern] of patterns) expect(matchOne('a'.repeat(200), pattern.repeat(40))).toBe(false);
    expect(performance.now() - started).toBeLessThan(LIMIT_MS);
  });
});

describe('unusual patterns', () => {
  const cases: [string, string, boolean][] = [
    ['', '', true],
    ['**/', '', true],
    ['**/', 'a/', true],
    ['**/', 'a', false],
    ['src/**/x.js', 'src/x.js', true],
    ['src/**/x.js', 'src/a/b/x.js', true],
    ['**/a', 'xa', false],
    ['*+', '', false],
    ['**+', 'a/b', true],
    ['a[bc', 'ac', true],
    ['[]a', 'a', false],
    ['[!a-c]', 'd', true],
    ['[!a-c]', 'b', false],
    // Nothing, or another quantifier, before the plus: no name matches.
    ['+a', 'a', false],
    ['a++', 'aa', false],
    ['[z-a]', 'b', false],
    // A plus after an escaped star repeats the star.
    ['a\\*+', 'a**', true],
    ['a\\*+', 'a+', false],
  ];
  for (const [pattern, name, match] of cases) {
    it(`${JSON.stringify(pattern)} ${match ? 'matches' : 'does not match'} ${JSON.stringify(name)}`, () => {
      expect(matchOne(name, pattern)).toBe(match);
    });
  }

  it('a later ! entry still takes a name out again', () => {
    expect(matchList('src/a.md', ['src/**', '!**/*.md']).included).toBe(false);
  });
});
