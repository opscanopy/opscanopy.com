/**
 * Nothing the validator said before the name checks (engine at 9925d96) may
 * change, apart from the false errors named here. Spec section 4 of
 * docs/plans/gha-validator-2026-12/spec.md is the source of every condition.
 */
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';
import { describe, expect, it } from 'vitest';
import { validate } from './engine';
import { repairInputs } from './fixtures/repair-inputs';
import { en } from './messages/en';
import type { Finding, ValidateResult } from './types';

const read = (path: string) => readFileSync(new URL(`./fixtures/${path}`, import.meta.url), 'utf8');

/** The ids of the brief's table "Names for the new findings". */
const NEW_IDS = new Set([
  'unknown-key',
  'runner-label-unknown',
  'runner-label-retired',
  'action-ref-missing',
  'expression-context-unknown',
  'context-property-unknown',
  'step-ref-unknown',
  'matrix-var-undeclared',
  'schedule-timezone-unknown',
]);

const run = (text: string): Finding[] => {
  const result = validate(text, en);
  expect(result.ok).toBe(true);
  return result.findings;
};

/* ── Part 1: the 12 saved inputs, byte for byte ──────────────────────────── */

describe('part 1: the saved inputs', () => {
  const { cases } = JSON.parse(read('baseline-findings.json')) as {
    cases: { name: string; input: string; result: ValidateResult }[];
  };
  const saved = (name: string) => {
    const found = cases.find((c) => c.name === name);
    if (!found) throw new Error(`no saved input "${name}"`);
    return found;
  };
  const UNDER_PARALLEL = 'security, same steps under parallel';

  /** The only findings that may be gone, each with its line. */
  const GONE: Record<string, number> = {
    [UNDER_PARALLEL]: 7,
    parallel: 8,
    'background then wait': 11,
    'background then wait-all': 11,
    'background then cancel': 11,
  };

  it('has all 12 inputs', () => {
    expect(cases).toHaveLength(12);
    for (const name of Object.keys(GONE)) saved(name);
  });

  it.each(cases.filter((c) => c.name !== UNDER_PARALLEL).map((c) => [c.name, c] as const))(
    '%s',
    (name, c) => {
      const kept = c.result.findings.filter(
        (f) => !(f.id === 'step-missing-action' && f.line === GONE[name]),
      );
      expect(c.result.findings.length - kept.length).toBe(name in GONE ? 1 : 0);
      const now = run(c.input).filter((f) => !NEW_IDS.has(f.id));
      expect(JSON.stringify(now)).toBe(JSON.stringify(kept));
    },
  );

  it('gives unsafe steps under parallel: the same security findings as flat steps', () => {
    const withoutLine = (list: Finding[]) => list.map((f) => JSON.stringify({ ...f, line: 0 }));
    const now = run(saved(UNDER_PARALLEL).input);
    expect(withoutLine(now)).toEqual(withoutLine(saved('security, flat steps').result.findings));
    expect(now.map((f) => f.line)).toEqual([8, 1, 11, 12, 8]);
  });
});

/* ── Part 2: old against new, on every case file and repair input ────────── */

type Doc = Record<string, any>;

const NEWER_SCOPES = 'artifact-metadata|code-quality|copilot-requests|drives|vulnerability-alerts';

const isExpression = (v: unknown) => typeof v === 'string' && /^\$\{\{[\s\S]*\}\}$/.test(v.trim());

/** `include:` is an expression, or has one as an item, so the matrix names are unknown. */
const dynamicInclude = (matrix: Doc | undefined) =>
  isExpression(matrix?.include) ||
  (Array.isArray(matrix?.include) && matrix.include.some((item: unknown) => isExpression(item)));

/** `run: true` or `run: 42`: a command that YAML does not read as text. */
const isBareCommand = (run: unknown) => typeof run === 'boolean' || typeof run === 'number';

const isMap = (v: unknown) => typeof v === 'object' && v !== null && !Array.isArray(v);

const jobIdIn = (title: string) => /[Jj]ob “(.*?)”/.exec(title)?.[1] ?? '';

/**
 * Does an expression of the job read `matrix.<name>`? Deliberately NOT the
 * engine's own reader, so that a fault there cannot excuse itself here.
 */
function readsMatrix(job: unknown, name: string): boolean {
  const bodies = JSON.stringify(job).match(/\$\{\{.*?\}\}/g) ?? [];
  const ref = new RegExp(`(?<![\\w.-])matrix\\.${name}(?![\\w-])`, 'i');
  return bodies.some((b) => ref.test(b.replace(/'[^']*'/g, "''")));
}

/** May this old finding be missing from the new result? An id that is not here may not. */
function mayDisappear(f: Finding, doc: Doc, now: Finding[]): boolean {
  const jobId = jobIdIn(f.title);
  const job = doc.jobs?.[jobId];
  const matrix = job?.strategy?.matrix;
  const typoIn = (start: string) => now.some((n) => n.id === 'unknown-key' && n.title.startsWith(start));

  switch (f.id) {
    case 'step-missing-action': {
      const step = Number(/^Step (\d+) /.exec(f.title)?.[1]);
      const raw = job.steps[step - 1];
      return (
        isBareCommand(raw.run) ||
        'wait-all' in raw ||
        ['parallel', 'wait', 'cancel'].some((k) => raw[k] !== undefined && raw[k] !== null) ||
        typoIn(`Step ${step} in job “${jobId}”`)
      );
    }
    case 'missing-on':
    case 'missing-jobs':
      return typoIn('The workflow has a top-level key');
    case 'job-missing-runs-on':
    case 'job-missing-steps':
      return typoIn(`Job “${jobId}” has a key`);
    case 'reusable-missing-ref':
    case 'reusable-unpinned-ref':
      return job.uses.trim().startsWith('$/');
    case 'strategy-shape':
      return isExpression(job.strategy);
    case 'strategy-fail-fast-type':
      return isExpression(job.strategy['fail-fast']);
    case 'strategy-max-parallel-type':
      return isExpression(job.strategy['max-parallel']);
    case 'unknown-trigger':
      return f.title.includes('“image_version”');
    case 'permissions-unknown-scope':
      return new RegExp(`^“(${NEWER_SCOPES})” is not a GitHub Actions permission scope`).test(f.title);
    case 'matrix-include-exclude-shape': {
      const value = matrix[/`(include|exclude):`/.exec(f.title)?.[1] ?? ''];
      return (
        isExpression(value) ||
        (Array.isArray(value) && value.every((item) => isMap(item) || isExpression(item)))
      );
    }
    case 'matrix-empty':
      return dynamicInclude(matrix);
    case 'matrix-var-undeclared': {
      const name = /`matrix\.(.*?)`/.exec(f.title)?.[1] ?? '';
      const combos: object[] = Array.isArray(matrix.include) ? matrix.include : [];
      const declared = [matrix, ...combos].flatMap((m) => Object.keys(m)).map((k) => k.toLowerCase());
      return (
        dynamicInclude(matrix) || declared.includes(name.toLowerCase()) || !readsMatrix(job, name)
      );
    }
    case 'pull-request-target-checkout-review':
      return now.some((n) => n.id === 'pull-request-target-checkout');
    default:
      return false;
  }
}

/** Lines that belong to a `parallel:` step, found by indentation. */
function parallelLines(text: string): Set<number> {
  const lines = text.split(/\r?\n/);
  const out = new Set<number>();
  lines.forEach((line, i) => {
    const m = /^(\s*(?:- )?)\s*["']?parallel["']?\s*:|^\s*- \{.*\bparallel:/.exec(line);
    if (!m) return;
    const indent = m[1]?.length ?? line.length;
    out.add(i + 1);
    for (let j = i + 1; j < lines.length; j++) {
      if (lines[j].trim() !== '' && lines[j].search(/\S/) < indent) break;
      out.add(j + 1);
    }
  });
  return out;
}

const STEP_FINDINGS = new Set([
  'pull-request-target-checkout',
  'unpinned-action',
  'unpinned-first-party-action',
  'step-missing-action',
  'step-uses-and-run',
  'step-empty-uses',
  'step-not-mapping',
  'secrets-in-if',
]);

/** May this finding be new? */
function mayAppear(f: Finding, doc: Doc, text: string): boolean {
  if (NEW_IDS.has(f.id)) return true;
  if (f.id === 'step-uses-and-run' && !parallelLines(text).has(f.line ?? 0)) {
    const [, step, jobId] = /^Step (\d+) in job “(.*?)”/.exec(f.title) ?? [];
    return isBareCommand(doc.jobs[jobId].steps[Number(step) - 1].run);
  }
  if (STEP_FINDINGS.has(f.id)) return parallelLines(text).has(f.line ?? 0);
  if (f.id === 'pull-request-target-checkout-review' || f.id === 'job-missing-permissions') {
    return parallelLines(text).size > 0;
  }
  if (f.id === 'matrix-dynamic-unchecked') {
    const { strategy } = doc.jobs[jobIdIn(f.title)];
    return isExpression(strategy) || dynamicInclude(strategy.matrix);
  }
  if (f.id === 'permissions-unknown-scope') {
    return new RegExp(`^\`(${NEWER_SCOPES}): .*\` is not a valid permission level`).test(f.title);
  }
  return false;
}

describe('part 2: old against new', () => {
  const before = JSON.parse(read('before.json')) as Record<string, Finding[]>;

  it('covers all case files and repair inputs', () => {
    const cases = ['cases-names', 'cases-steps'].flatMap((folder) =>
      Object.keys(JSON.parse(read(`${folder}/expected.json`)) as object).map((n) => `${folder}/${n}`),
    );
    const repairs = Object.keys(repairInputs).map((n) => `repairs/${n}`);
    expect(Object.keys(before).sort()).toEqual([...cases, ...repairs].sort());
  });

  it.each(Object.keys(before))('%s', (name) => {
    const text = name.startsWith('repairs/') ? repairInputs[name.slice(8)] : read(`${name}.yml`);
    const doc = yaml.load(text) as Doc;
    const now = run(text);
    const oldRows = before[name].map((f) => JSON.stringify(f));
    const newRows = now.map((f) => JSON.stringify(f));

    const lost = before[name].filter((f) => !newRows.includes(JSON.stringify(f)));
    const gained = now.filter((f) => !oldRows.includes(JSON.stringify(f)));
    expect(lost.filter((f) => !mayDisappear(f, doc, now))).toEqual([]);
    expect(gained.filter((f) => !mayAppear(f, doc, text))).toEqual([]);
    expect(newRows.filter((r) => oldRows.includes(r))).toEqual(oldRows.filter((r) => newRows.includes(r)));
  });
});

/* ── Part 3: the edges of the repairs ────────────────────────────────────── */

describe('part 3: a repair removes the false error and nothing beside it', () => {
  const before = JSON.parse(read('before.json')) as Record<string, Finding[]>;
  const now = (name: string) => run(repairInputs[name]);
  const old = (name: string) => before[`repairs/${name}`];

  it('has a result from before for every input', () => {
    for (const name of Object.keys(repairInputs)) expect(old(name)).toBeDefined();
  });

  it.each([
    'two counted writes and a new name',
    'all five new names',
    'copilot-requests with read',
    'self reference',
    'self reference with a version',
    'limits from expressions',
    'event image_version',
  ])('%s: the false error is gone', (name) => {
    expect(old(name).length).toBeGreaterThan(0);
    expect(now(name)).toEqual([]);
  });

  it.each([
    'typo of a new name',
    'unrelated wrong name',
    'other repository on a branch',
    'other repository without a version',
    'dollar sign without a slash',
    'limits in quotes',
    'limits that only contain an expression',
    'typo of image_version',
    'event pull_request_comment',
    'strategy as plain text',
    'strategy as text with an expression in it',
    'include item as plain text',
    'expressions where GitHub allows none',
    'jobs from an expression',
    'trigger from an expression',
  ])('%s: the true error stays, word for word', (name) => {
    expect(old(name).length).toBeGreaterThan(0);
    expect(now(name)).toEqual(old(name));
  });

  it.each([
    ['strategy from an expression', 7],
    ['include item from an expression', 10],
    ['include with nothing but an expression item', 9],
  ])('%s: only the note that the matrix is unknown, on line %i', (name, line) => {
    expect(old(name).map((f) => f.id)).not.toContain('matrix-dynamic-unchecked');
    expect(now(name).map((f) => `${f.id} ${f.line}`)).toEqual([`matrix-dynamic-unchecked ${line}`]);
  });

  it('exclude item from an expression: adds no name, so a missing name is still reported', () => {
    const name = 'exclude item from an expression';
    expect(now(name)).toEqual(old(name).filter((f) => f.id !== 'matrix-include-exclude-shape'));
    expect(now(name).map((f) => f.id)).toEqual(['matrix-var-undeclared']);
  });

  it('plain text beside an expression in include: the true error stays, with the note', () => {
    const name = 'include with plain text beside an expression';
    const [error, note] = now(name);
    expect(now(name)).toHaveLength(2);
    expect(old(name)).toContainEqual(error);
    expect(error.id).toBe('matrix-include-exclude-shape');
    expect(note.id).toBe('matrix-dynamic-unchecked');
  });

  it('unsafe job with a strategy from an expression: every security finding stays, word for word', () => {
    const name = 'unsafe job with a strategy from an expression';
    const kept = old(name).filter((f) => f.id !== 'strategy-shape');
    expect(kept.length).toBeGreaterThanOrEqual(7);
    expect(now(name).filter((f) => f.id !== 'matrix-dynamic-unchecked')).toEqual(kept);
    expect(now(name).filter((f) => f.id === 'matrix-dynamic-unchecked').map((f) => f.line)).toEqual([5, 14]);
  });

  it('does not count a new permission name as a write', () => {
    const result = now('three counted writes and a new name');
    expect(result).toEqual(
      old('three counted writes and a new name').filter((f) => f.id === 'permissions-broad-write'),
    );
    expect(result[0].title).toContain('3 write scopes');
  });

  it('reports a wrong level for a new permission name as a wrong level', () => {
    const [was] = old('new name with a wrong level');
    const result = now('new name with a wrong level');
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ id: was.id, severity: was.severity, line: was.line });
    expect(result[0].title).toContain('is not a valid permission level');
  });

  it('keeps the other checks of a job that calls its own repository', () => {
    const name = 'self reference with inherited secrets and runs-on';
    expect(now(name)).toEqual(old(name).filter((f) => f.id !== 'reusable-missing-ref'));
    expect(now(name).map((f) => f.id)).toEqual(['reusable-forbidden-keys', 'reusable-secrets-inherit']);
  });
});
