import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { validate } from './engine';
import { examples } from './examples';
import { expressionBodies, references } from './expressions';
import { HOSTED_RUNNERS } from './github-names';
import { en } from './messages/en';
import { zoneExists } from './name-checks';
import { editDistance, nearestName, nearRunner } from './near-miss';
import type { Finding } from './types';

const run = (text: string): Finding[] => {
  const result = validate(text, en);
  expect(result.ok).toBe(true);
  return result.findings;
};
const brief = (list: Finding[]) => list.map((f) => `${f.id}:${f.line}`);

/** A workflow whose only findings come from the job body given here (first line is line 7). */
const job = (body: string): string =>
  `on: push\npermissions:\n  contents: read\njobs:\n  a:\n    runs-on: ubuntu-latest\n${body}\n`;
const steps = (body: string): string => job(`    steps:\n${body}`);

const saved = (
  JSON.parse(readFileSync(new URL('./fixtures/baseline-findings.json', import.meta.url), 'utf8')) as {
    cases: { name: string; input: string }[];
  }
).cases;
const input = (start: string): string => {
  const found = saved.find((c) => c.name.startsWith(start));
  if (!found) throw new Error(`no saved input "${start}"`);
  return found.input;
};

/* ── The goal of the change ──────────────────────────────────────────────── */

describe('the files from the brief', () => {
  it('SEVEN-MISTAKE FILE: seven mistakes give seven findings, one for each', () => {
    const found = run(input('seven mistakes'));
    expect(found).toHaveLength(7);
    expect(brief(found)).toEqual([
      'action-ref-missing:9', // actions/checkout without a version
      'unknown-key:11', // working-dir
      'unknown-key:12', // nme
      'runner-label-unknown:7', // ubuntu-latst
      'context-property-unknown:13', // github.evnt
      'step-ref-unknown:13', // steps.nope
      'matrix-var-undeclared:13', // matrix.os without a matrix
    ]);
  });

  it('SIX-MISTAKE FILE: the three names in three run steps give six findings', () => {
    const found = run(input('six mistakes'));
    expect(found).toHaveLength(6);
    expect(brief(found)).toEqual([
      'action-ref-missing:9',
      'unknown-key:11',
      'runner-label-unknown:7',
      'context-property-unknown:12',
      'step-ref-unknown:13',
      'matrix-var-undeclared:14',
    ]);
  });

  it('WRONG TIME ZONE: one warning on its line', () => {
    const found = run(input('time zone'));
    expect(brief(found)).toEqual(['schedule-timezone-unknown:4']);
    expect(found[0]).toMatchObject({
      severity: 'warning',
      title: 'The schedule time zone “Amercia/New_York” does not exist.',
    });
  });

  it.each(['parallel', 'background then wait', 'background then wait-all', 'background then cancel'])(
    'STEP FORM %s: no finding',
    (name) => {
      const found = saved.find((c) => c.name === name);
      expect(found).toBeDefined();
      expect(run(found!.input)).toEqual([]);
    },
  );
});

/* ── Nearest names ───────────────────────────────────────────────────────── */

describe('nearRunner', () => {
  it.each([
    ['ubuntu-latst', 'ubuntu-latest'],
    ['ubunut-latest', 'ubuntu-latest'],
    ['ubuntu_latest', 'ubuntu-latest'],
    ['ubuntulatest', 'ubuntu-latest'],
    ['ubunt-latst', 'ubuntu-latest'],
    ['Ubuntu-Latst', 'ubuntu-latest'],
    ['ubuntu-2404', 'ubuntu-24.04'],
    ['windows-lates', 'windows-latest'],
    ['macos-lastest', 'macos-latest'],
  ])('%s looks like %s', (label, near) => {
    expect(nearRunner(label, HOSTED_RUNNERS)).toBe(near);
  });

  it.each([
    'ubuntu-test',
    'ubuntu-large',
    'ubuntu',
    'linux-latest',
    'mac-latest',
    'ubuntu-20.04',
    'macos-13',
    'ubuntu-latest-8-cores',
    'my-ubuntu-latest',
    'ubuntu-24.04-gpu',
    'gpu',
    'build-01',
    'blacksmith-4vcpu-ubuntu-2404',
    'depot-ubuntu-24.04',
    'u'.repeat(5000),
    ...HOSTED_RUNNERS,
  ])('%s is not a near miss', (label) => {
    expect(nearRunner(label, HOSTED_RUNNERS)).toBeUndefined();
  });
});

describe('nearestName', () => {
  it('takes the one known name that continues or starts the wrong one', () => {
    expect(nearestName('working-dir', ['with', 'working-directory'])).toBe('working-directory');
    expect(nearestName('timeout', ['timeout-minutes', 'cancel-timeout-minutes'])).toBe('timeout-minutes');
  });

  it('allows one edit up to four letters, two for longer names', () => {
    expect(nearestName('nme', ['name', 'needs'])).toBe('name');
    expect(nearestName('nm', ['name'])).toBeUndefined();
    expect(nearestName('evnt', ['event'])).toBe('event');
    expect(nearestName('concurency', ['concurrency'])).toBe('concurrency');
  });

  it('gives nothing on a tie, for a stranger and for a very long name', () => {
    expect(nearestName('bat', ['cat', 'hat'])).toBeUndefined();
    expect(nearestName('zebra', ['name', 'uses'])).toBeUndefined();
    expect(nearestName('n'.repeat(61), ['name'])).toBeUndefined();
  });
});

/* ── Expressions ─────────────────────────────────────────────────────────── */

describe('expressionBodies', () => {
  it('reads every ${{ }} and does not end inside a quoted string', () => {
    expect(expressionBodies("a ${{ b }} c ${{ format('{{0}}', d) }}", false)).toEqual([
      ' b ',
      " format('{{0}}', d) ",
    ]);
  });

  it('reads an if: without marks as a whole, and only the marks when there are some', () => {
    expect(expressionBodies('github.ref', true)).toEqual(['github.ref']);
    expect(expressionBodies('${{ a }} && b', true)).toEqual([' a ']);
    expect(expressionBodies('github.ref', false)).toEqual([]);
  });

  it('ignores an expression that never closes', () => {
    expect(expressionBodies('echo ${{ github.evnt', false)).toEqual([]);
    expect(expressionBodies("${{ a }} ${{ 'open }}", false)).toEqual([' a ']);
  });
});

describe('references', () => {
  const texts = (body: string) => references(body).map((r) => r.text);

  it('gives the first name and its first property, in both spellings', () => {
    expect(references("github.event.name == steps['my id'].outputs.x")).toEqual([
      { root: 'github', prop: 'event', text: 'github.event' },
      { root: 'steps', prop: 'my id', text: "steps['my id']" },
    ]);
  });

  it('leaves out functions, literals, strings and numbers', () => {
    expect(texts("contains(github.ref, 'a.b') && TRUE || null != NaN && 0o17 < 1e3")).toEqual(['github.ref']);
  });

  it('gives a filter, a computed index and a whole context without a property', () => {
    expect(references('matrix.*')).toEqual([{ root: 'matrix', text: 'matrix' }]);
    expect(references('github[env.KEY]')).toEqual([
      { root: 'github', text: 'github' },
      { root: 'env', prop: 'KEY', text: 'env.KEY' },
    ]);
  });
});

/* ── Rules: what the case files do not show ──────────────────────────────── */

describe('texts', () => {
  it('names the nearest key, the place and the line', () => {
    expect(run(steps('      - run: npm test\n        working-dir: app'))).toEqual([
      {
        id: 'unknown-key',
        severity: 'error',
        title: 'Step 1 in job “a” has a key GitHub does not accept: “working-dir”.',
        detail: en['unknownKey.detail'],
        line: 9,
        remediation: 'Did you mean `working-directory`?',
      },
    ]);
  });

  it('lists only the keys a reusable-workflow job may have', () => {
    const [found] = run(
      'on: push\npermissions: {}\njobs:\n  a:\n    uses: ./.github/workflows/x.yml\n    zebra: 1\n',
    );
    expect(found.remediation).toContain('Keys accepted here: name, uses, with, secrets,');
    expect(found.remediation).not.toContain('runs-on');
  });

  it('points to ./ for an action of this repository', () => {
    const [found] = run(steps('      - uses: .github/actions/setup'));
    expect(found.remediation).toBe(
      'For an action in this repository, start the path with `./`: `./.github/actions/setup`.',
    );
  });

  it('shortens long visitor text and removes line breaks', () => {
    const [found] = run(steps(`      - run: x\n        "${'k'.repeat(40)}\\n${'k'.repeat(40)}": 1`));
    expect(found.title).toContain(`“${'k'.repeat(40)} ${'k'.repeat(18)}…”`);
  });

  it('never reads visitor text as a template', () => {
    const [found] = run(steps("      - run: x\n        '{job} $& {key}': 1"));
    expect(found.title).toContain('“{job} $& {key}”');
  });

  it('speaks of an empty time zone without a name', () => {
    const wf = "on:\n  schedule:\n    - cron: '0 0 * * *'\n      timezone:\npermissions: {}\njobs:\n  a:\n    runs-on: ubuntu-latest\n    steps:\n      - run: x\n";
    expect(run(wf).map((f) => f.title)).toEqual([en['timezone.titleEmpty']]);
  });
});

describe('repeats', () => {
  it('reports one name once and lists the other lines, inside one run block too', () => {
    const found = run(
      steps(
        '      - run: |\n          echo ${{ matrix.os }}\n          echo ${{ matrix.os }}\n      - run: echo ${{ matrix.OS }}',
      ),
    );
    expect(brief(found)).toEqual(['matrix-var-undeclared:9']);
    expect(found[0].detail).toBe(
      `${en['matrixNone.detail']} The same mistake is also on: line 10, line 11.`,
    );
  });

  it('lists at most five other lines', () => {
    const [found] = run(steps(Array(8).fill('      - run: echo ${{ steps.x.outputs.y }}').join('\n')));
    expect(found.detail).toContain('also on: line 9, line 10, line 11, line 12, line 13, ….');
  });

  it('says nothing about a repeat on the same line', () => {
    const [found] = run(steps('      - run: echo ${{ matrix.os }} ${{ matrix.os }}'));
    expect(found.detail).toBe(en['matrixNone.detail']);
  });
});

describe('lines', () => {
  it('does not take a longer name for the name', () => {
    const found = run(
      steps('      - run: |\n          echo ${{ matrix.os_version }}\n          echo ${{ matrix.os }}'),
    );
    expect(brief(found)).toEqual(['matrix-var-undeclared:9', 'matrix-var-undeclared:10']);
    expect(found[1].title).toContain('“matrix.os”');
  });

  it('finds a key in flow style and behind quotes', () => {
    expect(brief(run(steps("      - {run: x,\n         'nme': y}")))).toEqual(['unknown-key:9']);
  });
});

describe('one mistake, one finding', () => {
  it('a misspelled uses: on a job is not also a job without runs-on', () => {
    const wf = 'on: push\npermissions: {}\njobs:\n  a:\n    usess: ./.github/workflows/x.yml\n    steps:\n      - run: x\n';
    expect(brief(run(wf))).toEqual(['unknown-key:5']);
  });

  it('an action with an @ and nothing after it is named without the @', () => {
    const found = run(steps('      - uses: actions/checkout@'));
    expect(brief(found)).toEqual(['action-ref-missing:8']);
    expect(found[0].title).toContain('“actions/checkout”');
    expect(found[0].remediation).toContain('`actions/checkout@<full-commit-SHA>`');
  });
});

describe('silence', () => {
  it('leaves the labels of a runner group alone, but not those of an empty one', () => {
    const wf = (group: string) =>
      steps('      - run: x').replace('runs-on: ubuntu-latest', `runs-on: {group: ${group}, labels: ubuntu-latst}`);
    expect(run(wf('big'))).toEqual([]);
    expect(brief(run(wf('')))).toEqual(['runner-label-unknown:6']);
  });

  it('reads if: as a condition only where GitHub does', () => {
    expect(run(steps('      - run: x\n        env:\n          if: some words here'))).toEqual([]);
    expect(brief(run(steps('      - run: x\n        if: some == 1')))).toEqual(['expression-context-unknown:9']);
  });

  it('compares step ids without regard to capitals, as GitHub does', () => {
    const wf = (ref: string) =>
      steps(`      - id: Build\n        run: x\n      - run: echo \${{ ${ref}.outputs.x }}`);
    expect(run(wf('steps.build'))).toEqual([]);

    const found = run(wf('steps.biuld'));
    expect(brief(found)).toEqual(['step-ref-unknown:10']);
    expect(found[0].title).toContain('“steps.biuld”');
  });

  it('does not touch the seeded example, and that example has no time zone', () => {
    expect(examples[0].yaml).not.toContain('timezone');
  });
});

describe('zoneExists', () => {
  it.each(['America/New_York', 'UTC', 'utc', 'Etc/GMT+5', 'US/Eastern', 'Asia/Kolkata', 'america/new_york'])(
    '%s exists',
    (zone) => expect(zoneExists(zone)).toBe(true),
  );
  it.each(['Amercia/New_York', 'Mars/Olympus', '+05:30', '-03:00', 'UTC+2', 'Local', '', '${{ vars.TZ }}'])(
    '"%s" does not',
    (zone) => expect(zoneExists(zone)).toBe(false),
  );
});

/* ── Hostile input ───────────────────────────────────────────────────────── */

describe('hostile input neither throws nor hides a finding', () => {
  it.each(['__proto__', 'constructor', 'toString', 'hasOwnProperty'])('a name called %s', (name) => {
    const found = run(
      steps(
        `      - run: echo \${{ ${name}.x }} \${{ github.${name} }} \${{ steps.${name}.outputs.y }}\n        ${name}: 1`,
      ),
    );
    const ids = found.map((f) => f.id);
    expect(ids).toContain('unknown-key');
    expect(ids).toContain('expression-context-unknown');
    expect(ids).toContain('context-property-unknown');
    expect(ids).not.toContain('internal-analysis-incomplete');
  });

  it('a job called constructor', () => {
    expect(
      run('on: push\npermissions: {}\njobs:\n  constructor:\n    runs-on: ubuntu-latest\n    steps:\n      - run: x\n'),
    ).toEqual([]);
  });

  it('a parallel: group that contains itself', () => {
    const found = run(
      steps('      - parallel: &p\n          - run: x\n            nme: y\n          - parallel: *p'),
    );
    expect(found.map((f) => f.id)).toContain('unknown-key');
  });

  it('aliases that multiply', () => {
    const levels = Array.from({ length: 24 }, (_, i) => `    l${i + 1}: &l${i + 1} [*l${i}, *l${i}]`);
    const text = steps('      - run: x\n        nme: y') + `env:\n    l0: &l0 [x, x]\n${levels.join('\n')}\n`;
    expect(brief(run(text))).toEqual(['unknown-key:9']);
  });

  it('thousands of step ids and thousands of near misses, without a long wait', () => {
    const ids = Array.from({ length: 3000 }, (_, i) => `      - {id: step-${i}, run: x}`);
    const reads = Array.from({ length: 2000 }, (_, i) => `      - run: echo \${{ steps.stp-${i}.outcome }}`);
    const started = performance.now();
    expect(run(steps([...ids, ...reads].join('\n')))).toHaveLength(2000);
    // About 0.3 s; it was over a minute when every id was compared.
    expect(performance.now() - started).toBeLessThan(10_000);
  });

  it('an expression that never closes', () => {
    expect(brief(run(steps("      - run: echo ${{ github.evnt\n        nme: x")))).toEqual(['unknown-key:9']);
  });
});

/* ── YAML aliases: one map, used in many places ──────────────────────────── */

describe('a map shared by YAML aliases is checked once', () => {
  const HEAD = 'on: push\npermissions: {}\njobs:\n';
  const JOB = 'runs-on: ubuntu-latest, steps: [{run: x}]';
  const many = (line: (i: number) => string) => Array.from({ length: 50 }, (_, i) => line(i)).join('');

  it.each([
    ['container', '&m {image: x, nme: 1}', '*m', 'jobs.a.container'],
    ['services', '&m {db: {image: x, nme: 1}}', '*m', 'jobs.a.services.db'],
    ['services', '{db: &m {image: x, nme: 1}}', '{db: *m}', 'jobs.a.services.db'],
    ['environment', '&m {name: x, nme: 1}', '*m', 'jobs.a.environment'],
    ['strategy', '&m {fail-fast: true, nme: 1}', '*m', 'jobs.a.strategy'],
    ['defaults', '&m {run: {shell: bash}, nme: 1}', '*m', 'jobs.a.defaults'],
    ['concurrency', '&m {group: x, nme: 1}', '*m', 'jobs.a.concurrency'],
  ])('%s: %s in 51 jobs', (key, first, alias, path) => {
    const found = run(`${HEAD}  a: {${key}: ${first}, ${JOB}}\n${many((i) => `  b${i}: {${key}: ${alias}, ${JOB}}\n`)}`);
    expect(brief(found)).toEqual(['unknown-key:4']);
    expect(found[0].title).toContain(path);
  });

  /** One mistake for each check that runs per job or per step, all on one line. */
  const BAD_STEPS = '{uses: a/b, nme: 1}, {run: "${{ foo.x }} ${{ github.evnt }} ${{ steps.nope.x }} ${{ matrix.os }}"}';
  const EACH_ONCE = [
    'unknown-key:4',
    'action-ref-missing:4',
    'expression-context-unknown:4',
    'context-property-unknown:4',
    'step-ref-unknown:4',
    'matrix-var-undeclared:4',
  ];

  it('a whole job', () => {
    const found = run(
      `${HEAD}  a: &m {runs-on: ubuntu-latst, neds: x, steps: [${BAD_STEPS}]}\n${many((i) => `  b${i}: *m\n`)}`,
    );
    expect(brief(found).sort()).toEqual([...EACH_ONCE, 'unknown-key:4', 'runner-label-unknown:4'].sort());
    expect(found.every((f) => !/“b\d+”/.test(f.title))).toBe(true);
  });

  it('a list of steps', () => {
    const found = run(
      `${HEAD}  a: {runs-on: ubuntu-latest, steps: &m [${BAD_STEPS}]}\n${many((i) => `  b${i}: {runs-on: ubuntu-latest, steps: *m}\n`)}`,
    );
    expect(brief(found).sort()).toEqual([...EACH_ONCE].sort());
  });

  it('one step, in one job and in many', () => {
    const [uses, reads] = [BAD_STEPS.slice(0, 19), BAD_STEPS.slice(21)];
    const found = run(
      `${HEAD}  a: {runs-on: ubuntu-latest, steps: [&m ${uses}, &n ${reads}, *m, *n]}\n${many((i) => `  b${i}: {runs-on: ubuntu-latest, steps: [*m, {run: y}, *n]}\n`)}`,
    );
    expect(brief(found).sort()).toEqual([...EACH_ONCE].sort());
  });

  it.each([
    ['&m [ubuntu-latst]', '*m'],
    ['&m {labels: ubuntu-latst}', '*m'],
    ['{labels: &m [ubuntu-latst]}', '{labels: *m}'],
  ])('runner names: %s', (first, alias) => {
    const found = run(
      `${HEAD}  a: {runs-on: ${first}, steps: [{run: x}]}\n${many((i) => `  b${i}: {runs-on: ${alias}, steps: [{run: x}]}\n`)}`,
    );
    expect(brief(found)).toEqual(['runner-label-unknown:4']);
  });

  it('a schedule entry', () => {
    const found = run(
      `on: {schedule: [&m {cron: '0 0 * * *', timezone: Mars/X, nme: 1}, *m, *m]}\npermissions: {}\njobs: {a: {${JOB}}}\n`,
    );
    expect(brief(found)).toEqual(['unknown-key:1', 'schedule-timezone-unknown:1']);
  });

  it('a parallel: group used twice', () => {
    const found = run(steps('      - parallel: &m\n          - {run: x, nme: 1}\n      - parallel: *m'));
    expect(brief(found)).toEqual(['unknown-key:9']);
  });

  it('but in another place, where other keys are allowed, it is checked again', () => {
    const on = (rest: string) => `on: {push: &m {branches: [main], tags: [v1]${rest}}, pull_request: *m}\npermissions: {}\njobs: {a: {${JOB}}}\n`;
    const [found, ...more] = run(on(''));
    expect(found.title).toContain('on.pull_request');
    expect(more).toEqual([]);
    // A key that is wrong in both places is one mistake.
    expect(run(on(', nme: 1')).map((f) => f.id)).toEqual(['unknown-key', 'unknown-key']);
  });

  it('but a shared step is still wrong in the job where its names do not exist', () => {
    const found = run(
      [
        `${HEAD}  a:`,
        '    runs-on: ubuntu-latest',
        '    strategy: {matrix: {os: [x]}}',
        '    steps:',
        '      - {id: build, run: x}',
        '      - &m {run: "echo ${{ matrix.os }} ${{ steps.build.outcome }}"}',
        '  b:',
        '    runs-on: ubuntu-latest',
        '    steps: [*m]',
        '',
      ].join('\n'),
    );
    expect(brief(found)).toEqual(['step-ref-unknown:9', 'matrix-var-undeclared:9']);
    expect(found.every((f) => f.title.includes('“b”'))).toBe(true);
  });
});

/* ── Work: hostile files of 200 KB must not take long ────────────────────── */

describe('the work grows with the file, not with its square', () => {
  const fill = (line: (i: number) => string): string => {
    let text = '';
    for (let i = 0; text.length < 200_000; i++) text += line(i);
    return text;
  };
  /** Run `text`; stop the engine when `method` was called more than `limit` times. */
  const calls = <T extends object>(owner: T, method: keyof T & string, limit: number, work: () => void): number => {
    const real = owner[method] as (...args: unknown[]) => unknown;
    let count = 0;
    owner[method] = function (this: unknown, ...args: unknown[]) {
      if (++count > limit) throw new Error(`more than ${limit} calls of ${method}`);
      return Reflect.apply(real, this, args);
    } as T[keyof T & string];
    try {
      work();
    } finally {
      owner[method] = real as T[keyof T & string];
    }
    return count;
  };

  it('names that are not in the source, because of an escape', () => {
    const text = `${steps('      - run: "')}${fill((i) => `          \${{ \\x66oo.a${i} }}\n`)}          "\n`;
    let found: Finding[] = [];
    // About ten searches for each of the 7,000 lines; it was one for each pair of lines.
    calls(String.prototype, 'indexOf', 500_000, () => (found = run(text)));
    expect(brief(found)).toEqual(['expression-context-unknown:8']);
  });

  it('a name that spans two lines does not cost the names after it their lines', () => {
    const found = run(steps('      - run: |\n          ${{ github.\n          evnt }}\n          ${{ github.evt }}'));
    expect(brief(found)).toEqual(['context-property-unknown:9', 'context-property-unknown:11']);
  });

  it('runner names of 40 letters', () => {
    expect(calls(Math, 'min', 10, () => editDistance('a', 'b'))).toBeGreaterThan(0); // the unit counted below
    const letters = (i: number) => String(i).replace(/\d/g, (d) => 'abcdefghij'[+d]);
    // One job, because the search for job lines is slow with thousands of jobs.
    const names = fill((i) => `      - ${letters(i).padEnd(40, 'q')}\n`);
    const text = steps('      - run: x').replace(' ubuntu-latest', `\n${names}      - ubuntu-latst`);
    let found: Finding[] = [];
    // Far too long for every hosted runner, so no name is compared letter by letter.
    expect(calls(Math, 'min', 50_000, () => (found = run(text)))).toBeLessThan(50_000);
    // The last name is a real mistake: it shows that the whole list was read.
    expect(found.map((f) => f.title)).toEqual([expect.stringContaining('“ubuntu-latst”')]);
  });

  it('asks about each time zone once, in whatever case it is written', () => {
    const zones = ['America/New_York', 'america/new_york', 'Europe/Berlin'];
    const text = `permissions: {}\njobs: {a: {runs-on: ubuntu-latest, steps: [{run: x}]}}\non:\n  schedule:\n${fill((i) => `    - {cron: '0 0 * * *', timezone: ${zones[i % 3]}}\n`)}`;
    // UTC, New York and Berlin.
    expect(calls(Intl, 'DateTimeFormat', 100, () => expect(run(text)).toEqual([]))).toBeLessThanOrEqual(3);
  });
});
