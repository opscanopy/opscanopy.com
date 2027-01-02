/**
 * The pure HTML builders shared by the playground's server-rendered seed and
 * its client re-render. If these two ever diverge, a no-JS visitor (and every
 * AI crawler, which does not run JS) sees different markup from a browser.
 */
import { describe, it, expect } from 'vitest';
import { validate } from './engine';
import { examples } from './examples';
import { allMessages } from './messages/all';
import { en } from './messages/en';
import { escapeHtml } from '../escape-html';
import { resultsHtml, resultSummary, errorHtml, findingHtml, EMPTY_HTML, ICON_CHECK, ICON_ERROR, ICON_FIX, ICON_INFO, ICON_WARNING } from './render';
import type { Finding, ValidateResult } from './types';

const seed = validate(examples[0].yaml, en); // "Vulnerable workflow"

const clean: ValidateResult = { ok: true, findings: [], summary: { errors: 0, warnings: 0, infos: 0 } };
const broken: ValidateResult = {
  ok: false,
  error: 'bad indentation of a mapping entry (3:5)',
  findings: [],
  summary: { errors: 0, warnings: 0, infos: 0 },
};

describe('resultsHtml', () => {
  it('renders the seeded vulnerable workflow findings into static HTML', () => {
    const html = resultsHtml(seed, en);
    expect(seed.ok).toBe(true);
    expect(html).toContain('pull_request_target checks out untrusted PR code.');
    expect(html).toContain('class="gha-row gha-row--error"');
    expect(html).toMatch(/<span class="gha-line">Line \d+<\/span>/);
    expect(html).toContain('<div class="gha-fix">');
  });

  it('groups findings error → warning → info with a count per group', () => {
    const html = resultsHtml(seed, en);
    const errors = html.indexOf('Errors <span aria-hidden="true">·</span>');
    const warnings = html.indexOf('Warnings <span aria-hidden="true">·</span>');
    expect(errors).toBeGreaterThanOrEqual(0);
    expect(warnings).toBeGreaterThan(errors);
  });

  it('renders the success frame for a clean workflow', () => {
    const html = resultsHtml(clean, en);
    expect(html).toContain('No issues found.');
    expect(html).toContain('gha-success');
  });

  it('renders the parse-error banner for ok:false', () => {
    const html = resultsHtml(broken, en);
    expect(html).toContain('Could not parse workflow');
    expect(html).toContain('bad indentation of a mapping entry (3:5)');
  });

  it('never emits a live region or a time-dependent value', () => {
    const html = resultsHtml(seed, en);
    expect(html).not.toContain('aria-live');
    expect(html).not.toMatch(/\d+\s?ms\b/);
  });
});

/** One finding of each severity, input order deliberately not the display order. */
const mixed: ValidateResult = {
  ok: true,
  findings: [
    { id: 'c', severity: 'info', title: 'Info title', detail: '' },
    { id: 'a', severity: 'error', title: 'Error title', detail: 'Error detail', line: 7, remediation: 'Write `a`.' },
    { id: 'b', severity: 'warning', title: 'Warning title', detail: 'Warning detail', line: 9 },
  ],
  summary: { errors: 1, warnings: 1, infos: 1 },
};

/** The findings markup as it was before the verdict existed, byte for byte. */
const MIXED_GROUPS =
  '<div class="gha-group"><p class="gha-group__head">Errors <span aria-hidden="true">·</span> 1</p>' +
  '<div class="gha-row gha-row--error">' + ICON_ERROR +
  '<div class="gha-row__body"><div class="gha-row__head"><span class="gha-pill gha-pill--error">error</span>' +
  '<span class="gha-row__title"><span class="sr-only">Error: </span>Error title</span>' +
  '<span class="gha-line">Line 7</span></div><p class="gha-row__detail">Error detail</p>' +
  '<div class="gha-fix">' + ICON_FIX + '<div><span class="gha-fix__label">Fix</span>' +
  '<p class="gha-fix__text">Write <code>a</code>.</p></div></div></div></div></div>' +
  '<div class="gha-group"><p class="gha-group__head">Warnings <span aria-hidden="true">·</span> 1</p>' +
  '<div class="gha-row gha-row--warning">' + ICON_WARNING +
  '<div class="gha-row__body"><div class="gha-row__head"><span class="gha-pill gha-pill--warning">warning</span>' +
  '<span class="gha-row__title"><span class="sr-only">Warning: </span>Warning title</span>' +
  '<span class="gha-line">Line 9</span></div><p class="gha-row__detail">Warning detail</p></div></div></div>' +
  '<div class="gha-group"><p class="gha-group__head">Info <span aria-hidden="true">·</span> 1</p>' +
  '<div class="gha-row gha-row--info">' + ICON_INFO +
  '<div class="gha-row__body"><div class="gha-row__head"><span class="gha-pill gha-pill--info">info</span>' +
  '<span class="gha-row__title"><span class="sr-only">Info: </span>Info title</span></div></div></div></div>';

const count = (html: string, needle: string): number => html.split(needle).length - 1;

describe.each(Object.entries(allMessages))('the verdict, %s', (_lang, m) => {
  const scope =
    '<div class="gha-scope">' +
    `<p class="gha-scope__row"><span class="gha-scope__label">${escapeHtml(m['verdict.checkedLabel'])}</span> ${escapeHtml(m['verdict.checked'])}</p>` +
    `<p class="gha-scope__row"><span class="gha-scope__label">${escapeHtml(m['verdict.notCheckedLabel'])}</span> ${escapeHtml(m['verdict.notChecked'])}</p>` +
    '</div>';

  it('clean: the title, then both lines, inside the success frame', () => {
    expect(resultsHtml(clean, m)).toBe(
      '<div class="gha-success gha-scope-clean">' + ICON_CHECK +
        `<div><p class="gha-success__title">${escapeHtml(m['verdict.cleanTitle'])}</p>${scope}</div></div>`,
    );
  });

  it('with findings: the unchanged groups, then both lines, and no clean title', () => {
    expect(resultsHtml(mixed, m)).toBe(MIXED_GROUPS + scope);
  });

  it('parse error: the banner alone', () => {
    expect(resultsHtml(broken, m)).toBe(errorHtml(broken.error!));
  });

  it('an incomplete analysis claims nothing about what was checked', () => {
    const incomplete: ValidateResult = {
      ...mixed,
      findings: [...mixed.findings, { id: 'internal-analysis-incomplete', severity: 'info', title: 'Some checks could not complete.', detail: '' }],
    };
    const html = resultsHtml(incomplete, m);
    expect(html).toContain('Some checks could not complete.');
    expect(html).toContain('Error title');
    expect(html).not.toContain('gha-scope');
    expect(html).not.toContain('gha-success');
  });

  it('shows the merge key << as text, never as markup', () => {
    for (const result of [clean, mixed]) {
      const html = resultsHtml(result, m);
      expect(html).toContain('(&lt;&lt;)');
      expect(html).not.toContain('<<');
    }
  });

  it('leaves the status summary in English', () => {
    expect(resultSummary(clean).text).toBe('No issues');
    expect(resultSummary(mixed).text).toBe('1 error · 1 warning · 1 info');
    expect(resultSummary(broken).text).toBe('Parse error');
  });
});

/** The new checks. The list is written out again on purpose: an id that drops
 *  out of render.ts, or an old one that gets in, has to fail here. */
const NEW_IDS = [
  'unknown-key',
  'runner-label-unknown',
  'runner-label-retired',
  'action-ref-missing',
  'expression-context-unknown',
  'context-property-unknown',
  'step-ref-unknown',
  'schedule-timezone-unknown',
];
const SEVERITIES = ['error', 'warning', 'info'] as const;
const HEADS = { error: 'Errors', warning: 'Warnings', info: 'Info' };

const resultOf = (findings: Finding[]): ValidateResult => {
  const n = (s: string) => findings.filter((f) => f.severity === s).length;
  return { ok: true, findings, summary: { errors: n('error'), warnings: n('warning'), infos: n('info') } };
};
const newFinding = (i: number, severity: Finding['severity'] = 'error', id = NEW_IDS[i % NEW_IDS.length]): Finding => ({
  id, severity, title: `new-${i}.`, detail: 'd', line: i + 1, remediation: 'Write `a`.',
});
const newOnes = (n: number) => Array.from({ length: n }, (_, i) => newFinding(i));
const titles = (html: string) => [...html.matchAll(/<\/span>((?:new|old)-\d+\.)<\/span>/g)].map((m) => m[1]);
/** The panel without a limit, as it was before there was one. */
const unlimited = (r: ValidateResult, m: typeof en) =>
  SEVERITIES.map((s) => [s, r.findings.filter((f) => f.severity === s)] as const)
    .filter(([, list]) => list.length > 0)
    .map(
      ([s, list]) =>
        `<div class="gha-group"><p class="gha-group__head">${HEADS[s]} <span aria-hidden="true">·</span> ${list.length}</p>` +
        `${list.map(findingHtml).join('')}</div>`,
    )
    .join('') + resultsHtml(clean, m).match(/<div class="gha-scope">.*?<\/div>/)![0];

describe('at most 200 findings of the new checks are drawn', () => {
  it.each(Object.entries(allMessages))('%s: the seeded example and 200 new findings are as before', (_lang, m) => {
    const example = validate(examples[0].yaml, m);
    expect(resultsHtml(example, m)).toBe(unlimited(example, m));
    const full = resultOf(newOnes(200));
    expect(resultsHtml(full, m)).toBe(unlimited(full, m));
  });

  it.each(Object.entries(allMessages))('%s: 201 give 200 rows and one line with 1, before the verdict', (_lang, m) => {
    const html = resultsHtml(resultOf(newOnes(201)), m);
    expect(count(html, 'class="gha-row gha-row--')).toBe(200);
    const line = `<p class="gha-more">${escapeHtml(m['list.more'].replace('{count}', '1'))}</p>`;
    expect(html).toContain(`</div>${line}<div class="gha-scope">`);
    expect(count(html, 'gha-more')).toBe(1);
    expect(line).toMatch(/: 1<\/p>$/);
    expect(html).not.toMatch(/aria-live|role=/);
  });

  it('draws every old finding among 300 new ones, in the same order', () => {
    // Old and new take turns, over all three severities.
    const oldIds = ['matrix-var-undeclared', 'matrix-dynamic-unchecked', 'step-missing-action', 'script-injection'];
    const findings = Array.from({ length: 300 }, (_, i): Finding[] => [
      newFinding(i, SEVERITIES[i % 3]),
      { id: oldIds[i % 4], severity: SEVERITIES[i % 3], title: `old-${i}.`, detail: '' },
    ]).flat();
    const result = resultOf(findings);
    const html = resultsHtml(result, en);

    const all = titles(unlimited(result, en));
    let seen = 0;
    const expected = all.filter((t) => t.startsWith('old-') || ++seen <= 200);
    expect(all).toHaveLength(600);
    expect(titles(html)).toEqual(expected);
    expect(titles(html).filter((t) => t.startsWith('old-'))).toHaveLength(300);
    expect(html).toContain('not shown: 100</p>');
    for (const s of SEVERITIES) expect(html).toContain(`${HEADS[s]} <span aria-hidden="true">·</span> 200</p>`);
    expect(resultSummary(result).text).toBe('200 errors · 200 warnings · 200 info');
  });

  it('counts over all groups, and a group without a drawn row keeps its number', () => {
    const html = resultsHtml(resultOf([...newOnes(250), newFinding(250, 'warning'), newFinding(251, 'warning')]), en);
    expect(titles(html)).toHaveLength(200);
    expect(html).toContain('Errors <span aria-hidden="true">·</span> 250</p>');
    expect(html).toContain('Warnings <span aria-hidden="true">·</span> 2</p></div><p class="gha-more">');
    expect(html).toContain('not shown: 52</p>');
  });

  it.each(NEW_IDS)('limits %s', (id) => {
    const html = resultsHtml(resultOf(Array.from({ length: 201 }, (_, i) => newFinding(i, 'warning', id))), en);
    expect(titles(html)).toHaveLength(200);
  });

  it('never limits an id that main has', () => {
    const old = [...new Set(examples.flatMap((e) => validate(e.yaml, en).findings.map((f) => f.id)))]
      .concat('matrix-var-undeclared', 'matrix-dynamic-unchecked', 'internal-analysis-incomplete')
      .filter((id) => !NEW_IDS.includes(id));
    for (const id of old) {
      const html = resultsHtml(resultOf(Array.from({ length: 201 }, (_, i) => newFinding(i, 'error', id))), en);
      expect(titles(html), id).toHaveLength(201);
      expect(html, id).not.toContain('gha-more');
    }
  });

  it('says it too when the analysis stopped early', () => {
    const stopped: Finding = { id: 'internal-analysis-incomplete', severity: 'info', title: 'Stopped.', detail: '' };
    const html = resultsHtml(resultOf([...newOnes(201), stopped]), en);
    expect(html).toMatch(/not shown: 1<\/p>$/);
    expect(html).not.toContain('gha-scope');
  });

  it('escapes the line', () => {
    const html = resultsHtml(resultOf(newOnes(201)), { ...en, 'list.more': '<img src=x>"& {count}' });
    expect(html).toContain('<p class="gha-more">&lt;img src=x&gt;&quot;&amp; 1</p>');
  });
});

describe('hostile text', () => {
  const EVIL = '<img src=x onerror=alert(1)>"&\'`';
  const NOT_ESCAPED = /<img|&(?!amp;|lt;|gt;|quot;|#39;)/;

  it('escapes all five verdict messages, with the text still readable', () => {
    const messages = Object.fromEntries(Object.keys(en).map((k) => [k, EVIL])) as typeof en;
    expect(count(resultsHtml(clean, messages), escapeHtml(EVIL))).toBe(5);
    expect(count(resultsHtml(mixed, messages), escapeHtml(EVIL))).toBe(4);
    for (const result of [clean, mixed]) expect(resultsHtml(result, messages)).not.toMatch(NOT_ESCAPED);
  });

  // Through the real engine: visitor text reaches titles, details and fixes.
  const quoted = JSON.stringify(EVIL);
  const job = (steps: string, runsOn = 'ubuntu-latest', on = 'on: push') =>
    `${on}\npermissions:\n  contents: read\njobs:\n  a:\n    runs-on: ${runsOn}\n    steps:\n${steps}`;
  const run = '      - run: echo hi\n';
  const cases: [name: string, id: string, yaml: string, shown: string][] = [
    ['a step key', 'unknown-key', job(`      - run: echo hi\n        ${quoted}: x\n`), EVIL],
    ['a time zone', 'schedule-timezone-unknown', job(run, 'ubuntu-latest', `on:\n  schedule:\n    - cron: "0 5 * * *"\n      timezone: ${quoted}`), EVIL],
    ['a job name', 'runner-label-unknown', job(run, 'ubuntu-latst').replace('  a:\n', `  ${quoted}:\n`), EVIL],
    // A runner name must be within one edit of a real one to be reported at all.
    ['a runner name with <', 'runner-label-unknown', job(run, '"ubuntu-latest<"'), 'ubuntu-latest<'],
    ['a runner name with "', 'runner-label-unknown', job(run, "'ubuntu-latest\"'"), 'ubuntu-latest"'],
    ['a runner name with &', 'runner-label-unknown', job(run, '"ubuntu-latest&"'), 'ubuntu-latest&'],
    [
      'a step id',
      'step-ref-unknown',
      job(`      - run: |\n          echo \${{ steps['${EVIL.replaceAll("'", "''")}'].outputs.x }}\n`),
      EVIL,
    ],
  ];
  it.each(cases)('escapes %s that came through the engine', (_name, id, yaml, shown) => {
    for (const m of Object.values(allMessages)) {
      const result = validate(yaml, m);
      const hit = result.findings.filter((f) => f.id === id);
      expect(hit, JSON.stringify(result)).not.toHaveLength(0);
      expect(hit[0].title).toContain(shown);
      const html = resultsHtml(result, m);
      expect(html).not.toMatch(NOT_ESCAPED);
      expect(html).toContain(escapeHtml(shown));
      // Without our own tags, nothing that could open a tag or an attribute is left.
      expect(html.replace(/<\/?(?:div|p|span|code|svg|circle|path)\b[^<>]*>/g, '')).not.toMatch(/[<>"']/);
    }
  });
});

describe('findingHtml', () => {
  it('escapes finding text rather than trusting it as markup', () => {
    const evil: Finding = {
      id: 'x',
      severity: 'warning',
      title: '<img src=x onerror=alert(1)>',
      detail: 'a & b < c',
      remediation: 'Use `permissions: read-all` & pin <sha>',
    };
    const html = findingHtml(evil);
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&lt;img');
    expect(html).toContain('a &amp; b &lt; c');
    // Backticks become inline code; everything else stays escaped.
    expect(html).toContain('<code>permissions: read-all</code>');
    expect(html).toContain('&lt;sha&gt;');
  });

  it('draws backticks as code in the title and the detail, not only in the fix', () => {
    const html = findingHtml({ id: 'x', severity: 'error', title: 'No `on:` trigger.', detail: 'Add `on: push` or `on: pull_request`.' });
    expect(html).toContain('</span>No <code>on:</code> trigger.</span>');
    expect(html).toContain('<p class="gha-row__detail">Add <code>on: push</code> or <code>on: pull_request</code>.</p>');
  });

  it('escapes first: markup between backticks stays text', () => {
    const evil = '`<img src=x onerror=alert(1)>` "`<`/code>`"';
    const html = findingHtml({ id: 'x', severity: 'error', title: evil, detail: evil });
    expect(count(html, '<code>&lt;img src=x onerror=alert(1)&gt;</code> &quot;<code>&lt;</code>/code&gt;`&quot;')).toBe(2);
    expect(html).not.toContain('<img');
    expect(count(html, '<code>')).toBe(count(html, '</code>'));
  });

  it.each(['“a`b` c”', '„a`b` c“', '« a`b` c »'])('leaves the quoted text %s of the visitor as written', (quoted) => {
    const html = findingHtml({ id: 'x', severity: 'error', title: `Key ${quoted} in \`on:\`.`, detail: '' });
    expect(html).toContain(`Key ${quoted} in <code>on:</code>.`);
  });

  it.each(examples.map((e) => [e.label, e.yaml]))('example "%s" shows no backtick', (_label, text) => {
    expect(resultsHtml(validate(text, en), en)).not.toContain('`');
  });

  it('coerces an unknown severity to info', () => {
    const f = { id: 'x', severity: 'fatal', title: 't', detail: 'd' } as unknown as Finding;
    expect(findingHtml(f)).toContain('gha-row--info');
  });
});

describe('resultSummary', () => {
  it('counts the seed and flags it as an error tone', () => {
    const s = resultSummary(seed);
    expect(s.text).toMatch(/^\d+ errors? · \d+ warnings?/);
    expect(s.tone).toBe('error');
  });

  it('reads "No issues" in a muted tone for a clean workflow', () => {
    expect(resultSummary(clean)).toEqual({ text: 'No issues', tone: 'mute' });
  });

  it('reads "Parse error" for ok:false', () => {
    expect(resultSummary(broken)).toEqual({ text: 'Parse error', tone: 'error' });
  });
});

describe('errorHtml / EMPTY_HTML', () => {
  it('escapes the diagnostic message', () => {
    expect(errorHtml('bad <input>')).toContain('bad &lt;input&gt;');
  });

  it('keeps the empty-state copy the script and the markup agree on', () => {
    expect(EMPTY_HTML).toContain('gha-empty');
  });
});
