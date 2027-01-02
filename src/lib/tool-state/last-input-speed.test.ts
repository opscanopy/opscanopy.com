import { describe, expect, it } from 'vitest';
import { linkNote as dockerLinkNote } from '../docker-run-to-compose/link-note';
import { linkNote as urlLinkNote } from '../url-codec/hash';
import { looksSecret } from './last-input';

/**
 * These checks run on everything a visitor types or pastes, before any length
 * limit. The time must grow with the length of the text and no faster: a
 * pattern that tries every start against the whole rest takes seconds here,
 * the right ones a few milliseconds.
 */
const SIZE = 100_000;
const BUDGET_MS = 400;

const UNITS = [
  'a', 'a.', 'a-', 'a+', 'a:', 'a@', 'a/', 'a=', 'a b', ' ', '\n', '.', '-', '_', '\\', '\\n', '\\u', '"', '%', '%25', '%5C', '%2E',
  '://', 'a://', 'a://b', 'a://b:', 'a://b:c', '//a:', ':a', 'a:b ', 'ghp_', '-ghp_', 'github_pat_', 'glpat-', 'AKIA', 'xoxb-', 'sk-',
  'eyJ', '-eyJ', 'eyJ-', 'eyJ.', 'eyJaaaaaaaa.', 'eyJaaaaaaaa.-', '-----BEGIN ', '-----BEGIN A ', 'A ', 'kind', 'kind ', 'kind:', 'kind: ',
  'kind:!', 'kind\\', 'name: ', 'token', 'token=', 'token: ', '--token ', '?a', '&a=',
];
const HEADS = ['', 'kind', 'kind:', 'kind:!a', '-----BEGIN ', 'a://', 'a://b:', 'ghp_', 'sk-', 'eyJ', 'eyJaaaaaaaa.', 'docker run -e A='];

const slow = (check: (text: string) => unknown, heads: string[]) => {
  const found: string[] = [];
  for (const head of heads) {
    for (const unit of UNITS) {
      const text = `${head}${unit.repeat(Math.ceil(SIZE / unit.length))} _`;
      const start = performance.now();
      check(text);
      const ms = performance.now() - start;
      if (ms > BUDGET_MS) found.push(`${JSON.stringify(head)} + ${JSON.stringify(unit)}: ${Math.round(ms)} ms`);
      if (found.length >= 3) return found;
    }
  }
  return found;
};

describe('the check for credentials takes time in proportion to the text', () => {
  it.each(HEADS)('looksSecret, text that starts with %j', (head) => {
    expect(slow(looksSecret, [head])).toEqual([]);
  }, 60_000);

  it('the note beside "Copy link" in the Docker converter', () => {
    expect(slow(dockerLinkNote, ['', 'docker run -e A='])).toEqual([]);
  }, 60_000);

  it('the note beside "Copy link" in the URL decoder', () => {
    expect(slow(urlLinkNote, ['', 'a://b:'])).toEqual([]);
  }, 60_000);
});

describe('looksSecret still knows every form of a JWT and of a password in an address', () => {
  const jwt = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U';
  it.each([
    ['alone', jwt],
    ['in a header', `Authorization: Bearer ${jwt}`],
    ['in quotes', `{"t":"${jwt}"}`],
    ['after a dash', `x-${jwt}`],
    ['at the end of a sentence', `The token is ${jwt}.`],
    ['after a host name', `a.b.c ${jwt}`],
    ['as the fourth part', `v1.${jwt}`],
    ['with a long first part', `eyJ${'a'.repeat(9000)}.${'b'.repeat(9000)}.cccccccc`],
    ['a password', 'postgres://app:hunter2@db/x'],
    ['a password without a user', 'redis://:hunter2@cache:6379'],
    ['a password, scheme with a plus', 'mongodb+srv://u:p@h'],
    ['a password after other text', `see a.b.c,git+https://u:p@h/x`],
  ])('%s', (_, text) => expect(looksSecret(text)).toBe(true));

  it.each([
    ['two parts only', 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0'],
    ['a short part', 'eyJhbGciOiJIUzI1NiJ9.abc.dozjgNryP4J3jVmN'],
    ['inside a longer word', 'xeyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.dozjgNryP4J3jVmN'.replace('.eyJ', '.abc')],
    ['a port', 'http://host:8080/a@b'],
    ['a user without a password', 'ssh://git@host/x'],
  ])('not %s', (_, text) => expect(looksSecret(text)).toBe(false));
});
