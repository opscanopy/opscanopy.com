/**
 * Find GitHub expressions in a parsed workflow and list the names they read.
 * Works on parsed strings, never on raw lines or JSON: a file called
 * `matrix.json` or a YAML comment is no expression.
 */
import { lex } from '../github-actions-expression-tester/expr-lexer';

export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** The answer kept for `key`, or a new one. YAML aliases put one map into many jobs; it is read once. */
export function kept<K, V>(
  answers: { get(key: K): V | undefined; set(key: K, value: V): unknown },
  key: K,
  make: () => V,
): V {
  let answer = answers.get(key);
  if (answer === undefined) answers.set(key, (answer = make()));
  return answer;
}

export interface NameRef {
  /** `github` in `github.event.name`. */
  root: string;
  /** `event`; missing for `github`, `github.*` and a computed index. */
  prop?: string;
  /** As written: `github.event` or `github['event']`. */
  text: string;
}

/**
 * The inside of every `${{ … }}`, or all of an `if:` that has none. An
 * expression ends at the first `}}` outside a '…' string; one that never ends
 * is left out.
 */
export function expressionBodies(value: string, isIf: boolean): string[] {
  const bodies: string[] = [];
  let start = value.indexOf('${{');
  if (start === -1) return isIf ? [value] : bodies;

  while (start !== -1) {
    let end = start + 3;
    let quoted = false;
    while (end < value.length && (quoted || !value.startsWith('}}', end))) {
      if (value[end] === "'") quoted = !quoted;
      end++;
    }
    if (end >= value.length) break;
    bodies.push(value.slice(start + 3, end));
    start = value.indexOf('${{', end + 2);
  }
  return bodies;
}

const LITERALS = new Set(['true', 'false', 'null', 'nan', 'infinity']);

/** Every context name an expression reads, with its first property, in order. */
export function references(body: string): NameRef[] {
  const tokens = lex(body);
  const refs: NameRef[] = [];

  tokens.forEach((name, i) => {
    const [before, next, second, third] = [tokens[i - 1], tokens[i + 1], tokens[i + 2], tokens[i + 3]];
    if (name.kind !== 'ident' || LITERALS.has(name.text.toLowerCase())) return;
    if (before?.kind === 'dot' || next?.kind === 'lparen') return;
    // The lexer reads `0o17` as the number 0 and the name o17.
    if (before?.kind === 'number' && before.to === name.from) return;

    if (next?.kind === 'dot' && second?.kind === 'ident') {
      refs.push({ root: name.text, prop: second.text, text: body.slice(name.from, second.to) });
    } else if (next?.kind === 'lbracket' && second?.kind === 'string' && third?.kind === 'rbracket') {
      refs.push({ root: name.text, prop: String(second.value), text: body.slice(name.from, third.to) });
    } else {
      refs.push({ root: name.text, text: name.text });
    }
  });
  return refs;
}

/** Below these the author chooses the keys, so an `if` there is no condition. */
const FREE_KEYS = new Set(['with', 'env', 'outputs', 'secrets', 'matrix', 'services']);

/** The names of each text, by the map or list it is in. Many jobs can share one. */
const readBefore = new WeakMap<object, Map<string | number, NameRef[]>>();

function namesIn(holder: object, at: string | number, text: string, isIf: boolean): NameRef[] {
  const texts = kept(readBefore, holder, () => new Map<string | number, NameRef[]>());
  // A map can be a step in one place and an `env:` in another.
  return kept(texts, isIf ? '${{ if }}' : at, () => expressionBodies(text, isIf).flatMap(references));
}

/**
 * Call `visit` for every string below `parent[key]` that reads at least one
 * name. `skip` says which maps and lists to leave out; one that says yes to an
 * object it has met keeps nested YAML aliases from multiplying.
 */
export function visitReferences(
  parent: object,
  key: string | number,
  visit: (refs: NameRef[], parent: object, key: string | number) => void,
  skip: (value: object, freeKeys: boolean) => boolean,
): void {
  const walk = (holder: object, at: string | number, freeKeys: boolean): void => {
    const value = (holder as Record<string | number, unknown>)[at];
    if (typeof value === 'string') {
      const refs = namesIn(holder, at, value, at === 'if' && !freeKeys);
      if (refs.length > 0) visit(refs, holder, at);
      return;
    }
    const free = freeKeys || FREE_KEYS.has(String(at));
    if (typeof value !== 'object' || value === null || skip(value, free)) return;
    for (const k of Object.keys(value)) walk(value, Array.isArray(value) ? +k : k, free);
  };
  walk(parent, key, false);
}

/** The names in one text. In a free place an `if` is no condition. */
export type ReadNames = (text: string, key: string, freeKeys: boolean) => string[];

/**
 * All names `read` gives for the texts below a map or list, in order. `known`
 * keeps the answer, so what many jobs share through a YAML alias is read once.
 * A map inside itself never ends, unless `loops` allows it.
 */
export function namesBelow(
  map: object,
  read: ReadNames,
  known: WeakMap<object, Set<string>>,
  freeKeys = false,
  loops = false,
): Set<string> {
  let names = known.get(map);
  if (names) return names;
  names = new Set();
  if (loops) known.set(map, names);
  for (const [key, x] of Object.entries(map)) {
    let below: Iterable<string> = [];
    if (typeof x === 'string') below = read(x, key, freeKeys);
    else if (typeof x === 'object' && x !== null) {
      below = namesBelow(x, read, known, freeKeys || FREE_KEYS.has(key), loops);
    }
    for (const name of below) names.add(name);
  }
  known.set(map, names);
  return names;
}

const jobNamesRead = new WeakMap<object, Set<string>>();

/** The names whose check depends on the job they are in: `matrix.os`, `steps.build`. */
export const jobNames = (map: object, freeKeys = false): Set<string> =>
  namesBelow(
    map,
    (text, key, free) =>
      expressionBodies(text, key === 'if' && !free)
        .flatMap(references)
        .flatMap(({ root, prop }) =>
          prop !== undefined && /^(matrix|steps)$/i.test(root) ? `${root.toLowerCase()}.${prop}` : [],
        ),
    jobNamesRead,
    freeKeys,
    true,
  );
