/**
 * RE2 spelling that a JavaScript RegExp reads as something else — rewritten, so
 * the browser matches what Prometheus and Alertmanager match.
 *
 * JavaScript takes `\A`, `\z`, `\Q` and `\E` for the plain letters, and
 * `[[:alpha:]]` for a class of the characters `[:alph` with a `]` behind it. None
 * of them is an error there, so the pattern quietly never matches. Shared by the
 * relabel tester and the Alertmanager route tester. Pure, no DOM.
 */

/** `[:name:]` at one place; the name is letters only, so a miss stops early. */
const POSIX_NAME = /\[:\^?\w+:\]/y;

/**
 * Index of the `]` that closes the class opened at `open`, or -1. After a -1 the
 * callers stop: such a pattern does not compile, and trying again at every
 * further `[` would take minutes on a long one.
 */
function classEnd(pattern: string, open: number): number {
  let i = open + 1;
  if (pattern[i] === '^') i++;
  if (pattern[i] === ']') i++; // a leading `]` is a literal
  for (; i < pattern.length; i++) {
    if (pattern[i] === '\\') i++;
    else if (pattern[i] === ']') return i;
    else if (pattern[i] === '[' && pattern[i + 1] === ':') {
      POSIX_NAME.lastIndex = i;
      if (POSIX_NAME.test(pattern)) i = POSIX_NAME.lastIndex - 1;
    }
  }
  return -1;
}

/**
 * Rewrite a pattern piece by piece: `escape` gets each backslash pair, `cls` each
 * complete `[…]` class. Everything else is copied.
 */
function rewrite(
  pattern: string,
  escape: (pair: string) => string,
  cls: (text: string) => string = (text) => text,
): string {
  let out = '';
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] === '\\') {
      out += escape(pattern.slice(i, i + 2));
      i++;
      continue;
    }
    if (pattern[i] === '[') {
      const end = classEnd(pattern, i);
      if (end === -1) return out + pattern.slice(i);
      out += cls(pattern.slice(i, end + 1));
      i = end;
      continue;
    }
    out += pattern[i];
  }
  return out;
}

/**
 * `\Q…\E` → the same text with its special characters escaped. Without `\E` the
 * quoting runs to the end, as in Go. Do this before any other look at a pattern:
 * a `(?=` between the two marks is text, not a lookahead.
 */
export function expandQuotedText(pattern: string): string {
  let out = '';
  let rest = pattern;
  for (;;) {
    // The first `\Q` that is neither behind an escaped backslash nor in a class.
    let at = -1;
    for (let i = 0; i < rest.length && at === -1; i++) {
      if (rest[i] === '\\') {
        if (rest[i + 1] === 'Q') at = i;
        else i++;
      } else if (rest[i] === '[') {
        i = classEnd(rest, i);
        if (i === -1) return out + rest;
      }
    }
    if (at === -1) return out + rest;
    const stop = rest.indexOf('\\E', at + 2);
    const text = rest.slice(at + 2, stop === -1 ? rest.length : stop);
    out += rest.slice(0, at) + text.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&');
    rest = stop === -1 ? '' : rest.slice(stop + 2);
  }
}

/**
 * `\A` and `\z` → start and end of the TEXT. Under the `m` flag `^` and `$` mean
 * start and end of a line, so there they become a look at the neighbour character.
 */
export function translateTextAnchors(pattern: string, multiline: boolean): string {
  return rewrite(pattern, (pair) => {
    if (pair === '\\A') return multiline ? '(?<![\\s\\S])' : '^';
    if (pair === '\\z') return multiline ? '(?![\\s\\S])' : '$';
    return pair;
  });
}

/** RE2's POSIX classes: ASCII only, whatever the flags. */
const POSIX_CLASSES: Record<string, string> = {
  alnum: '0-9A-Za-z',
  alpha: 'A-Za-z',
  ascii: '\\x00-\\x7F',
  blank: '\\t ',
  cntrl: '\\x00-\\x1F\\x7F',
  digit: '0-9',
  graph: '!-~',
  lower: 'a-z',
  print: ' -~',
  punct: '!-\\/:-@\\[-`{-~',
  space: '\\t\\n\\v\\f\\r ',
  upper: 'A-Z',
  word: '0-9A-Za-z_',
  xdigit: '0-9A-Fa-f',
};

/**
 * `[[:alpha:]_]` → `[A-Za-z_]`. A negated or unknown class has no such form: it
 * is returned in `unsupported`, for the caller to report.
 */
export function translatePosixClasses(pattern: string): { pattern: string; unsupported: string | null } {
  let unsupported: string | null = null;
  const out = rewrite(
    pattern,
    (pair) => pair,
    (text) =>
      text.replace(/\\[\s\S]|\[:(\^?\w+):\]/g, (whole, name?: string) => {
        if (name === undefined) return whole;
        if (Object.hasOwn(POSIX_CLASSES, name)) return POSIX_CLASSES[name];
        unsupported ??= whole;
        return whole;
      }),
  );
  return { pattern: out, unsupported };
}

/**
 * The bracket Go's regexp misses or finds too many of, in its own words, or null.
 * After an unclosed `[` nothing else can be counted, so that is named first.
 */
export function unbalancedBracket(pattern: string): string | null {
  let depth = 0;
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === '\\') i++;
    else if (c === '[') {
      i = classEnd(pattern, i);
      if (i === -1) return 'missing closing `]`';
    } else if (c === '(') depth++;
    else if (c === ')') depth--;
  }
  if (depth === 0) return null;
  return depth > 0 ? 'missing closing `)`' : 'unexpected `)`';
}
