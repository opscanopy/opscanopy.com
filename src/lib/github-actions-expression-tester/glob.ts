/**
 * GitHub filter-pattern glob engine — for on.<event>.branches / tags / paths.
 *
 * This is GitHub's own filter syntax, NOT POSIX glob and NOT regex:
 *   *    zero or more characters, but does NOT cross `/`
 *   **   zero or more characters INCLUDING `/` (crosses path segments)
 *   ?    zero or one of the PRECEDING character
 *   +    one or more of the PRECEDING character
 *   []   a character range, e.g. [0-9]
 *   \    escapes the next special character (\* is a literal *)
 *   !    (only at the START of a list entry) negates that entry — handled by
 *        matchList, not by the compiler
 *
 * Patterns are fully anchored — they must match the whole ref/path.
 */

/* What a step takes, when it is not one exact character (its char code, >= 0). */
const NOT_SLASH = -1;
const ANY_IN_LINE = -2;
/** Takes no character; it only opens the way around a `**` + `/`. */
const AROUND = -3;
/** `CLASS - n` is the n-th character class of the pattern. */
const CLASS = -4;

/**
 * One step of a compiled pattern. The name is read once, character by character,
 * with the set of steps it can be at, so the work is at most steps × characters.
 */
interface Step {
  takes: number;
  /** May be passed without taking a character. */
  optional: boolean;
  /** May take more than one character. */
  repeats: boolean;
  /** What a `?` or `+` after it may change. */
  kind: 'char' | 'wildcard' | 'fixed';
}

/** The steps as flat arrays, which are quick to look at once per character. */
interface Compiled {
  takes: Int32Array;
  optional: Uint8Array;
  repeats: Uint8Array;
  classes: RegExp[];
  /** How many characters every match needs. */
  needed: number;
}

const exactly = (char: string, kind: Step['kind'] = 'char'): Step => ({
  takes: char.charCodeAt(0),
  optional: false,
  repeats: false,
  kind,
});
const wildcard = (takes: number): Step => ({ takes, optional: true, repeats: true, kind: 'wildcard' });

/** Compile a single positive pattern (no leading `!`), or null if it is broken. */
function compileGlob(pattern: string): Compiled | null {
  const steps: Step[] = [];
  const classes: RegExp[] = [];

  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    const last = steps[steps.length - 1] as Step | undefined;
    if (c === '\\') {
      // Escape the next char literally; a lone one at the end is itself.
      steps.push(exactly(pattern[++i] ?? c));
    } else if (c === '*') {
      if (pattern[i + 1] !== '*') {
        steps.push(wildcard(NOT_SLASH));
      } else if (pattern[i + 2] === '/') {
        // `**/` → zero or more leading segments.
        steps.push(
          { takes: AROUND, optional: true, repeats: false, kind: 'fixed' },
          wildcard(ANY_IN_LINE),
          exactly('/', 'fixed'),
        );
        i += 2;
      } else {
        // `**` → any run including `/`.
        steps.push(wildcard(ANY_IN_LINE));
        i += 1;
      }
    } else if (c === '?') {
      // At the start, or after a wildcard or another quantifier, GitHub does not
      // say what `?` does; there it changes nothing.
      if (last?.kind === 'char') {
        last.optional = true;
        last.kind = 'fixed';
      }
    } else if (c === '+') {
      // After a wildcard: at least one character. After nothing, or after
      // another quantifier, the pattern is broken and matches no name.
      if (!last || last.kind === 'fixed') return null;
      if (last.kind === 'char') last.repeats = true;
      else last.optional = false;
      last.kind = 'fixed';
    } else if (c === '[') {
      // A character class up to the closing ], read by the regex engine one
      // character at a time.
      let from = i + 1;
      const not = pattern[from] === '!' || pattern[from] === '^' ? '^' : '';
      if (not) from++;
      const close = pattern.indexOf(']', from);
      const to = close === -1 ? pattern.length : close;
      try {
        classes.push(new RegExp(`^[${not}${pattern.slice(from, to)}]$`));
      } catch {
        return null;
      }
      steps.push({ takes: CLASS - classes.length + 1, optional: false, repeats: false, kind: 'char' });
      i = to;
    } else {
      steps.push(exactly(c));
    }
  }

  // The `/` of a `**/` can be passed, so it is not needed.
  let needed = 0;
  for (const s of steps) needed += s.takes === AROUND ? -1 : s.optional ? 0 : 1;
  return {
    takes: new Int32Array(steps.map((s) => s.takes)),
    optional: new Uint8Array(steps.map((s) => Number(s.optional))),
    repeats: new Uint8Array(steps.map((s) => Number(s.repeats))),
    classes,
    needed,
  };
}

/** Can the steps take the whole name? */
function run({ takes, optional, repeats, classes, needed }: Compiled, name: string): boolean {
  if (needed > name.length) return false;
  const end = takes.length;
  const inClass = new Uint8Array(classes.length);
  let at = new Uint8Array(end + 1);
  let next = new Uint8Array(end + 1);
  // The range of steps in use; outside it both arrays hold zeros.
  let low = 0;
  let high = 0;
  at[0] = 1;

  for (let i = 0; ; i++) {
    // Mark every step that can be reached without a character.
    for (let s = low; s <= high && s < end; s++) {
      if (at[s] === 0 || optional[s] === 0) continue;
      at[s + 1] = 1;
      if (high === s) high = s + 1;
      if (takes[s] === AROUND) {
        at[s + 3] = 1;
        high = Math.max(high, s + 3);
      }
    }
    if (i === name.length) return at[end] === 1;

    const code = name.charCodeAt(i);
    const inLine = code !== 10 && code !== 13 && code !== 0x2028 && code !== 0x2029;
    if (i === 0 || code !== name.charCodeAt(i - 1)) {
      for (let k = 0; k < classes.length; k++) inClass[k] = Number(classes[k].test(name[i]));
    }

    let first = -1;
    let furthest = -1;
    for (let s = low; s <= high; s++) {
      if (at[s] === 0) continue;
      at[s] = 0;
      if (s === end) continue;
      const t = takes[s];
      const taken =
        t >= 0
          ? t === code
          : t === NOT_SLASH
            ? code !== 47
            : t === ANY_IN_LINE
              ? inLine
              : t <= CLASS && inClass[CLASS - t] === 1;
      if (!taken) continue;
      next[s + 1] = 1;
      furthest = s + 1;
      if (repeats[s] === 1) next[s] = 1;
      if (first === -1) first = repeats[s] === 1 ? s : s + 1;
    }
    if (first === -1) return false;
    low = first;
    high = furthest;
    [at, next] = [next, at];
  }
}

/** One pattern is tested against every changed file, so keep the last ones. */
const compiledPatterns = new Map<string, Compiled | null>();

/** Test one name against one positive pattern. Never throws. */
export function matchOne(name: string, pattern: string): boolean {
  let compiled = compiledPatterns.get(pattern);
  if (compiled === undefined) {
    compiled = compileGlob(pattern);
    if (compiledPatterns.size >= 500) compiledPatterns.clear();
    compiledPatterns.set(pattern, compiled);
  }
  return compiled !== null && run(compiled, name);
}

/**
 * Evaluate an ordered list of patterns (which may contain `!negations`) against
 * a name, GitHub-style: walk top-to-bottom, a positive match includes, a later
 * `!match` excludes, and a later positive match can re-include. Returns whether
 * the name is finally included and which pattern decided.
 */
export function matchList(
  name: string,
  patterns: string[],
): { included: boolean; decidedBy: string } {
  let included = false;
  let decidedBy = '(no pattern matched)';
  for (const raw of patterns) {
    const negate = raw.startsWith('!');
    const pat = negate ? raw.slice(1) : raw;
    if (matchOne(name, pat)) {
      included = !negate;
      decidedBy = raw;
    }
  }
  return { included, decidedBy };
}
