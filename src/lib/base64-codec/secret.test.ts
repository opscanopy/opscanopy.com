import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { examples } from './examples';
import { convert } from './engine';
import { goBase64ErrorAt } from './go-base64';
import { mustNotStore } from './guard';
import { chainsHtml, resultHtml } from './render';
import { copyText, readSecrets, secretHtml, shownText, type SecretsView } from './secret';

/* The case numbers are those of docs/plans/growth-2027-01/spec-containers-names.md, section 2.5. */
const H = 'apiVersion: v1\nkind: Secret\nmetadata:\n  name: db\n';
const data = (lines: string) => `${H}data:\n  ${lines}\n`;
const view = (text: string): SecretsView => {
  const v = readSecrets(text);
  if (!v) throw new Error('not read as a manifest');
  return v;
};
const rows = (text: string) => view(text).secrets.flatMap((s) => s.rows);
const first = (text: string) => rows(text)[0];
const plain = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

const AT = (n: number) => `Kubernetes refuses this value: illegal base64 data at input byte ${n}.`;
const HINT = {
  missing: 'The "=" at the end is missing.',
  plain: 'This looks like plain text. Put it under stringData, or encode it first.',
  url: 'This is the URL-safe alphabet. Kubernetes accepts only "+" and "/".',
  space: 'There is a space in the value. A line break in a folded or plain YAML text becomes a space. Put the value on one line (base64 -w 0) or use "|".',
  after: 'There is text after the "=". These may be two values.',
  sops: 'It is encrypted with SOPS. Decrypt the file first.',
  template: 'It is a template placeholder. Render the template first (for a Helm chart: helm template).',
};
const LINE_BREAK = 'Ends with a line break, which is part of the value. echo -n or printf leaves it out.';
const S1 = data('username: YWRtaW4=\n  password: cEAkJHcwcmQ=');
const LONG = 'TG9yZW0gaXBzdW0gZG9sb3Igc2l0IGFtZXQsIGNvbnNlY3RldHVyIGFkaXBpc2NpbmcgZWxpdCwg'.slice(0, 76);
const REST = 'c2VkIGRvIGVpdXNtb2QgdGVtcG9yIGluY2lkaWR1bnQg';

describe('a whole Secret: the reference cases', () => {
  it('S1 and S29: two keys, also with Windows line ends', () => {
    for (const text of [S1, S1.replace(/\n/g, '\r\n')]) {
      const v = view(text);
      expect(v.status).toBe('Secret db: 2 keys decoded.');
      expect(v.secrets[0].type).toBe('Opaque');
      expect(v.secrets[0].rows.map((r) => [r.key, shownText(r), r.size])).toEqual([['username', 'admin', 5], ['password', 'p@$$w0rd', 8]]);
    }
  });
  it('S2: stringData replaces data', () => {
    const r = rows(`${data('username: YWRtaW4=\n  password: b2xk')}stringData:\n  password: new\n`);
    expect(r.map((x) => [x.key, shownText(x), x.size])).toEqual([['username', 'admin', 5], ['password', 'old', 3], ['password', 'new', 3]]);
    expect(r.map((x) => x.notes)).toEqual([[], ['Replaced: stringData sets the same key, and Kubernetes uses that value.'], []]);
  });
  const item = (kind: string, name: string, line: string, ns = '') => `- kind: ${kind}\n  metadata:\n    name: ${name}\n${ns && `    namespace: ${ns}\n`}  data:\n    ${line}\n`;
  it('S3: a List with two Secrets and a ConfigMap', () => {
    const v = view(`apiVersion: v1\nkind: List\nitems:\n${item('Secret', 'a', 'k: YQ==')}${item('ConfigMap', 'c', 'k: v')}${item('Secret', 'b', 'k: Yg==', 'prod')}`);
    expect(v.secrets.map((s) => [s.name, s.namespace, shownText(s.rows[0])])).toEqual([['a', '', 'a'], ['b', 'prod', 'b']]);
    expect(v.notes).toEqual(['Skipped: 1 ConfigMap.']);
    expect(v.status).toBe('2 Secrets, 2 keys decoded.');
    expect(plain(secretHtml(v))).toContain('Secret b namespace prod');
  });
  it('S4: three documents, one value refused', () => {
    const v = view(`kind: Secret\nmetadata:\n  name: a\ndata:\n  k: YQ==\n---\nkind: ConfigMap\ndata:\n  k: v\n---\nkind: Secret\nmetadata:\n  name: b\ndata:\n  k: YWRtaW4\n`);
    expect(v.secrets.map((s) => s.rows[0].error ?? shownText(s.rows[0]))).toEqual(['a', AT(4)]);
    expect(v.status).toBe('2 Secrets, 1 of 2 keys refused by Kubernetes.');
    expect(v.failed).toBe(true);
  });
  it('S5: not text', () => {
    const r = first(data('key.bin: AP8Qgg=='));
    expect([r.size, r.notes, shownText(r), copyText(r)]).toEqual([4, ['Not text.'], '00 ff 10 82', 'AP8Qgg==']);
  });
  it('S6: empty values', () => {
    expect(rows(data('empty: ""\n  nothing:')).map((r) => [r.size, r.notes])).toEqual([[0, ['Empty.']], [0, ['Empty.']]]);
  });
  it('S7: immutable', () => {
    const v = view(`${H}immutable: true\ndata:\n  k: YQ==\n`);
    expect(v.secrets[0].immutable).toBe(true);
    expect(plain(secretHtml(v))).toContain('immutable');
  });
  it('S8: JSON from kubectl', () => {
    const text = JSON.stringify({ apiVersion: 'v1', data: { password: 'aHVudGVyMg==' }, kind: 'Secret', metadata: { name: 'db', namespace: 'x' }, type: 'Opaque' }, null, 4);
    expect([shownText(first(text)), first(text).size]).toEqual(['hunter2', 7]);
  });
  it('S9: another kind', () => {
    expect(view('kind: ConfigMap\ndata:\n  k: v\n').error).toBe('This is a ConfigMap, not a Secret. Its values are plain text, so there is nothing to decode.');
    expect(view('kind: Deployment\nspec: {}\n').error).toBe('This is a Deployment, not a Secret. Paste a manifest with kind: Secret.');
    expect(view('kind: Ingress\nspec: {}\n').error).toBe('This is an Ingress, not a Secret. Paste a manifest with kind: Secret.');
  });

  const refused: [string, string, string, string | undefined][] = [
    ['S10', 'password: cGFzc3dvcmQ', AT(8), HINT.missing],
    ['S11', 'password: hunter2!', AT(7), HINT.plain],
    ['S12', 'password: my-password', AT(2), HINT.url],
    ['S13', 'token: Pj4-Pj8_', AT(3), HINT.url],
    ['S14', `cert: >-\n    ${LONG}\n    ${REST}`, AT(76), HINT.space],
    ['S16', 'two: YQ==Yg==', AT(4), HINT.after],
    ['S17', 'p: "YWRtaW4= "', AT(8), HINT.space],
    ['S18', 'pin: 12345678', 'Kubernetes refuses this value: json: cannot unmarshal number into Go struct field Secret.data of type []uint8.', HINT.plain],
    ['S22', 'password: ENC[AES256_GCM,data:abc,iv:def,tag:ghi,type:str]', AT(3), HINT.sops],
    ['S23', 'password: {{ .Values.password | b64enc }}', HINT.template, undefined],
    ['S24', 'password: "{{ .Values.password | b64enc }}"', AT(0), HINT.template],
  ];
  it.each(refused)('%s: %s', (_, line, error, hint) => {
    const r = first(data(line));
    expect([r.error, r.hint]).toEqual([error, hint]);
    expect(view(data(line)).status).toBe('Secret db: 1 of 1 keys refused by Kubernetes.');
  });
  it('S15: the folded value of S14 is right under |', () => {
    const r = first(data(`cert: |\n    ${LONG}\n    ${REST}`));
    expect([r.error, r.size]).toEqual([undefined, 90]);
  });
  it('S19: a number under stringData', () => {
    const r = first(`${H}stringData:\n  port: 5432\n`);
    expect([r.error, r.hint]).toEqual(['Kubernetes refuses this value: json: cannot unmarshal number into Go struct field Secret.stringData of type string.', 'Put the value in quotes.']);
  });
  it('S20: a line break at the end', () => {
    const r = first(data('password: cGFzc3dvcmQK'));
    expect([r.size, r.notes, copyText(r)]).toEqual([9, [LINE_BREAK], 'password\n']);
  });
  it('S21: encoded twice', () => {
    const r = first(data('password: Y0dGemMzZHZjbVE9'));
    expect([shownText(r), r.size, r.notes]).toEqual(['cGFzc3dvcmQ=', 12, ['The result is Base64 again. It may have been encoded twice.']]);
  });
  it('S25, S26, S30: accepted', () => {
    expect([shownText(first(data('p: w7xiZXI='))), first(data('p: w7xiZXI=')).size]).toEqual(['über', 5]);
    expect(shownText(first(data('p: YR==')))).toBe('a');
    const docker = view(`${H}type: kubernetes.io/dockerconfigjson\ndata:\n  .dockerconfigjson: eyJhdXRocyI6e319\n`);
    expect([docker.secrets[0].type, shownText(docker.secrets[0].rows[0]), docker.secrets[0].rows[0].size]).toEqual(['kubernetes.io/dockerconfigjson', '{"auths":{}}', 12]);
  });
  it('S27: no keys', () => expect(view(H).status).toBe('Secret db has no keys.'));
  it('S28: the same key twice', () => {
    expect(view(data('a: YQ==\n  a: Yg==')).error).toBe('This is not valid YAML: duplicated mapping key — at line 7, column 3.');
  });
});

describe('a whole Secret: around the reference cases', () => {
  it('reads a lone data block and a lone list of keys', () => {
    for (const text of ['data:\n  k: YQ==\n', 'k: YQ==\n', '{"k":"YQ=="}']) expect([view(text).status, shownText(first(text))]).toEqual(['Secret: 1 key decoded.', 'a']);
  });
  it('leaves text that is no manifest to the normal error', () => {
    for (const text of ['http://example.com', 'data:text/plain;base64,YQ==', '-----BEGIN RSA PRIVATE KEY-----\nProc-Type: 4,ENCRYPTED\n\nYQ==\n', '# a: b', '- a: b']) expect(readSecrets(text)).toBeNull();
  });
  it('says what is wrong with data that holds no keys', () => {
    expect(first(`${H}data: YQ==\n`).error).toBe('Kubernetes refuses this part: data must hold keys with values.');
  });
  it('shows at most 50 Secrets and 200 keys, and counts all', () => {
    const many = Array.from({ length: 73 }, (_, i) => `kind: Secret\nmetadata:\n  name: s${i}\ndata:\n  k: YQ==\n`).join('---\n');
    const v = view(many);
    expect([v.secrets.length, v.notes, v.status]).toEqual([50, ['Showing the first 50 of 73 Secrets.'], '73 Secrets, 73 keys decoded.']);
    const keys = view(data(Array.from({ length: 230 }, (_, i) => `k${i}: YQ==`).join('\n  ')));
    expect([keys.secrets[0].rows.length, keys.notes, keys.status]).toEqual([200, ['Showing the first 200 of 230 keys.'], 'Secret db: 230 keys decoded.']);
  });
  it('shows 32 bytes of a long binary value', () => {
    const r = first(data(`b: ${'/'.repeat(64)}`));
    expect(shownText(r)).toBe(`${Array(32).fill('ff').join(' ')} …`);
  });
  it('never throws', () => {
    for (const text of [':', '{:', 'a: &a [*a]', `a: ${'['.repeat(20000)}`, 'kind: Secret\ndata: [1]', 'kind: Secret\nmetadata: 5\ndata:\n  __proto__: YQ==', 'kind: List\nitems: 5']) expect(() => readSecrets(text)).not.toThrow();
  });
  it('holds no value in the HTML, not even in an attribute, and escapes names', () => {
    const v = view(`${S1}stringData:\n  <img src=x onerror=alert(1)>: marker-plain\n  bad: 5\n`);
    const html = secretHtml(v);
    for (const secret of ['admin', 'YWRtaW4=', 'p@$$w0rd', 'cEAkJHcwcmQ=', 'marker-plain', '<img']) expect(html).not.toContain(secret);
    expect(html).toContain('••••••••');
    expect(html).toContain('aria-label="Show value of password"');
    expect(html).toContain('aria-label="Copy value of password"');
    expect(html).toContain('Show all values');
  });
});

describe('what Go refuses in normal Base64 input', () => {
  const line = (n: number) => `Kubernetes and Go refuse this value: illegal base64 data at input byte ${n}.`;
  it.each<[string, string, boolean, string, string | undefined]>([
    ['N1-1', 'cGFzc3dvcmQ', false, 'password', line(8)],
    ['N1-2', 'dGVz dA==', false, 'test', line(4)],
    ['N1-3', 'YWRtaW4=\n', false, 'admin', undefined],
    ['N1-4', 'aGVs\nbG8=', false, 'hello', undefined],
    ['N1-5', 'Pj4-Pj8_', false, '>>>>??', line(3)],
    ['N1-6', 'Pj4-Pj8_', true, '>>>>??', undefined],
  ])('%s', (_, input, urlSafe, output, strict) => {
    const r = convert(input, 'decode', urlSafe);
    expect([r.valid, r.output, r.strictError]).toEqual([true, output, strict]);
    expect(resultHtml(r, input).includes('Kubernetes and Go refuse')).toBe(strict !== undefined);
  });
  it('N1-7: the error is enough', () => {
    const r = convert('hunter2!', 'decode', false);
    expect([r.valid, r.strictError]).toEqual([false, undefined]);
  });
  it('accepts what Go accepts', () => {
    for (const ok of ['', 'YQ==', 'YR==', 'YQ=\n=', 'YWJj', '\r\nYWJj\r\n']) expect(goBase64ErrorAt(ok)).toBe(-1);
    expect(goBase64ErrorAt('YQ=')).toBe(3);
    expect(goBase64ErrorAt('ü')).toBe(0);
  });
});

describe('a Secret is stored nowhere', () => {
  it('mustNotStore reads the text and the mode', () => {
    for (const t of [S1, 'data:\n  a: YQ==', '{"a":"YQ=="}', 'a: b']) expect(mustNotStore('decode', t)).toBe(true);
    for (const t of ['YWRtaW4=', '']) expect(mustNotStore('decode', t)).toBe(false);
    for (const t of [S1, '{"kind": "Secret"}', "kind: 'SecretList'", 'kind: List', 'data:\n  a: YQ==', 'stringData:\n  a: b', '{\n  "data": {}']) expect(mustNotStore('encode', t)).toBe(true);
    for (const t of ['hello world', '{"name":"Café","ok":true}', 'kind: Deployment', 'kind: SecretStore', 'my data: 5']) expect(mustNotStore('encode', t)).toBe(false);
  });
  it('a Secret gets no chip that carries the input to another tool', () => {
    expect(chainsHtml(S1)).toBe('');
    expect(chainsHtml('hello')).toContain('data-handoff-to');
  });
  const source = (name: string) => readFileSync(new URL(`../../components/${name}.astro`, import.meta.url), 'utf8');
  it('the playground writes no last input and no address, and asks before it stores', () => {
    const s = source('Base64Playground');
    expect(s).not.toMatch(/recordToolLastInput|replaceState|pushState|location\.hash/);
    expect(s).toMatch(/getValue: \(\) => \(mustNotStore\(/);
    expect(s).toMatch(/if \(!?mustNotStore\([^)]*\)\)? ?(return|writeHandoff)/);
  });
  it('the YAML library is only reached through a dynamic import', () => {
    const s = source('Base64Playground');
    expect(s).toMatch(/import\('\.\.\/lib\/base64-codec\/secret'\)/);
    expect(s).not.toMatch(/^\s*import (?!type)[^\n]*base64-codec\/secret'/m);
    for (const f of ['engine', 'render', 'guard', 'go-base64']) expect(readFileSync(new URL(`./${f}.ts`, import.meta.url), 'utf8')).not.toMatch(/js-yaml|'\.\/secret'/);
  });
  it('there is a made-up example, and the first one is as before', () => {
    expect(examples[0].id).toBe('encode-hello');
    const ex = examples.find((e) => e.label === 'Kubernetes Secret');
    expect(ex?.mode).toBe('decode');
    expect(view(ex!.input).failed).toBe(false);
  });
});
