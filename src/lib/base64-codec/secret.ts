/**
 * Reads a whole Kubernetes Secret for the Base64 tool: every key decoded, or
 * the reason why Kubernetes refuses it. Loaded only when the input holds a `:`,
 * because js-yaml comes with it. Pure, never throws. The HTML never holds a
 * value: the playground writes one in when the visitor asks for it.
 */
import { CORE_SCHEMA, loadAll } from 'js-yaml';
import { escapeHtml } from '../escape-html';
import { base64ToBytes } from './engine';
import { goBase64ErrorAt } from './go-base64';

export interface SecretRow {
  key: string;
  size?: number;
  error?: string;
  hint?: string;
  notes: string[];
  /** What Copy gives: the decoded text, or the value as written when it is not text or refused. */
  copy?: string;
  /** What Show gives, when it is not the same. */
  show?: string;
}
export interface SecretItem {
  name: string;
  namespace: string;
  type: string;
  immutable: boolean;
  rows: SecretRow[];
}
export interface SecretsView {
  secrets: SecretItem[];
  /** Skipped objects and limits. */
  notes: string[];
  status: string;
  failed: boolean;
  /** Nothing to show, and why. */
  error?: string;
}

const MAX_SECRETS = 50;
const MAX_KEYS = 200;
export const DOTS = '••••••••';
const TEMPLATE = 'It is a template placeholder. Render the template first (for a Helm chart: helm template).';

type Dict = Record<string, unknown>;
const isDict = (v: unknown): v is Dict => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown): string => (typeof v === 'string' ? v : '');

/** The bytes as text, or null when they are not readable text. */
function decoded(bytes: Uint8Array): string | null {
  try {
    const s = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
    return /[\0-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(s) ? null : s;
  } catch {
    return null;
  }
}
const bytesOf = (base64: string) => base64ToBytes(base64.replace(/[\r\n]/g, '')) ?? new Uint8Array();

function hintFor(value: string, at: number): string {
  const src = new TextEncoder().encode(value);
  const c = String.fromCharCode(src[at] ?? 0);
  if (value.startsWith('ENC[')) return 'It is encrypted with SOPS. Decrypt the file first.';
  if (value.includes('{{')) return TEMPLATE;
  if (at === src.length || /^[\w+/]{2,3}$/.test(value.slice(value.length - src.length + at).replace(/[\r\n]/g, ''))) return 'The "=" at the end is missing.';
  if (/[ \t]/.test(c)) return 'There is a space in the value. A line break in a folded or plain YAML text becomes a space. Put the value on one line (base64 -w 0) or use "|".';
  if (/[-_]/.test(c)) return 'This is the URL-safe alphabet. Kubernetes accepts only "+" and "/".';
  if (src[at - 1] === 61) return 'There is text after the "=". These may be two values.';
  return 'This looks like plain text. Put it under stringData, or encode it first.';
}

function readRow(key: string, value: unknown, part: 'data' | 'stringData'): SecretRow {
  const isData = part === 'data';
  if (value !== null && typeof value !== 'string') {
    // `{{ x }}` without quotes is a mapping whose key is a mapping.
    if (isDict(value) && '[object Object]' in value) return { key, notes: [], error: TEMPLATE };
    const kind = Array.isArray(value) ? 'array' : typeof value === 'boolean' ? 'bool' : typeof value;
    return {
      key,
      notes: [],
      error: `Kubernetes refuses this value: json: cannot unmarshal ${kind} into Go struct field Secret.${part} of type ${isData ? '[]uint8' : 'string'}.`,
      hint: isData ? hintFor('!', 0) : 'Put the value in quotes.',
    };
  }
  const raw = value ?? '';
  const at = isData ? goBase64ErrorAt(raw) : -1;
  if (at >= 0) {
    return { key, notes: [], error: `Kubernetes refuses this value: illegal base64 data at input byte ${at}.`, hint: hintFor(raw, at), copy: raw };
  }
  const bytes = isData ? bytesOf(raw) : new TextEncoder().encode(raw);
  const plain = decoded(bytes);
  const row: SecretRow = { key, size: bytes.length, notes: [], copy: plain ?? raw };
  if (!bytes.length) row.notes.push('Empty.');
  else if (plain === null) {
    row.notes.push('Not text.');
    row.show = Array.from(bytes.slice(0, 32), (b) => b.toString(16).padStart(2, '0')).join(' ') + (bytes.length > 32 ? ' …' : '');
  } else {
    if (/[\r\n]$/.test(plain)) row.notes.push('Ends with a line break, which is part of the value. echo -n or printf leaves it out.');
    if (isData && (plain.length >= 16 || plain.trimEnd().endsWith('=')) && goBase64ErrorAt(plain) < 0 && decoded(bytesOf(plain)))
      row.notes.push('The result is Base64 again. It may have been encoded twice.');
  }
  return row;
}

function readItem(doc: Dict): SecretItem {
  const meta = isDict(doc.metadata) ? doc.metadata : {};
  const rows: SecretRow[] = [];
  for (const part of ['data', 'stringData'] as const) {
    const values = doc[part];
    if (isDict(values)) {
      for (const [key, value] of Object.entries(values)) {
        const row = readRow(key, value, part);
        if (part === 'data' && isDict(doc.stringData) && Object.hasOwn(doc.stringData, key))
          row.notes.push('Replaced: stringData sets the same key, and Kubernetes uses that value.');
        rows.push(row);
      }
    } else if (values != null) rows.push({ key: part, notes: [], error: `Kubernetes refuses this part: ${part} must hold keys with values.` });
  }
  return { name: text(meta.name), namespace: text(meta.namespace), type: text(doc.type) || 'Opaque', immutable: doc.immutable === true, rows };
}

const failure = (error: string): SecretsView => ({ secrets: [], notes: [], status: 'Invalid', failed: true, error });
const title = (s: SecretItem) => (s.name ? `Secret ${s.name}` : 'Secret');

/** null: the text is no manifest at all, so the normal Base64 error fits better. */
export function readSecrets(input: string): SecretsView | null {
  let docs: unknown[];
  try {
    docs = loadAll(input, undefined, { schema: CORE_SCHEMA });
  } catch (err) {
    if (/^\s*-----BEGIN/.test(input)) return null;
    const { reason, mark } = err as { reason?: string; mark?: { line: number; column: number } };
    const where = mark ? ` — at line ${mark.line + 1}, column ${mark.column + 1}` : '';
    return failure(`This is not valid YAML: ${reason ?? 'it is nested too deeply'}${where}.${input.includes('{{') ? ` ${TEMPLATE}` : ''}`);
  }
  const objects = docs.filter(isDict).flatMap((d) => (/^(Secret)?List$/.test(text(d.kind)) && Array.isArray(d.items) ? d.items.filter(isDict) : [d]));
  if (!objects.length) return null;

  const secrets: SecretItem[] = [];
  const others = new Map<string, number>();
  for (const o of objects) {
    const values = Object.values(o);
    if (o.kind === 'Secret' || (!o.kind && (o.data != null || o.stringData != null))) secrets.push(readItem(o));
    else if (!o.kind && values.length && values.every((v) => typeof v === 'string')) secrets.push(readItem({ data: o }));
    else others.set(text(o.kind), (others.get(text(o.kind)) ?? 0) + 1);
  }
  if (!secrets.length) {
    const [kind] = others.keys();
    return failure(
      `This is ${kind ? `${/^[AEIOU]/.test(kind) ? 'an' : 'a'} ${kind}, ` : ''}not a Secret. ` +
        (kind === 'ConfigMap' ? 'Its values are plain text, so there is nothing to decode.' : 'Paste a manifest with kind: Secret.'),
    );
  }

  const notes: string[] = [];
  if (others.size) notes.push(`Skipped: ${Array.from(others, ([kind, n]) => `${n} ${kind || 'without a kind'}`).join(', ')}.`);
  const all = secrets.flatMap((s) => s.rows);
  const refused = all.filter((r) => r.error).length;
  const keys = `${all.length} ${all.length === 1 ? 'key' : 'keys'}`;
  const who = secrets.length > 1 ? `${secrets.length} Secrets, ` : `${title(secrets[0])}: `;
  const status = refused
    ? `${who}${refused} of ${all.length} keys refused by Kubernetes.`
    : all.length || secrets.length > 1
      ? `${who}${keys} decoded.`
      : `${title(secrets[0])} has no keys.`;

  if (secrets.length > MAX_SECRETS) notes.push(`Showing the first ${MAX_SECRETS} of ${secrets.length} Secrets.`);
  const shown = secrets.slice(0, MAX_SECRETS);
  const total = shown.reduce((n, s) => n + s.rows.length, 0);
  if (total > MAX_KEYS) notes.push(`Showing the first ${MAX_KEYS} of ${total} keys.`);
  let left = MAX_KEYS;
  for (const s of shown) {
    s.rows = s.rows.slice(0, left);
    left -= s.rows.length;
  }
  return { secrets: shown, notes, status, failed: refused > 0 };
}

export const copyText = (row: SecretRow): string => row.copy ?? '';
export const shownText = (row: SecretRow): string => row.show ?? copyText(row);

/** All values hidden. The n-th row of the view is `data-row="n"`. */
export function secretHtml(view: SecretsView): string {
  let n = 0;
  const line = (cls: string, s: string) => `<p class="${cls}">${escapeHtml(s)}</p>`;
  const row = (r: SecretRow) => {
    const i = n++;
    const key = escapeHtml(r.key);
    const button = (act: string, attr: string) =>
      `<button type="button" ${attr} data-row="${i}" aria-label="${act} value of ${key}"><span data-copy-text>${act}</span></button>`;
    return (
      `<tr><th scope="row">${key}</th><td>${r.size === undefined ? '' : `${r.size} ${r.size === 1 ? 'byte' : 'bytes'}`}</td><td>` +
      (r.copy ? `<code translate="no" data-value="${i}">${DOTS}</code><span>${button('Show', 'data-show')}${button('Copy', 'data-copy')}</span>` : '') +
      (r.error ? line('b64-secret__error', r.error) : '') +
      [...(r.hint ? [r.hint] : []), ...r.notes].map((s) => line('b64-secret__note', s)).join('') +
      '</td></tr>'
    );
  };
  const body = view.secrets.map((s) => {
    const facts = [s.namespace && `namespace ${s.namespace}`, s.type, s.immutable && 'immutable'].filter(Boolean).map((f) => ` <span>${escapeHtml(String(f))}</span>`);
    return (
      `<h3><strong>${escapeHtml(title(s))}</strong>${facts.join('')}</h3>` +
      (s.rows.length
        ? `<table><thead><tr><th scope="col">Key</th><th scope="col">Size</th><th scope="col">Value</th></tr></thead><tbody>${s.rows.map(row).join('')}</tbody></table>`
        : line('b64-secret__note', `${title(s)} has no keys.`))
    );
  });
  const any = view.secrets.some((s) => s.rows.some((r) => r.copy));
  return `<div class="b64-secret">${any ? '<button type="button" data-show-all>Show all values</button>' : ''}${body.join('')}${view.notes.map((s) => line('b64-secret__note', s)).join('')}</div>`;
}
