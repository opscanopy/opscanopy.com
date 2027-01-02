/**
 * Docker Run ↔ Compose — how a Compose value becomes words of a shell command.
 *
 * Two facts of Docker Compose decide everything here:
 *
 *   1. It fills in `$NAME` and `${NAME…}` in every value, and `$$` is a plain
 *      dollar sign. So a variable must reach the shell unprotected and every
 *      other character protected.
 *   2. It splits a one-line `command:` or `entrypoint:` into words itself, with
 *      github.com/mattn/go-shellwords v1.0.13, and starts no shell.
 *      `splitCommand` is a port of that parser (its options ParseEnv and
 *      ParseBacktick are off in Compose).
 */

/**
 * Stands for the `$` that `$$` means, so nobody takes it for a variable later.
 * NUL cannot be part of a command argument, so no real value holds it.
 */
export const DOLLAR = '\0';

/** One character, or one whole variable such as `${TAG:-latest}`. */
interface Atom {
  char?: string;
  variable?: string;
  /** True for a variable outside quotes: Compose splits its value into words. */
  bare?: boolean;
}

/** One word of a command line. */
export type Word = Atom[];

const SAFE = /^[A-Za-z0-9_@%+=:,.\/-]+$/;

/** Cut a value (with `DOLLAR` for `$$`) into characters and variables. */
export function toWord(value: string): Word {
  const word: Word = [];
  let i = 0;
  while (i < value.length) {
    if (value[i] === DOLLAR) {
      word.push({ char: '$' });
      i += 1;
      continue;
    }
    if (value[i] === '$') {
      const end = value[i + 1] === '{' ? endOfBraces(value, i + 1) : nameEnd(value, i + 1);
      if (end > i + 1) {
        word.push({ variable: value.slice(i, end) });
        i = end;
        continue;
      }
    }
    const char = String.fromCodePoint(value.codePointAt(i) as number);
    word.push({ char });
    i += char.length;
  }
  return word;
}

/** Index after the `}` that closes the `{` at `from`, or `from` when none does. */
function endOfBraces(value: string, from: number): number {
  let depth = 0;
  for (let i = from; i < value.length; i += 1) {
    if (value[i] === '{') depth += 1;
    else if (value[i] === '}') {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
  }
  return from;
}

function nameEnd(value: string, from: number): number {
  let i = from;
  while (i < value.length && /[A-Za-z0-9_]/.test(value[i]) && (i > from || !/[0-9]/.test(value[i]))) i += 1;
  return i;
}

function single(text: string): string {
  if (text === '') return "''";
  return SAFE.test(text) ? text : `'${text.replace(/'/g, `'\\''`)}'`;
}

/** A variable as the shell may read it: text in its default value is never run. */
function variableText(atom: Atom): string {
  const text = (atom.variable as string)
    .replace(atom.bare ? /["'`\\]/g : /["`\\]/g, '\\$&')
    .replace(/\$\(/g, '\\$(')
    .split(DOLLAR)
    .join('\\$');
  return atom.bare ? text : `"${text}"`;
}

/**
 * Quote one word for bash. With `tilde`, a leading `~` stays outside the
 * quotes, as Compose expands it in the source of a volume.
 */
export function quoteWord(input: Word, tilde = false): string {
  let word = input;
  let head = '';
  if (tilde && word[0]?.char === '~' && /^[/:]?$/.test(word[1]?.char ?? (word[1] ? 'x' : ''))) {
    head = word[1] ? `~${word[1].char}` : '~';
    word = word.slice(head.length);
    if (word.length === 0) return head;
  }

  if (!word.some((atom) => atom.variable !== undefined)) {
    return head + single(word.map((atom) => atom.char).join(''));
  }

  // One pair of double quotes reads best, if bash takes the rest literally there.
  const plain = word.every((atom) => (atom.variable === undefined ? !/["\\`$!]/.test(atom.char as string) : !atom.bare));
  if (plain) {
    return `${head}"${word.map((atom) => atom.char ?? variableText(atom).slice(1, -1)).join('')}"`;
  }

  let out = head;
  let literal = '';
  for (const atom of word) {
    if (atom.variable === undefined) {
      literal += atom.char;
      continue;
    }
    if (literal !== '') out += single(literal);
    literal = '';
    out += variableText(atom);
  }
  return literal === '' ? out : out + single(literal);
}

/** The names of the variables in a word; `${A:-${B}}` holds two. */
export function variableNames(word: Word): string[] {
  return word.flatMap((atom) =>
    [...(atom.variable ?? '').matchAll(/\$\{?([A-Za-z_][A-Za-z0-9_]*)/g)].map((match) => match[1]),
  );
}

export type SplitResult =
  /** `stop` is the operator at which Compose stops reading, or ''. */
  { words: Word[]; stop: string } | null;

/** Split a one-line command as Compose does; null when Compose refuses it. */
export function splitCommand(value: string): SplitResult {
  const words: Word[] = [];
  let word: Word = [];
  let started = false;
  let escaped = false;
  let doubled = false;
  let singled = false;
  let backtick = false;
  let dollar = false;
  let stop = '';

  for (const atom of toWord(value)) {
    const quoted = singled || doubled || backtick || dollar;
    const c = atom.char;
    if (escaped) {
      word.push(c === 'n' ? { char: '\n' } : c === 't' ? { char: '\t' } : atom);
      escaped = false;
      started = true;
      continue;
    }
    if (c === undefined) {
      word.push({ variable: atom.variable, bare: !quoted });
      started = true;
      continue;
    }
    if (c === '\\') {
      if (singled) word.push(atom);
      else escaped = true;
      continue;
    }
    if (c === ' ' || c === '\t' || c === '\r' || c === '\n') {
      if (quoted) {
        word.push(atom);
      } else if (started) {
        words.push(word);
        word = [];
        started = false;
      }
      continue;
    }
    if (c === '`') {
      if (!singled && !doubled && !dollar) backtick = !backtick;
    } else if (c === ')') {
      if (!singled && !doubled && !backtick) {
        if (!dollar) return null;
        dollar = false;
      }
    } else if (c === '(') {
      if (!singled && !doubled && !backtick) {
        if (dollar || word[word.length - 1]?.char !== '$') return null;
        dollar = true;
        word.push(atom);
        continue;
      }
    } else if (c === '"') {
      if (!singled && !dollar) {
        if (doubled) started = true;
        doubled = !doubled;
        continue;
      }
    } else if (c === "'") {
      if (!doubled && !dollar) {
        if (singled) started = true;
        singled = !singled;
        continue;
      }
    } else if (';&|<>'.includes(c) && !quoted) {
      // `2>/tmp/x`: the digit belongs to the redirection.
      if (c === '>' && /[0-9]/.test(word[0]?.char ?? '')) started = false;
      stop = c;
      break;
    }
    started = true;
    word.push(atom);
  }

  if (started) words.push(word);
  if (escaped || singled || doubled || backtick || dollar) return null;
  return { words, stop };
}
