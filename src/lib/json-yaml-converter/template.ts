/**
 * JSON ↔ YAML Converter — template placeholders in YAML source.
 *
 * `image: {{ .Values.image }}` is a line of a Helm, Ansible or Jinja template,
 * not YAML. A YAML parser reads `{{` as a mapping whose key is a mapping, so it
 * either fails far from the cause or returns the key `[object Object]`. The
 * engine asks here only in those two cases: valid YAML is never questioned.
 */
import type { Diagnostic } from './types';

/** A longer placeholder is cut, so the message stays readable. */
const MAX_SHOWN = 40;

/** `{{`, `{%` or `{#` where a line, a key, a value or a list item begins. */
const AT_START =
  /^(\s*(?:- +)*(?:(?:"[^"]*"|'[^']*'|[^\s#'"{\[&*!|>%@`-][^#{]*?)\s*:\s+)?)(\{\{|\{%|\{#)/;
/** `{{` as an item inside a flow collection. */
const IN_FLOW = /([\[,]\s*)(\$?\{\{)/;
/** A line that opens block text: `key: |`, `- >-`, `|`. */
const BLOCK_TEXT = /(?:^|\s)[|>][-+0-9]*\s*$/;

const CLOSE: Record<string, string> = { '{%': '%}', '{#': '#}' };

/** The first placeholder that stands where YAML expects a value, key or line. */
export function findTemplatePlaceholder(text: string): Diagnostic | null {
  const lines = text.split(/\r?\n/);
  let blockIndent = -1;
  for (let i = 0; i < lines.length; i += 1) {
    const source = lines[i];
    // Per line, not with `maskQuoted`: an apostrophe in a comment must not hide
    // the lines below it.
    const line = source.replace(/(^|\s)#.*$/, '$1');
    const indent = source.search(/\S/);
    if (blockIndent >= 0) {
      if (indent === -1 || indent > blockIndent) continue;
      blockIndent = -1;
    }
    const start = AT_START.exec(line);
    const match = start ?? IN_FLOW.exec(line);
    if (match) {
      const open = match[2];
      const column = match.index + match[1].length;
      const leads = start !== null && match[1].trim() === '';
      const end = source.indexOf(CLOSE[open] ?? '}}', column);
      if (end >= 0 && (leads || CLOSE[open] === undefined)) {
        const rest = source.slice(end + 2).trim();
        return describe(source.slice(column, end + 2), leads && (rest === '' || rest.startsWith('#')), i + 1, column + 1);
      }
    }
    if (BLOCK_TEXT.test(line)) blockIndent = indent;
  }
  return null;
}

function describe(placeholder: string, wholeLine: boolean, line: number, column: number): Diagnostic {
  const shown = placeholder.length > MAX_SHOWN ? `${placeholder.slice(0, MAX_SHOWN - 1)}…` : placeholder;
  const at = `not YAML — at line ${line}, column ${column}. Render the template first (for a Helm chart: helm template)`;
  return {
    id: 'yaml-template-placeholder',
    severity: 'error',
    line,
    column,
    message: wholeLine
      ? `${shown} is a line of a template, ${at} and paste the result.`
      : `${shown} is a template placeholder, ${at}, or put the whole value in single quotes to keep the placeholder as text.`,
  };
}
