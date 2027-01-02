/**
 * The work of the checks grows with the file, not with its square. Counted in
 * calls and not in milliseconds, so a slow computer gives the same answer: a
 * file of twice the size may need a little more than twice the calls, never
 * four times as many.
 */
import { describe, expect, it } from 'vitest';
import { validate } from './engine';
import { en } from './messages/en';

const COUNTED: [object, string[]][] = [
  [Object, ['entries', 'keys', 'values', 'hasOwn']],
  [RegExp.prototype, ['exec', 'test']],
  [String.prototype, ['includes', 'indexOf', 'trim', 'toLowerCase', 'startsWith', 'replace', 'matchAll']],
  [Array.prototype, ['push', 'includes']],
  [Map.prototype, ['get', 'set']],
  [Set.prototype, ['has', 'add']],
  [WeakMap.prototype, ['get', 'set']],
  [WeakSet.prototype, ['has', 'add']],
];

/** How many calls one run of the validator makes. */
function work(text: string): { calls: number; findings: number } {
  let calls = 0;
  const undo: (() => void)[] = [];
  for (const [owner, methods] of COUNTED) {
    for (const name of methods) {
      const kept = Object.getOwnPropertyDescriptor(owner, name)!;
      const real = kept.value as (...args: unknown[]) => unknown;
      Object.defineProperty(owner, name, {
        ...kept,
        value(this: unknown, ...args: unknown[]) {
          calls++;
          return Reflect.apply(real, this, args);
        },
      });
      undo.push(() => void Object.defineProperty(owner, name, kept));
    }
  }
  try {
    const result = validate(text, en);
    return { calls, findings: result.error === undefined ? result.findings.length : -1 };
  } finally {
    for (const back of undo) back();
  }
}

const times = (n: number, line: (i: number) => string): string => Array.from({ length: n }, (_, i) => line(i)).join('');
const HEAD = 'on: push\npermissions: {}\njobs:\n';
const first = (extra: string): string =>
  `  a:\n    runs-on: ubuntu-latest\n    steps: &t\n      - {id: q, run: x}\n${extra}`;
const others = (n: number, keys: string): string => times(n, (i) => `  j${i}: {${keys}, steps: *t}\n`);
const plain = (n: number, keys: string, name = (i: number) => `j${i}`): string =>
  times(n, (i) => `  ${name(i)}:\n    runs-on: ubuntu-latest\n${keys}    steps:\n      - run: x\n`);
const shared = (n: number, rows: string): string =>
  `${HEAD}${first(`    strategy: &s\n      matrix:\n        os: [u]\n${rows}`)}${others(n, 'runs-on: "${{ matrix.os }}", strategy: *s')}`;

const FILES: Record<string, (n: number) => string> = {
  'many jobs': (n) => HEAD + plain(4 * n, ''),
  'many jobs with names in quotes': (n) => HEAD + plain(4 * n, '', (i) => `"j${i}"`),
  'many jobs with permissions': (n) => HEAD + plain(4 * n, '    permissions: {contents: read}\n'),
  'rows that jobs share': (n) => shared(n, `        include:\n${times(10 * n, () => '          - {k: 1}\n')}`),
  'names that jobs share': (n) => shared(n, times(10 * n, (i) => `        k${i}: [1]\n`)),
  'expressions that jobs share': (n) =>
    shared(n, `        include:\n${times(10 * n, () => '          - {k: "${{ github.ref }}"}\n')}`),
  'variables that jobs share': (n) =>
    `${HEAD}${first(`    env: &e\n${times(10 * n, (i) => `      K${i}: 1\n`)}`)}${others(n, 'runs-on: ubuntu-latest, env: *e')}`,
  'steps that jobs share': (n) =>
    `${HEAD}${first(times(10 * n, () => '      - run: x\n'))}${others(n, 'runs-on: ubuntu-latest')}`,
  'steps with names that jobs share': (n) =>
    `${HEAD}${first(times(10 * n, () => '      - run: "${{ steps.q.outputs.z }}"\n'))}${others(n, 'runs-on: ubuntu-latest')}`,
};

describe('twice the file is about twice the work', () => {
  it.each(Object.keys(FILES))('%s', (name) => {
    const [small, large] = [30, 60].map((n) => work(FILES[name](n)));
    expect([small.findings, large.findings]).toEqual([0, 0]); // every check ran to its end
    expect(large.calls / small.calls).toBeLessThan(2.4);
  });
});
