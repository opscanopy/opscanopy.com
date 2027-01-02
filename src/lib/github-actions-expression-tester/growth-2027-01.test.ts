/**
 * Repairs of January 2027: refused conditions (EX1, B11), `case()` (EX3), the
 * `?` of filter patterns (N1) and the success() GitHub adds by itself (N2).
 * Cases: docs/plans/growth-2027-01/spec-pipelines-renewal.md, section 1. Every
 * "refused" and "evaluates" below was read off GitHub's own expression parser.
 */
import { describe, it, expect } from 'vitest';
import { defaultContext, evaluateExpression, evaluateIfCondition, simulateTriggers, testGlob } from './engine';
import { exprResultHtml, exprSummaryText } from './render';
import type { EvalContext } from './types';

const withStatus = (jobStatus: EvalContext['jobStatus']): EvalContext => ({ ...defaultContext(), jobStatus });

describe('EX1 and B11: a broken condition is refused', () => {
  const REFUSED: Array<[string, string, string]> = [
    ['EX1-a', "github.ref = 'x'", 'Unexpected "=" at character 12. To compare two values, write ==.'],
    ['EX1-b', 'merge me', 'Unexpected "me" at character 7.'],
    ['EX1-c', 'always-deploy', 'GitHub does not know "always-deploy". To write text, put it in single quotes.'],
    ['EX1-d', 'nope()', 'GitHub does not know "nope". To write text, put it in single quotes.'],
    ['EX1-e', "github.actor == 'x", 'The text that starts at character 17 has no closing single quote.'],
    ['B11-a', '${{ github.ref == "refs/heads/main" }}', 'Use single quotes: GitHub expressions do not accept ". Problem at character 15.'],
    ['B11-b', 'github.ref == "refs/heads/main"', 'Use single quotes: GitHub expressions do not accept ". Problem at character 15.'],
    ['B11-c', 'github.ref == ‘main’', "Use straight single quotes ('). Problem at character 15."],
    ['a broken span in mixed text', "${{ nope }} == 'x'", 'GitHub does not know "nope". To write text, put it in single quotes.'],
    ['an expression that stops early', 'github.ref ==', 'The expression ends too early.'],
  ];
  for (const [id, input, message] of REFUSED) {
    it(`${id}: ${input}`, () => {
      const r = evaluateIfCondition(input);
      expect(r).toMatchObject({ error: message, value: null, rendered: '', truthy: false, stepRuns: false });
      expect(r.warnings).toEqual([]);
      expect(r.breakdown).toEqual([]);

      const html = exprResultHtml(r);
      expect(html).toContain('>ERROR<');
      expect(html).not.toMatch(/>TRUE<|>FALSE<|RUN|SKIP/);
      expect(html).toContain('GitHub refuses this workflow. The condition is not a valid expression, so no job starts.');
      expect(exprSummaryText(r)).toBe('error');
    });
  }

  it('escapes the visitor’s text in the message', () => {
    expect(exprResultHtml(evaluateIfCondition('a <img src=x>'))).not.toContain('<img');
  });

  for (const input of ["${{ github.event_name }} == 'push'", '${{ github.actor }} is me']) {
    it(`Keep: ${input} is still always true`, () => {
      const r = evaluateIfCondition(input);
      expect(r.error).toBeUndefined();
      expect(r.truthy).toBe(true);
      expect(r.warnings.map((w) => w.id)).toEqual(['literal-if-always-true']);
    });
  }

  // GitHub accepts all of these, so none may be called refused.
  for (const input of [
    "github.ref == 'refs/heads/main'", 'SUCCESS()', "GitHub.Ref == 'x'", 'true', 'True', 'FALSE', '-1 < 0', '+1 > 0', '-.5 < 0',
    "github.event.commits[0].message != ''", "github['ref'] == 'x'", "contains(github.event.issue.labels.*.name, 'bug')",
    "secrets.X != ''", '!cancelled()', "hashFiles('**/package-lock.json') != ''", "fromJSON('{\"a\":1}').a == 1", '0xff == 255', '0o17 == 15', 'NaN != NaN', '-Infinity < 0', "github.event.labels[*].name != ''",
    "case(true, 'a', 'b') == 'a'", "'it''s' != ''", 'github.event.pull_request.head.repo.full_name == github.repository',
  ]) {
    it(`not refused: ${input}`, () => {
      expect(evaluateIfCondition(input).error).toBeUndefined();
    });
  }

  it('an empty box is not an error, and its verdict stays', () => {
    const r = evaluateIfCondition('  ');
    expect(r.error).toBeUndefined();
    expect(r.impliedSuccess).toBe(false);
    expect(exprResultHtml(r)).toContain('>FALSE<');
  });

  it('a refused job if: starts no job in the trigger tab', () => {
    const res = simulateTriggers(
      'on: push\njobs:\n  a:\n    if: github.ref == "refs/heads/main"\n    runs-on: x\n  b:\n    runs-on: x\n',
      { event: 'push', branch: 'main' },
    );
    expect(res.workflowTriggered).toBe(false);
    expect(res.workflowReason).toContain('GitHub refuses this workflow');
    expect(res.workflowReason).toContain('"a"');
    expect(res.workflowReason).toContain('Use single quotes');
    expect(res.jobs.map((j) => j.decision)).toEqual(['not-evaluated', 'not-evaluated']);
    expect(res.jobs[0].reason).not.toContain('not triggered by this event');
  });
});

describe('numbers and [*], which the refusal must not catch', () => {
  // GitHub's lexer makes the sign part of the number and knows hex and octal.
  for (const [input, rendered] of [['-9.2', '-9.2'], ['-1 < 0', 'true'], ['0o17', '15'], ['-Infinity', '-Infinity'], ['+3', '3']]) {
    it(`${input} is ${rendered}`, () => {
      expect(evaluateExpression(input)).toMatchObject({ rendered, warnings: [] });
    });
  }

  it('[*] is the long form of .*', () => {
    const ctx = { steps: { a: { outputs: { id: '1' } }, b: { outputs: { id: '2' } } } };
    expect(evaluateExpression('steps[*].outputs.id', ctx).value).toEqual(['1', '2']);
  });
});

describe('EX3: case()', () => {
  it('returns the value of the first true predicate, else the last argument', () => {
    const r = evaluateExpression("case(github.ref == 'refs/heads/main', 'prod', 'dev')");
    expect(r.rendered).toBe('prod');
    expect(r.warnings).toEqual([]);
    expect(evaluateExpression("case(false, 'a', true, 'b', 'c')").rendered).toBe('b');
    expect(evaluateExpression("CASE(false, 'a', false, 'b', 'c')").rendered).toBe('c');
  });

  it('warns where the runner stops: a pair without its value, or a predicate that is no boolean', () => {
    for (const input of ["case(true, 'a')", "case(false, 'a', true, 'b')", "case('x', 'a', 'b')"]) {
      const r = evaluateExpression(input);
      expect(r.warnings.map((w) => w.id), input).toEqual(['case-arguments']);
      expect(r.value, input).toBeNull();
    }
  });

  it('is named in the list of known functions and explained in the breakdown', () => {
    expect(evaluateExpression('nope()').warnings[0].message).toContain('case');
    expect(evaluateExpression("case(true, 'a', 'b')").breakdown[0].meaning).not.toContain('unknown');
  });
});

describe('N1: ? is zero or one of the character before it', () => {
  const CASES: Array<[string, string, string, boolean]> = [
    ['N1-a', '*.ya?ml', 'foo.yml', true],
    ['N1-b', '*.ya?ml', 'foo.yaml', true],
    ['N1-c', '*.ya?ml', 'foo.yaaml', false],
    ['N1-d', '*.jsx?', 'page.js', true],
    ['N1-e', '*.jsx?', 'page.jsx', true],
    ['N1-f', '*.jsx?', 'page.jsxx', false],
    ['N1-g', 'v1?', 'v12', false],
    ['N1-h', 'v?', 'v1', false],
    ['N1-i', 'a[0-9]?b', 'ab', true],
    ['N1-j', 'a[0-9]?b', 'a77b', false],
    ['N1-k', 'a\\?b', 'a?b', true],
    ['N1-l', '*?', 'a/b', false],
    ['N1-m', '?what', 'what', true],
    ['after a plus', 'a+?', 'aaa', true],
    ['twice', 'ab??', 'a', true],
    ['after an escaped star', 'a\\*?b', 'ab', true],
    ['after an escaped backslash', 'a\\\\?b', 'ab', true],
  ];
  for (const [id, pattern, name, match] of CASES) {
    it(`${id}: ${pattern} ~ ${name}`, () => {
      expect(testGlob(name, pattern).matched).toBe(match);
    });
  }

  it('the whole simulator', () => {
    const yaml = "on:\n  push:\n    paths: ['*.ya?ml']\njobs:\n  a:\n    runs-on: x\n";
    const event = { event: 'push', branch: 'main', changedFiles: ['foo.yml'] };
    expect(simulateTriggers(yaml, event).workflowTriggered).toBe(true);
  });
});

describe('N2: GitHub adds success() by itself', () => {
  const MAIN = "github.ref == 'refs/heads/main'";
  const CASES: Array<[string, string, EvalContext['jobStatus'], boolean, boolean, boolean]> = [
    // id, input, status, implied, truthy, stepRuns
    ['N2-a', MAIN, 'failure', true, true, false],
    ['N2-b', MAIN, 'success', true, true, true],
    ['N2-c', MAIN, 'cancelled', true, true, false],
    ['N2-d', `\${{ ${MAIN} }}`, 'failure', true, true, false],
    ['N2-e', 'always()', 'failure', false, true, true],
    ['N2-f', 'ALWAYS()', 'failure', false, true, true],
    ['N2-g', 'failure()', 'failure', false, true, true],
    ['N2-h', '!cancelled()', 'failure', false, true, true],
    ['N2-i', `always() && ${MAIN}`, 'failure', false, true, true],
    ['N2-j', "success() || github.ref == 'x'", 'failure', false, false, false],
    ['N2-k', "contains('success()', 's')", 'failure', true, true, false],
    ['N2-l', 'true', 'failure', true, true, false],
    ['N2-m', "${{ github.event_name }} == 'push'", 'failure', true, true, false],
    ['N2-n', '${{ failure() }} x', 'failure', false, true, true],
  ];
  for (const [id, input, status, impliedSuccess, truthy, stepRuns] of CASES) {
    it(`${id}: ${input} after ${status}`, () => {
      const r = evaluateIfCondition(input, withStatus(status));
      expect(r).toMatchObject({ impliedSuccess, truthy, stepRuns });
      const html = exprResultHtml(r);
      expect(html).toContain(`would <strong>${stepRuns ? 'RUN' : 'SKIP'}</strong> the step`);
      expect(html).toContain(stepRuns ? '>TRUE<' : '>FALSE<');
      expect(exprSummaryText(r)).toBe(String(stepRuns));
      // No sentence on the panel may contradict the verdict.
      if (!stepRuns) expect(html).not.toMatch(/would RUN|runs on every event/);
    });
  }

  const SKIPPED =
    'The condition itself is true, but an earlier step failed or the run was cancelled, and GitHub adds success() by itself.';
  const HINT = 'To run after a failure, call a status function, such as failure() or always().';

  it('says why a true condition is skipped, and how to change it', () => {
    const html = exprResultHtml(evaluateIfCondition(MAIN, withStatus('failure')));
    expect(html).toContain(SKIPPED);
    expect(html).toContain(HINT);
  });

  it('shows the hint for a false condition too, and never when the status is success', () => {
    const off = evaluateIfCondition("github.ref == 'x'", withStatus('failure'));
    expect(exprResultHtml(off)).toContain(HINT);
    expect(exprResultHtml(off)).not.toContain(SKIPPED);
    expect(exprResultHtml(evaluateIfCondition(MAIN))).not.toContain(HINT);
    expect(exprResultHtml(evaluateIfCondition('always()', withStatus('failure')))).not.toContain(HINT);
  });

  it('explains the always-true condition after a failure', () => {
    const r = evaluateIfCondition("${{ github.event_name }} == 'push'", withStatus('failure'));
    expect(r.explanation).toContain(
      'The condition is always true, so it filters nothing. GitHub still adds success(), so the step is skipped after a failure.',
    );
    expect(evaluateIfCondition("${{ github.event_name }} == 'push'").explanation).toContain('The step runs on every event.');
  });

  it('reads the status from the step results when the context has no jobStatus', () => {
    const { jobStatus: _unused, ...rest } = defaultContext();
    expect(evaluateIfCondition(MAIN, { ...rest, stepConclusions: ['failure'] }).stepRuns).toBe(false);
  });
});
