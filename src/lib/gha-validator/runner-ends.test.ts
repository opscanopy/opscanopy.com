import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { validate } from './engine';
import * as names from './github-names';
import { en } from './messages/en';
import type { Finding } from './types';

const ID = 'runner-label-retired';
const workflow = (body: string): string =>
  `on: push\npermissions:\n  contents: read\njobs:\n  a:\n${body}    steps:\n      - run: echo hi\n`;
const runsOn = (value: string, strategy = ''): string => workflow(`    runs-on: ${value}\n${strategy}`);
const run = (text: string): Finding[] => {
  const result = validate(text, en);
  expect(result.ok).toBe(true);
  return result.findings;
};
const brief = (text: string) => run(text).map((f) => `${f.severity} ${f.id} ${f.line} ${/“([^”]*)”\. GitHub/.exec(f.title)?.[1]}`);

describe('a runner name with an end date', () => {
  it('names the job, the runner, the day, the name to use and the page of GitHub', () => {
    expect(run(runsOn('ubuntu-20.04'))).toEqual([
      {
        id: ID,
        severity: 'warning',
        title: 'Job “a” uses the runner “ubuntu-20.04”. GitHub’s end date for it is 2025-04-15.',
        detail:
          'From that day GitHub starts no job with this name, and planned test stops can fail jobs before it. A self-hosted runner with the same name keeps working.',
        line: 6,
        remediation:
          'Use `ubuntu-24.04` and run the workflow once to see that it still passes. GitHub’s announcement: https://github.com/actions/runner-images/issues/11101',
      },
    ]);
  });

  it.each([
    ['ubuntu-22.04', 'warning', '2027-04-17', 'ubuntu-24.04', '14254'],
    ['ubuntu-22.04-arm', 'warning', '2027-04-17', 'ubuntu-24.04-arm', '14254'],
    ['macos-15', 'info', '2027-11-29', 'macos-26', '15456'],
    ['macos-15-intel', 'info', '2027-11-29', 'macos-26-intel', '15456'],
    ['macos-15-large', 'info', '2027-11-29', 'macos-26-large', '15456'],
    ['macos-15-xlarge', 'info', '2027-11-29', 'macos-26-xlarge', '15456'],
    ['macos-14', 'warning', '2026-11-02', 'macos-26', '13518'],
    ['macos-14-large', 'warning', '2026-11-02', 'macos-26-large', '13518'],
    ['macos-14-xlarge', 'warning', '2026-11-02', 'macos-26-xlarge', '13518'],
    ['macos-13', 'warning', '2025-12-04', 'macos-26-intel', '13046'],
    ['macos-13-large', 'warning', '2025-12-04', 'macos-26-large', '13046'],
    ['macos-13-xlarge', 'warning', '2025-12-04', 'macos-26-xlarge', '13046'],
    ['windows-2019', 'warning', '2025-06-30', 'windows-2025', '12045'],
    ['ubuntu-20.04', 'warning', '2025-04-15', 'ubuntu-24.04', '11101'],
    ['macos-12', 'warning', '2024-12-03', 'macos-26-intel', '10721'],
    ['macos-12-large', 'warning', '2024-12-03', 'macos-26-large', '10721'],
    ['macos-12-xlarge', 'warning', '2024-12-03', 'macos-26-xlarge', '10721'],
    ['macos-11', 'warning', '2024-06-28', 'macos-26-intel', 'hosted-macos-runners/'],
    ['ubuntu-18.04', 'warning', '2023-04-03', 'ubuntu-24.04', '6002'],
    ['macos-10.15', 'warning', '2022-12-01', 'macos-26-intel', '5583'],
    ['windows-2016', 'warning', '2022-03-15', 'windows-2022', '4312'],
    ['ubuntu-16.04', 'warning', '2021-09-20', 'ubuntu-24.04', '3287'],
  ])('%s: %s, %s, use %s', (label, severity, date, next, page) => {
    const found = run(runsOn(label));
    expect(found.map((f) => `${f.id} ${f.severity}`)).toEqual([`${ID} ${severity}`]);
    expect(found[0].title).toContain(`is ${date}.`);
    expect(found[0].remediation).toContain(`Use \`${next}\` and`);
    expect(found[0].remediation!.endsWith(page)).toBe(true);
  });

  const matrix = (body: string) => `    strategy:\n      matrix:\n${body}`;
  const OS = '${{ matrix.os }}';

  it.each([
    ['capital letters, shown as typed', runsOn('Ubuntu-22.04'), [`warning ${ID} 6 Ubuntu-22.04`]],
    ['a list with one name', runsOn('[ubuntu-20.04]'), [`warning ${ID} 6 ubuntu-20.04`]],
    ['labels without a group', runsOn('{labels: ubuntu-20.04}'), [`warning ${ID} 6 ubuntu-20.04`]],
    [
      'matrix values and include rows, each on its own line',
      runsOn(OS, matrix('        os:\n          - ubuntu-latest\n          - ubuntu-20.04\n        include:\n          - os: windows-2019\n          - node: 22\n')),
      [`warning ${ID} 11 ubuntu-20.04`, `warning ${ID} 13 windows-2019`],
    ],
    ['no space in the expression', runsOn('${{matrix.os}}', matrix('        os: [macos-13]\n')), [`warning ${ID} 9 macos-13`]],
    [
      'a name once per job',
      runsOn(OS, matrix('        os: [macos-13, MACOS-13]\n        include:\n          - os: macos-13\n')),
      [`warning ${ID} 9 macos-13`],
    ],
  ])('%s', (_name, text, expected) => expect(brief(text)).toEqual(expected));

  it.each([
    ['self-hosted beside it', runsOn('[self-hosted, ubuntu-20.04]')],
    ['a runner group', runsOn('{group: g, labels: ubuntu-20.04}')],
    ['self-hosted beside a matrix value', runsOn(`[self-hosted, "${OS}"]`, matrix('        os: [ubuntu-20.04]\n'))],
    ['a deeper matrix path', runsOn('${{ matrix.cfg.os }}', matrix('        cfg:\n          - os: ubuntu-20.04\n'))],
    ['another matrix name', runsOn(OS, matrix('        os: [ubuntu-latest]\n        image: [ubuntu-20.04]\n'))],
    ['a matrix value that is a list', runsOn(OS, matrix('        os:\n          - [self-hosted, ubuntu-20.04]\n'))],
    ['a default in an expression', runsOn("${{ inputs.r || 'ubuntu-20.04' }}")],
    ['a name built in an expression', runsOn("${{ format('ubuntu-{0}', '20.04') }}")],
    ['a name without an end date', runsOn('ubuntu-24.04')],
    ['the runner of another company', runsOn('blacksmith-2vcpu-ubuntu-2204')],
    ['a name GitHub never had', runsOn('ubuntu-2004')],
    ['a misspelling in a matrix', runsOn(OS, matrix('        os: [ubuntu-latst, windows-latest]\n'))],
  ])('says nothing about %s', (_name, text) => {
    expect(run(text).filter((f) => f.id.startsWith('runner-label'))).toEqual([]);
  });

  it('a matrix shared by an alias is reported once, where it is written', () => {
    const second = `  b:\n    runs-on: ${OS}\n    strategy: *s\n    steps:\n      - run: echo hi\n`;
    const text = runsOn(OS, '    strategy: &s\n      matrix:\n        os: [ubuntu-20.04]\n') + second;
    expect(brief(text)).toEqual([`warning ${ID} 9 ubuntu-20.04`]);
  });

  it('an include row shared by an alias is reported once, where it is written', () => {
    const other = `  b:\n    runs-on: ${OS}\n    strategy: {matrix: {include: [*r]}}\n    steps:\n      - run: echo hi\n`;
    const text = runsOn(OS, matrix('        include:\n          - &r {os: ubuntu-20.04}\n')) + other;
    expect(brief(text)).toEqual([`warning ${ID} 10 ubuntu-20.04`]);
  });

  it('reads the first thousand values of a matrix list; GitHub runs at most 256 of them', () => {
    const list = (before: number) => runsOn(OS, matrix(`        os: [${'x, '.repeat(before)}ubuntu-20.04]\n`));
    expect(brief(list(999))).toEqual([`warning ${ID} 9 ubuntu-20.04`]);
    expect(brief(list(1000))).toEqual([]);
  });
});

describe('the table', () => {
  const { RUNNER_ENDS, HOSTED_RUNNERS } = names;

  it('holds 22 names, each once, and every replacement is a runner GitHub has and is not ending', () => {
    const all = RUNNER_ENDS.flatMap((r) => r.labels);
    expect(all).toHaveLength(22);
    expect(new Set(all).size).toBe(22);
    for (const row of RUNNER_ENDS) {
      expect(row.next).toHaveLength(row.labels.length);
      expect(row.date).toMatch(/^20\d\d-\d\d-\d\d$/);
      for (const next of row.next) {
        expect(HOSTED_RUNNERS).toContain(next);
        expect(all).not.toContain(next);
      }
    }
  });

  it('an ended name is not in the list of runners, a name that still works is', () => {
    // The day the lists were read; the engine itself knows no day.
    for (const { labels, date } of RUNNER_ENDS) {
      for (const label of labels) expect(HOSTED_RUNNERS.includes(label), label).toBe(date > '2027-01-01');
    }
  });

  it('no file of the engine reads the clock', () => {
    const folder = new URL('./', import.meta.url);
    const files = readdirSync(folder).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    expect(files).toContain('name-checks.ts');
    for (const file of files) {
      expect(readFileSync(new URL(file, folder), 'utf8'), file).not.toMatch(/new Date\b|Date\.now|performance\.now/);
    }
  });
});
