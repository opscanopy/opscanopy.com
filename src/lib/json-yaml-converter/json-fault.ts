/**
 * Strict JSON fault locator, shared by the JSON ↔ YAML converter and the Grafana
 * dashboard validator. `JSON.parse` words its errors differently in every
 * browser and release, and V8 gives no position at all for a wrong word, so the
 * place is found here. Pure: no DOM, no imports, never throws.
 */

/* ── strict JSON fault locator ───────────────────────────────────────────── */

export interface JsonFault {
  index: number;
  /** A sentence fragment; the caller wraps it in "Invalid JSON at line L, column C — …". */
  reason: string;
}

/**
 * Recursion guard. A 512-deep dashboard does not exist; the cap is what keeps a
 * hostile `"[".repeat(20000)` from overflowing the stack instead of producing a
 * diagnostic.
 */
const MAX_SCAN_DEPTH = 512;

class Fault {
  constructor(
    readonly index: number,
    readonly reason: string,
  ) {}
}

const NUMBER_RE = /-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
const WORD_RE = /[A-Za-z]+/y;

/**
 * Find the first place `text` stops being valid JSON, or `null` when it is
 * valid. Deliberately a separate pass from `JSON.parse`: it runs only on the
 * failure path, and it owns the wording of every message a user sees.
 */
export function locateJsonFault(text: string): JsonFault | null {
  const n = text.length;
  let i = 0;
  let depth = 0;

  function ws(): void {
    while (i < n) {
      const c = text.charCodeAt(i);
      if (c === 32 || c === 9 || c === 10 || c === 13) i += 1;
      else break;
    }
  }

  function atEnd(): never {
    throw new Fault(n, 'the JSON ends before it is complete');
  }

  function string(): void {
    const open = i;
    i += 1;
    while (i < n) {
      const c = text[i];
      if (c === '"') {
        i += 1;
        return;
      }
      if (c === '\\') {
        i += 1;
        if (i >= n) break;
        const esc = text[i];
        if (esc === 'u') {
          if (!/^[0-9a-fA-F]{4}$/.test(text.slice(i + 1, i + 5))) {
            throw new Fault(i - 1, 'a "\\u" escape needs exactly four hex digits');
          }
          i += 5;
        } else if ('"\\/bfnrt'.includes(esc)) {
          i += 1;
        } else {
          throw new Fault(i - 1, `"\\${esc}" is not a valid string escape`);
        }
        continue;
      }
      if (text.charCodeAt(i) < 0x20) {
        throw new Fault(i, 'a raw control character is not allowed inside a JSON string');
      }
      i += 1;
    }
    throw new Fault(open, 'a string is opened here but never closed');
  }

  function number(): void {
    NUMBER_RE.lastIndex = i;
    const match = NUMBER_RE.exec(text);
    if (!match || match.index !== i || match[0].length === 0) {
      throw new Fault(i, `unexpected character ${JSON.stringify(text[i])}`);
    }
    i += match[0].length;
    if (i < n && /[0-9]/.test(text[i])) {
      throw new Fault(i - match[0].length, 'a JSON number may not have a leading zero');
    }
  }

  function literal(): void {
    WORD_RE.lastIndex = i;
    const match = WORD_RE.exec(text);
    const word = match && match.index === i ? match[0] : text[i];
    if (word === 'true' || word === 'false' || word === 'null') {
      i += word.length;
      return;
    }
    const suggestion = ['true', 'false', 'null'].find((k) => k.startsWith(word));
    throw new Fault(
      i,
      suggestion
        ? `"${word}" is not valid JSON — did you mean "${suggestion}"?`
        : `"${word}" is not valid JSON`,
    );
  }

  function container(close: '}' | ']'): void {
    const isObject = close === '}';
    i += 1;
    depth += 1;
    if (depth > MAX_SCAN_DEPTH) {
      throw new Fault(i, 'the JSON is nested deeper than this linter parses');
    }
    ws();
    if (i < n && text[i] === close) {
      i += 1;
      depth -= 1;
      return;
    }
    for (;;) {
      ws();
      if (i >= n) atEnd();
      if (isObject) {
        if (text[i] !== '"') {
          if (text[i] === close) throw new Fault(i, 'there is a trailing comma before this');
          if (text[i] === "'") {
            throw new Fault(i, 'single quotes are not valid in JSON — use double quotes');
          }
          throw new Fault(i, 'a property name in double quotes was expected here');
        }
        string();
        ws();
        if (i >= n) atEnd();
        if (text[i] !== ':') throw new Fault(i, 'a ":" was expected after the property name');
        i += 1;
      } else if (text[i] === close) {
        throw new Fault(i, 'there is a trailing comma before this');
      }
      value();
      ws();
      if (i >= n) atEnd();
      if (text[i] === ',') {
        i += 1;
        continue;
      }
      if (text[i] === close) {
        i += 1;
        depth -= 1;
        return;
      }
      throw new Fault(i, `a "," or "${close}" was expected here`);
    }
  }

  function value(): void {
    ws();
    if (i >= n) atEnd();
    const c = text[i];
    if (c === '{') container('}');
    else if (c === '[') container(']');
    else if (c === '"') string();
    else if (c === "'") throw new Fault(i, 'single quotes are not valid in JSON — use double quotes');
    else if (c === '-' || (c >= '0' && c <= '9')) number();
    else if (/[A-Za-z]/.test(c)) literal();
    else throw new Fault(i, `unexpected character ${JSON.stringify(c)}`);
  }

  try {
    value();
    ws();
    if (i < n) throw new Fault(i, 'unexpected content after the end of the JSON value');
    return null;
  } catch (err) {
    if (err instanceof Fault) return { index: err.index, reason: err.reason };
    // A stack overflow or anything else unforeseen: still a located fault, just
    // a vaguer one. This function must never propagate.
    return { index: 0, reason: 'this text could not be read as JSON' };
  }
}
