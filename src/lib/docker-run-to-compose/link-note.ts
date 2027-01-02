/**
 * The sentence beside "Copy link" that says which value the link will contain.
 * Shared by the docker run and the JSON/YAML playgrounds: both take commands,
 * .env lines, YAML and JSON. Pure, and linear in the length of the input.
 */
import { holdsKubernetesSecret, looksSecret } from '../tool-state/last-input';

const VALUE = `(["']?)([^\\s"',;]{1,200})`;
/** `NAME=value`, `name: value`, `"name": "value"`. */
const PAIR = new RegExp(`(?:^|[^\\w.-])([A-Za-z_][\\w.-]{0,79})["']?[ \\t]{0,20}[:=][ \\t]{0,20}${VALUE}`, 'g');
/** `--password value`. */
const FLAG = new RegExp(`(?:^|\\s)--([A-Za-z][\\w-]{0,79})[ \\t]{1,20}${VALUE}`, 'g');
/** `- name: DB_PASSWORD` with its `value:` on the next line, as in a pod's `env`. */
const ENV_ITEM = new RegExp(
  `\\bname["']?[ \\t]{0,20}:[ \\t]{0,20}["']?([A-Za-z_][\\w.-]{0,79})["']?,?\\s{1,200}["']?value["']?[ \\t]{0,20}:[ \\t]{0,20}${VALUE}`,
  'g',
);
/** `scheme://user:password@host`. */
const ADDRESS_PASSWORD = /\b[a-z][a-z0-9+.-]{0,30}:\/\/[^\s/:@"']{0,200}:[^\s/@"'$]{1,200}@/i;

/** `PWD` alone is the working directory, so the short forms need a word before them. */
const SECRET_NAME =
  /(?:token|password|passwd|passphrase|requirepass|secret|(?:api|secret|access|private)[-_.]?key|secret_key_base|credentials?|[-_.](?:pass|pwd))\d{0,3}$/i;
/** Paging tokens carry no access. */
const HARMLESS_NAME = /(?:page|next|continuation|cancel|sync)[-_.]?token$/i;
/** A switch, a permission, a placeholder, a YAML alias, a nested object or a mounted file. */
const HARMLESS_VALUE =
  /^(?:(?:null|~|true|false|yes|no|on|off|none|read|write|0|1|x{3,})$|[{[<*]|\/run\/secrets\/)/i;
/** `$NAME`, `${NAME}`, `$(command)`: the value itself is not in the text. */
const VARIABLE = /^\$[\w({]/;

function secretNames(text: string): string[] {
  const names = new Set<string>();
  for (const pattern of [PAIR, FLAG, ENV_ITEM]) {
    for (const [, name, quote, value] of text.matchAll(pattern)) {
      if (!SECRET_NAME.test(name) || HARMLESS_NAME.test(name)) continue;
      if (HARMLESS_VALUE.test(value) || (quote !== "'" && VARIABLE.test(value))) continue;
      names.add(name);
    }
  }
  return [...names];
}

/** '' when the input holds nothing that looks like a secret. */
export function linkNote(text: string): string {
  const parts: string[] = [];
  const names = secretNames(text);
  if (holdsKubernetesSecret(text)) parts.push('a Kubernetes Secret');
  else if (names.length === 1) parts.push(`the value of “${names[0]}”`);
  else if (names.length === 2) parts.push(`the values of “${names[0]}” and “${names[1]}”`);
  else if (names.length > 2) parts.push(`the values of “${names[0]}”, “${names[1]}” and ${names.length - 2} more`);
  if (ADDRESS_PASSWORD.test(text)) parts.push('the password in an address');
  if (parts.length === 0 && looksSecret(text)) parts.push('text that looks like a key or token');
  return parts.length === 0 ? '' : `This link will contain ${parts.join(' and ')}.`;
}
