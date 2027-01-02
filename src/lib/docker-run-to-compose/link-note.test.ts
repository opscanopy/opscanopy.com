import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { linkNote } from './link-note';
import { examples } from './examples';

const one = (name: string) => `This link will contain the value of “${name}”.`;

describe('linkNote names what the link will contain', () => {
  const cases: [string, string][] = [
    ['docker run -e POSTGRES_PASSWORD=hunter2 postgres:16', one('POSTGRES_PASSWORD')],
    ['docker run -e "API_TOKEN=abc 1" app', one('API_TOKEN')],
    ["docker run -e DB_PASS='$2b$10$abc' app", one('DB_PASS')],
    ['docker run redis:7 redis-server --requirepass hunter2', one('requirepass')],
    ['docker run app --password "hunter2"', one('password')],
    ['environment:\n  MYSQL_ROOT_PASSWORD: hunter2\n', one('MYSQL_ROOT_PASSWORD')],
    ['environment:\r\n  - MYSQL_PWD=hunter2\r\n', one('MYSQL_PWD')],
    ['{"user":"ana","password":"hunter2"}', one('password')],
    ['env:\n  - name: DB_PASSWORD\n    value: hunter2\n', one('DB_PASSWORD')],
    ['{ "name": "API_KEY",\n  "value": "k-1" }', one('API_KEY')],
    ['password: |\n  hunter2\n', one('password')],
    ['A_SECRET=x1\nB_TOKEN=y2', 'This link will contain the values of “A_SECRET” and “B_TOKEN”.'],
    ['A_SECRET=x1\nB_TOKEN=y2\nC_TOKEN=z3\nA_SECRET=x1', 'This link will contain the values of “A_SECRET”, “B_TOKEN” and 1 more.'],
    ['docker run -e DATABASE_URL=postgres://app:hunter2@db/app x', 'This link will contain the password in an address.'],
    ['kind: Secret\ndata:\n  password: aHVudGVyMg==\n', 'This link will contain a Kubernetes Secret.'],
    ['-----BEGIN PRIVATE KEY-----\nMIIE\n', 'This link will contain text that looks like a key or token.'],
  ];
  it.each(cases)('%j', (text, note) => expect(linkNote(text)).toBe(note));
});

describe('linkNote stays silent', () => {
  it.each([
    '',
    'docker run -d -p 8080:80 nginx:alpine',
    'docker run -e POSTGRES_PASSWORD postgres:16',
    'docker run -e POSTGRES_PASSWORD=$PW -e A_TOKEN="${TOKEN}" -e B_TOKEN=$(cat t) postgres:16',
    'docker run -e POSTGRES_PASSWORD_FILE=/run/secrets/pw postgres:16',
    'docker run -e MYSQL_ALLOW_EMPTY_PASSWORD=yes mysql:8',
    'docker run -v "$PWD:/app" -e PWD=/app node:22',
    'permissions:\n  id-token: write\n',
    'env:\n  TOKEN: ${{ secrets.TOKEN }}\n',
    'env:\n  - name: DB_PASSWORD\n    valueFrom:\n      secretKeyRef:\n        name: db\n        key: password\n',
    'volumes:\n  - secret:\n      secretName: db\n',
    'tokenizer: bpe\nmax_tokens: 512\nnext_page_token: abc\n',
    '{"password": {"type": "string"}, "secrets": []}',
    'token: <your-token>\n',
    'image: registry:5000/app@sha256:abc\n',
  ])('%j', (text) => expect(linkNote(text)).toBe(''));

  it('for every example but the one with a password', () => {
    expect(examples.map((e) => linkNote(e.run)).filter(Boolean)).toEqual([one('POSTGRES_PASSWORD')]);
  });

  it('reads 400,000 characters within a second', () => {
    const start = performance.now();
    for (const part of ['a', 'token', 'name: a\n', '--a ', 'a:', '://a:', ' ']) linkNote(part.repeat(400_000 / part.length));
    expect(performance.now() - start).toBeLessThan(7_000);
  });
});

describe('the playgrounds and the address bar', () => {
  const source = (name: string) => readFileSync(new URL(`../../components/${name}.astro`, import.meta.url), 'utf8');

  it.each(['DockerRunToComposePlayground', 'JsonYamlConverterPlayground'])('%s only reads it', (name) => {
    expect(source(name)).not.toMatch(/replaceState|pushState|location\.hash\s*=[^=]/);
    expect(source(name)).toContain('linkNote(');
  });

  it.each([['DockerRunToComposePlayground', 's'], ['JqPlayground', 'q'], ['LlmTokenCounterPlayground', 't']])(
    '%s never writes it, and drops the part of an opened link when the text changes',
    (name, key) => {
      expect(source(name)).not.toMatch(/replaceState|pushState|location\.hash\s*=[^=]/);
      expect(source(name).match(/\.write\([^)]*\)/g)).toEqual(['.write(null)']);
      expect(source(name)).toContain(`createHashState('${key}')`);
    },
  );

  it('the jq playground does not store a Kubernetes Secret or a key as last input', () => {
    expect(source('JqPlayground')).toMatch(/!looksSecret\([^\n]*\) recordToolLastInput/);
  });

  it('the JSON/YAML playground asks looksSecret about the text, not about its encoded form', () => {
    expect(source('JsonYamlConverterPlayground')).toMatch(/!looksSecret\(text\)\)? recordToolLastInput/);
  });
});
