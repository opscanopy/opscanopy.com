/**
 * Name checks: keys GitHub does not accept, misspelled runners, actions without
 * a version, names in expressions that do not exist, and wrong time zones.
 * Rules and reasons: docs/plans/gha-validator-2026-12/spec.md, section 1.
 *
 * Unlike the older findings in engine.ts, these are translated: every text
 * comes from `messages`. Visitor text is shortened here and escaped in render.ts.
 */
import type { StepEntry } from './engine';
import { visitReferences, type NameRef } from './expressions';
import {
  CONTEXT_PROPERTIES,
  CONTEXTS,
  HOSTED_RUNNERS,
  JOB_KEYS,
  JOB_NESTED_KEYS,
  REUSABLE_FORBIDDEN_KEYS,
  REUSABLE_JOB_KEYS,
  SELF_HOSTED_LABELS,
  STEP_KEYS,
  WORKFLOW_KEYS,
  WORKFLOW_NESTED_KEYS,
  type NestedKeys,
} from './github-names';
import type { Messages } from './messages/en';
import { format } from './messages/format';
import { nearestName, nearRunner } from './near-miss';
import type { Positions } from './positions';
import type { Finding } from './types';

type YamlMap = Record<string, unknown>;

interface Job {
  id: string;
  raw: unknown;
  line?: number;
  steps: StepEntry[];
}

const isMap = (v: unknown): v is YamlMap => typeof v === 'object' && v !== null && !Array.isArray(v);
const same = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

/** Visitor text for a message: one line, at most 60 characters. */
function clip(text: string): string {
  const line = text.replace(/\s+/g, ' ').trim();
  return line.length > 60 ? `${line.slice(0, 59)}…` : line;
}

/** A key with an expression in it is built at run time, so it is not judged. */
const unknownKeys = (map: YamlMap, known: readonly string[]): string[] =>
  Object.keys(map).filter((k) => !known.includes(k) && !k.includes('${{'));

const nearestFreeKey = (map: YamlMap, key: string, known: readonly string[]): string | undefined =>
  nearestName(
    key,
    known.filter((k) => !Object.hasOwn(map, k)),
  );

/** Answers of `meantKeys`: jobs and steps can share one map through a YAML alias. */
const meantBefore = new Map<readonly string[], WeakMap<object, Set<string>>>();

/**
 * The known keys that misspelled keys of this map stand for. engine.ts uses it
 * to report `rnu:` once, and not also as a step without `run`.
 */
export function meantKeys(map: unknown, known: readonly string[]): Set<string> {
  const meant = new Set<string>();
  if (!isMap(map)) return meant;
  const answers = meantBefore.get(known) ?? new WeakMap<object, Set<string>>();
  meantBefore.set(known, answers);
  const before = answers.get(map);
  if (before) return before;
  answers.set(map, meant);
  for (const key of unknownKeys(map, known)) {
    const near = nearestFreeKey(map, key, known);
    if (near !== undefined) meant.add(near);
  }
  return meant;
}

/**
 * True the first time it is asked about `what` for this map or list. YAML
 * aliases can put one map into hundreds of jobs; without this, a file of a few
 * KB gives many thousand findings.
 */
type Once = (value: object, what: unknown) => boolean;

function firstTime(): Once {
  const asked = new WeakMap<object, Set<unknown>>();
  return (value, what) => {
    const before = asked.get(value) ?? new Set();
    asked.set(value, before);
    return before.size < before.add(what).size;
  };
}

export function runNameChecks(
  doc: YamlMap,
  jobs: Job[],
  lines: string[],
  positions: Positions,
  messages: Messages,
  add: (finding: Finding) => void,
): void {
  const once = firstTime();
  const keys = keyChecker(once, positions, messages, add);
  const names = nameChecker(lines, positions, messages, add);

  keys.nested(doc, '', WORKFLOW_NESTED_KEYS);
  keys.check(doc, WORKFLOW_KEYS, (key) => format(messages['unknownKey.workflow'], { key }));
  names.contexts(namesOutsideJobs(doc, names.collect));

  for (const job of jobs) {
    if (!isMap(job.raw) || !once(job.raw, runNameChecks)) continue;
    const map = job.raw;
    const id = clip(job.id);

    keys.nested(map, `jobs.${id}`, JOB_NESTED_KEYS, job.line);
    keys.check(
      map,
      typeof map.uses === 'string' && map.uses.trim() !== '' ? REUSABLE_JOB_KEYS : JOB_KEYS,
      (key) => format(messages['unknownKey.job'], { job: id, key }),
      job.line,
      REUSABLE_FORBIDDEN_KEYS,
    );
    checkRunner(once, map, id, job.line, positions, messages, add);

    for (const step of job.steps) {
      if (!isMap(step.raw)) continue;
      keys.check(
        step.raw,
        STEP_KEYS,
        (key) => format(messages['unknownKey.step'], { step: step.label, job: id, key }),
        step.line,
      );
      if (once(step.raw, checkActionVersion)) {
        checkActionVersion(step.raw, step, id, positions, messages, add);
      }
    }

    const found: Hit[] = [];
    const seen = new WeakSet<object>();
    for (const key of Object.keys(map)) names.collect(map, key, found, seen);
    names.contexts(found);
    if (Array.isArray(map.steps)) names.steps(found, id, job.steps);
    if (hasNoMatrix(map)) names.matrix(found, id);
  }

  checkTimeZones(once, doc, positions, messages, add);
}

/* ── Keys ────────────────────────────────────────────────────────────────── */

function keyChecker(once: Once, positions: Positions, messages: Messages, add: (f: Finding) => void) {
  /**
   * One finding for each key of `map` that is neither known nor reported by
   * another rule. A shared map is checked again only where other keys are
   * allowed: `tags` is right under `on.push` and wrong under `on.pull_request`.
   */
  const check = (
    map: YamlMap,
    known: readonly string[],
    title: (key: string) => string,
    fallbackLine?: number,
    reportedElsewhere: readonly string[] = [],
  ): void => {
    if (!once(map, known)) return;
    for (const key of unknownKeys(map, known)) {
      if (reportedElsewhere.includes(key) || !once(map, key)) continue;
      const near = nearestFreeKey(map, key, known);
      add({
        id: 'unknown-key',
        severity: 'error',
        title: title(clip(key)),
        detail: messages['unknownKey.detail'],
        line: positions.keyLine(map, key) ?? fallbackLine,
        remediation: near
          ? format(messages['unknownKey.fixNear'], { near })
          : format(messages['unknownKey.fixList'], { keys: known.join(', ') }),
      });
    }
  };

  const nested = (root: YamlMap, name: string, table: NestedKeys, fallbackLine?: number): void => {
    for (const row of table) {
      const [path, known] = row;
      const top = root[path.split('.')[0]];
      if (typeof top !== 'object' || top === null || !once(top, row)) continue;
      for (const at of follow(root, name, path.split('.'))) {
        if (!isMap(at.value)) continue;
        const title = (key: string) =>
          format(messages['unknownKey.nested'], { path: clip(at.name), key });
        check(at.value, known, title, fallbackLine);
      }
    }
  };

  return { check, nested };
}

/** Every value a path of `NestedKeys` leads to, with its name for the visitor. */
function follow(value: unknown, name: string, path: string[]): { value: unknown; name: string }[] {
  if (path.length === 0) return [{ value, name }];
  const [step, ...rest] = path;
  if (step === '[]') return Array.isArray(value) ? value.flatMap((v) => follow(v, name, rest)) : [];
  if (!isMap(value)) return [];
  const keys = step === '*' ? Object.keys(value) : Object.hasOwn(value, step) ? [step] : [];
  return keys.flatMap((k) => follow(value[k], name === '' ? k : `${name}.${k}`, rest));
}

/* ── Runners and actions ─────────────────────────────────────────────────── */

function checkRunner(
  once: Once,
  job: YamlMap,
  id: string,
  jobLine: number | undefined,
  positions: Positions,
  messages: Messages,
  add: (f: Finding) => void,
): void {
  let [holder, key]: [YamlMap, string] = [job, 'runs-on'];
  const runsOn = job['runs-on'];
  if (isMap(runsOn)) {
    // A runner group is the organisation's own, so its labels are too.
    if (runsOn.group !== undefined && runsOn.group !== null) return;
    [holder, key] = [runsOn, 'labels'];
  }

  const labels: { text: string; line?: number }[] = [];
  const take = (parent: object, at: string | number, text: unknown): void => {
    if (typeof text !== 'string') return;
    labels.push({ text: text.trim(), line: positions.range(parent, at)?.[0] });
  };
  const value = holder[key];
  if (!once(Array.isArray(value) ? value : holder, checkRunner)) return;
  if (Array.isArray(value)) value.forEach((text, i) => take(value, i, text));
  else take(holder, key, value);
  if (labels.some((l) => same(l.text, 'self-hosted'))) return;

  const done = new Set<string>();
  for (const { text, line } of labels) {
    const lower = text.toLowerCase();
    if (text.includes('${{') || done.has(lower) || SELF_HOSTED_LABELS.includes(lower)) continue;
    done.add(lower);
    const near = nearRunner(text, HOSTED_RUNNERS);
    if (near === undefined) continue;
    add({
      id: 'runner-label-unknown',
      severity: 'warning',
      title: format(messages['runner.title'], { job: id, label: clip(text), near }),
      detail: messages['runner.detail'],
      line: line ?? jobLine,
      remediation: format(messages['runner.fix'], { near }),
    });
  }
}

function checkActionVersion(
  map: YamlMap,
  step: StepEntry,
  job: string,
  positions: Positions,
  messages: Messages,
  add: (f: Finding) => void,
): void {
  const uses = typeof map.uses === 'string' ? map.uses.trim() : '';
  // Local paths and images have no version; without a `/` the owner is missing too.
  if (/^(\.\.?\/|\$\/|docker:\/\/)/.test(uses) || uses.includes('${{') || !uses.includes('/')) return;
  const at = uses.indexOf('@');
  if (at !== -1 && at < uses.length - 1) return;

  const action = clip(at === -1 ? uses : uses.slice(0, at));
  const fix = action.startsWith('.github/') ? 'actionRef.fixLocal' : 'actionRef.fix';
  add({
    id: 'action-ref-missing',
    severity: 'error',
    title: format(messages['actionRef.title'], { step: step.label, job, action }),
    detail: messages['actionRef.detail'],
    line: positions.keyLine(map, 'uses') ?? step.line,
    remediation: format(messages[fix], { action }),
  });
}

/* ── Names in expressions ────────────────────────────────────────────────── */

interface Hit {
  ref: NameRef;
  line?: number;
}

type Collect = (parent: object, key: string, into: Hit[], seen: WeakSet<object>) => void;

/** The places outside `jobs:` where GitHub evaluates expressions. */
function namesOutsideJobs(doc: YamlMap, collect: Collect): Hit[] {
  const found: Hit[] = [];
  const seen = new WeakSet<object>();
  for (const key of ['run-name', 'env', 'concurrency', 'defaults']) collect(doc, key, found, seen);
  for (const [path, key] of [
    ['on.workflow_call.outputs.*', 'value'],
    ['on.workflow_call.inputs.*', 'default'],
  ]) {
    for (const { value } of follow(doc, '', path.split('.'))) {
      if (isMap(value)) collect(value, key, found, seen);
    }
  }
  return found;
}

function hasNoMatrix(job: YamlMap): boolean {
  const strategy = job.strategy ?? {};
  return isMap(strategy) && (strategy.matrix ?? null) === null;
}

/** Position of a whole name at or after `from`, so `matrix.os` does not match `matrix.os_version`. */
function indexOfName(line: string, name: string, from: number): number {
  for (let at = line.indexOf(name, from); at !== -1; at = line.indexOf(name, at + 1)) {
    if (!/[\w.-]/.test(line[at - 1] ?? '') && !/[\w-]/.test(line[at + name.length] ?? '')) return at;
  }
  return -1;
}

function nameChecker(
  lines: string[],
  positions: Positions,
  messages: Messages,
  add: (f: Finding) => void,
) {
  /** The names of one text with their lines, also when many jobs share the text. */
  const placed = new WeakMap<NameRef[], Hit[]>();
  /** Names that already are in a finding. */
  const reported = new WeakSet<Hit>();

  /**
   * The names of one text come in source order, so one moving cursor finds them
   * all in one pass. A name that is not in the source is written with a YAML
   * escape; then the search ends, or it would read the rest again for each name.
   */
  const place = (refs: NameRef[], [first, last]: [number?, number?]): Hit[] => {
    let row = first ?? 0;
    let column = 0;
    return refs.map((ref) => {
      // `github .\n event` can be on two lines; its first word is on one.
      const name = /\s/.test(ref.text) ? ref.root : ref.text;
      for (let r = row; r > 0 && r <= Math.min(last ?? 0, lines.length); r++) {
        const found = indexOfName(lines[r - 1], name, r === row ? column : 0);
        if (found === -1) continue;
        row = r;
        column = found + name.length;
        return { ref, line: r };
      }
      row = 0;
      return { ref, line: first };
    });
  };

  /** Add every name below `parent[key]` with its line. */
  const collect: Collect = (parent, key, into, seen) => {
    visitReferences(
      parent,
      key,
      (refs, holder, at) => {
        const hits = placed.get(refs) ?? place(refs, positions.range(holder, at) ?? []);
        placed.set(refs, hits);
        for (const hit of hits) into.push(hit);
      },
      seen,
    );
  };

  /**
   * One finding for each different name, at its first line; its other lines go
   * into the detail. A name in a map that several jobs share is reported once.
   */
  const report = (
    hits: Hit[],
    nameOf: (ref: NameRef) => string,
    make: (ref: NameRef) => Omit<Finding, 'line'>,
  ): void => {
    const groups = new Map<string, Hit[]>();
    for (const hit of hits) {
      if (reported.has(hit)) continue;
      reported.add(hit);
      const name = nameOf(hit.ref).toLowerCase();
      const group = groups.get(name);
      if (group) group.push(hit);
      else groups.set(name, [hit]);
    }
    for (const group of groups.values()) {
      const finding = make(group[0].ref);
      const [line, ...others] = [...new Set(group.flatMap((h) => h.line ?? []))].sort((a, b) => a - b);
      if (others.length > 0) {
        const list = others.slice(0, 5).map((n) => format(messages['repeat.line'], { n }));
        if (others.length > 5) list.push('…');
        finding.detail += ` ${format(messages['repeat.lines'], { lines: list.join(', ') })}`;
      }
      add({ ...finding, line });
    }
  };
  const property = (ref: NameRef): string => ref.prop ?? '';

  const contexts = (hits: Hit[]): void => {
    const unknown = hits.filter((h) => !CONTEXTS.includes(h.ref.root.toLowerCase()));
    // Grouped by the first name alone: `foo.a` and `foo.b` are one mistake.
    report(unknown, (ref) => ref.root, ({ root }) => {
      const near = nearestName(root, CONTEXTS);
      return {
        id: 'expression-context-unknown',
        severity: 'error',
        title: format(messages['context.title'], { name: clip(root) }),
        detail: messages['context.detail'],
        remediation: near
          ? format(messages['context.fixNear'], { near })
          : format(messages['context.fixList'], { names: CONTEXTS.join(', ') }),
      };
    });

    for (const [context, known] of CONTEXT_PROPERTIES) {
      const wrong = hits.filter(
        ({ ref }) => same(ref.root, context) && ref.prop !== undefined && !known.some((k) => same(k, ref.prop!)),
      );
      report(wrong, property, ({ text, prop = '' }) => {
        const near = nearestName(prop, known);
        return {
          id: 'context-property-unknown',
          severity: 'warning',
          title: format(messages['property.title'], { ref: clip(text), context, name: clip(prop) }),
          detail: messages['property.detail'],
          remediation: near
            ? format(messages['property.fixNear'], { context, near })
            : format(messages['property.fixList'], { context, names: known.join(', ') }),
        };
      });
    }
  };

  const steps = (hits: Hit[], job: string, entries: StepEntry[]): void => {
    const known = new Set(
      entries.flatMap(({ raw }) => (isMap(raw) && typeof raw.id === 'string' ? raw.id.toLowerCase() : [])),
    );
    // GitHub gives steps without an id one that starts with two underscores.
    const wrong = hits.filter(
      ({ ref }) =>
        same(ref.root, 'steps') &&
        ref.prop !== undefined &&
        !ref.prop.startsWith('__') &&
        !known.has(ref.prop.toLowerCase()),
    );
    const ids = [...known];
    report(wrong, property, ({ text, prop = '' }) => {
      const near = nearestName(prop, ids);
      return {
        id: 'step-ref-unknown',
        severity: 'warning',
        title: format(messages['stepRef.title'], { job, ref: clip(text), name: clip(prop) }),
        detail: messages['stepRef.detail'],
        remediation: near
          ? format(messages['stepRef.fixNear'], { near })
          : format(messages['stepRef.fix'], { name: clip(prop) }),
      };
    });
  };

  /** For a job without a matrix; engine.ts checks the names of a job that has one. */
  const matrix = (hits: Hit[], job: string): void => {
    const used = hits.filter(({ ref }) => same(ref.root, 'matrix') && ref.prop !== undefined);
    report(used, property, ({ text, prop = '' }) => ({
      id: 'matrix-var-undeclared',
      severity: 'warning',
      title: format(messages['matrixNone.title'], { job, ref: clip(text) }),
      detail: messages['matrixNone.detail'],
      remediation: format(messages['matrixNone.fix'], { name: clip(prop) }),
    }));
  };

  return { collect, contexts, steps, matrix };
}

/* ── Time zones ──────────────────────────────────────────────────────────── */

/**
 * Asks the runtime's own time zone data, aliases included. Not
 * `Intl.supportedValuesOf('timeZone')`: that leaves out UTC and Asia/Kolkata.
 */
export function zoneExists(zone: string): boolean {
  if (/^[+-]/.test(zone)) return false; // Intl takes "+05:30"; it is not an IANA name
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

function checkTimeZones(
  once: Once,
  doc: YamlMap,
  positions: Positions,
  messages: Messages,
  add: (f: Finding) => void,
): void {
  const entries = follow(doc, '', ['on', 'schedule', '[]']);
  // A browser that does not even know UTC cannot answer.
  if (entries.length === 0 || !zoneExists('UTC')) return;

  // The question is slow, and one zone can stand on thousands of lines.
  const answers = new Map<string, boolean>();
  const exists = (zone: string): boolean => {
    const name = zone.toLowerCase();
    const answer = answers.get(name) ?? zoneExists(zone);
    answers.set(name, answer);
    return answer;
  };

  for (const { value: entry } of entries) {
    if (!isMap(entry) || !Object.hasOwn(entry, 'timezone') || !once(entry, checkTimeZones)) continue;
    if (typeof entry.timezone === 'string' && exists(entry.timezone)) continue;
    const value = entry.timezone ?? '';
    const zone = clip(typeof value === 'object' ? '{…}' : String(value));
    add({
      id: 'schedule-timezone-unknown',
      severity: 'warning',
      title:
        zone === '' ? messages['timezone.titleEmpty'] : format(messages['timezone.title'], { zone }),
      detail: messages['timezone.detail'],
      line: positions.keyLine(entry, 'timezone'),
      remediation: messages['timezone.fix'],
    });
  }
}
