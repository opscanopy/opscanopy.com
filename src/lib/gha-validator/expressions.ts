/**
 * Find GitHub expressions in a parsed workflow and list the names they read.
 * Works on parsed strings, never on raw lines or JSON: a file called
 * `matrix.json` or a YAML comment is no expression.
 */
import { lex } from '../github-actions-expression-tester/expr-lexer';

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
  const texts = readBefore.get(holder) ?? new Map<string | number, NameRef[]>();
  readBefore.set(holder, texts);
  // A map can be a step in one place and an `env:` in another.
  const place = isIf ? '${{ if }}' : at;
  const refs = texts.get(place) ?? expressionBodies(text, isIf).flatMap(references);
  texts.set(place, refs);
  return refs;
}

/**
 * Call `visit` for every string below `parent[key]` that reads at least one
 * name. Each object is visited once, so nested YAML aliases cannot multiply.
 */
export function visitReferences(
  parent: object,
  key: string | number,
  visit: (refs: NameRef[], parent: object, key: string | number) => void,
  seen: WeakSet<object> = new WeakSet(),
): void {
  const walk = (holder: object, at: string | number, freeKeys: boolean): void => {
    const value = (holder as Record<string | number, unknown>)[at];
    if (typeof value === 'string') {
      const refs = namesIn(holder, at, value, at === 'if' && !freeKeys);
      if (refs.length > 0) visit(refs, holder, at);
      return;
    }
    if (typeof value !== 'object' || value === null || seen.has(value)) return;
    seen.add(value);
    const free = freeKeys || FREE_KEYS.has(String(at));
    if (Array.isArray(value)) value.forEach((_, i) => walk(value, i, free));
    else for (const k of Object.keys(value)) walk(value, k, free);
  };
  walk(parent, key, false);
}
