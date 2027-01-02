import { describe, it, expect } from 'vitest';
import {
  LAST_INPUT_KEY,
  parseLastInputStore,
  serializeLastInputStore,
  recordLastInput,
  getLastInput,
  looksSecret,
  forgetLastInput,
  type LastInputStore,
} from './last-input';

describe('parseLastInputStore', () => {
  it('yields an empty store for null, empty, and garbage input', () => {
    const empty = { v: 1, entries: {} };
    expect(parseLastInputStore(null)).toEqual(empty);
    expect(parseLastInputStore('')).toEqual(empty);
    expect(parseLastInputStore('not json')).toEqual(empty);
    expect(parseLastInputStore('[1,2,3]')).toEqual(empty);
    expect(parseLastInputStore('"a string"')).toEqual(empty);
  });

  it('keeps well-formed entries', () => {
    const raw = JSON.stringify({
      v: 1,
      entries: { 'subnet-calculator': { value: '10.0.0.0/24', at: '2026-07-19T10:00:00.000Z' } },
    });
    expect(parseLastInputStore(raw)).toEqual({
      v: 1,
      entries: { 'subnet-calculator': { value: '10.0.0.0/24', at: '2026-07-19T10:00:00.000Z' } },
    });
  });

  it('drops entries with a malformed slug, missing value, or invalid date', () => {
    const raw = JSON.stringify({
      entries: {
        '../etc': { value: 'x', at: '2026-07-19T10:00:00.000Z' },
        __proto__: { value: 'x', at: '2026-07-19T10:00:00.000Z' },
        good: { value: 'x', at: '2026-07-19T10:00:00.000Z' },
        'bad-date': { value: 'x', at: 'not a date' },
        'no-value': { at: '2026-07-19T10:00:00.000Z' },
      },
    });
    expect(Object.keys(parseLastInputStore(raw).entries)).toEqual(['good']);
  });

  it('round-trips through serializeLastInputStore', () => {
    const store: LastInputStore = {
      v: 1,
      entries: { 'jwt-decoder': { value: 'irrelevant-here', at: '2026-07-19T10:00:00.000Z' } },
    };
    expect(parseLastInputStore(serializeLastInputStore(store))).toEqual(store);
  });

  it('exports the storage key page scripts write under', () => {
    expect(LAST_INPUT_KEY).toBe('oc-last-v1');
  });
});

describe('recordLastInput', () => {
  const empty: LastInputStore = { v: 1, entries: {} };

  it('records a new slug', () => {
    const store = recordLastInput(empty, 'subnet-calculator', '10.0.0.0/24', '2026-07-19T10:00:00.000Z');
    expect(getLastInput(store, 'subnet-calculator')).toBe('10.0.0.0/24');
  });

  it('overwrites the previous value for the same slug', () => {
    let store = recordLastInput(empty, 'subnet-calculator', 'first', '2026-07-19T10:00:00.000Z');
    store = recordLastInput(store, 'subnet-calculator', 'second', '2026-07-19T10:05:00.000Z');
    expect(getLastInput(store, 'subnet-calculator')).toBe('second');
    expect(Object.keys(store.entries)).toHaveLength(1);
  });

  it('is a no-op for a value over the 16KB skip-write cap', () => {
    const huge = 'x'.repeat(16 * 1024 + 1);
    const store = recordLastInput(empty, 'subnet-calculator', huge, '2026-07-19T10:00:00.000Z');
    expect(store).toEqual(empty);
  });

  it('ignores a malformed slug rather than throwing', () => {
    expect(recordLastInput(empty, '../etc/passwd', 'x', '2026-07-19T10:00:00.000Z')).toEqual(empty);
  });

  it('evicts the least-recently-touched slug past the 12-slug cap', () => {
    let store = empty;
    for (let i = 0; i < 12; i++) {
      store = recordLastInput(store, `tool-${i}`, `v${i}`, `2026-07-19T10:${String(i).padStart(2, '0')}:00.000Z`);
    }
    expect(Object.keys(store.entries)).toHaveLength(12);
    store = recordLastInput(store, 'tool-12', 'v12', '2026-07-19T10:12:00.000Z');
    expect(Object.keys(store.entries)).toHaveLength(12);
    expect(getLastInput(store, 'tool-0')).toBeNull();
    expect(getLastInput(store, 'tool-12')).toBe('v12');
  });

  it('is a no-op for secret-shaped input, whatever the slug', () => {
    const key = '-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBg\n-----END PRIVATE KEY-----';
    expect(recordLastInput(empty, 'certificate-decoder', key, '2026-07-19T10:00:00.000Z')).toEqual(empty);
    expect(recordLastInput(empty, 'subnet-calculator', key, '2026-07-19T10:00:00.000Z')).toEqual(empty);
  });

  it('does not evict an existing entry when it refuses a secret', () => {
    const store = recordLastInput(empty, 'subnet-calculator', '10.0.0.0/24', '2026-07-19T10:00:00.000Z');
    const after = recordLastInput(store, 'subnet-calculator', 'ghp_16C7e42F292c6912E7710c838347Ae178B4a', '2026-07-19T10:05:00.000Z');
    expect(after).toBe(store);
    expect(getLastInput(after, 'subnet-calculator')).toBe('10.0.0.0/24');
  });
});

describe('looksSecret', () => {
  it('flags every PEM private-key variant', () => {
    for (const label of ['PRIVATE KEY', 'RSA PRIVATE KEY', 'EC PRIVATE KEY', 'ENCRYPTED PRIVATE KEY', 'OPENSSH PRIVATE KEY']) {
      expect(looksSecret(`-----BEGIN ${label}-----`)).toBe(true);
    }
  });

  it('flags well-known credential prefixes', () => {
    expect(looksSecret('token=ghp_16C7e42F292c6912E7710c838347Ae178B4a')).toBe(true);
    expect(looksSecret('github_pat_11ABCDEFG0123456789_abcdefghijklmnopqrstuvwxyz012345')).toBe(true);
    expect(looksSecret('AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE')).toBe(true);
    expect(looksSecret('xoxb-2508095029-1548959030-abcdefabcdef')).toBe(true);
    expect(looksSecret('sk-proj-abc123abc123abc123abc123')).toBe(true);
    expect(looksSecret('glpat-ABCDEFGHIJKLMNOPQRST')).toBe(true);
  });

  it('flags a three-segment JWT', () => {
    expect(
      looksSecret('eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U'),
    ).toBe(true);
  });

  it('flags credentials embedded in a URL', () => {
    expect(looksSecret('DATABASE_URL=postgres://svc:hunter2@db.internal:5432/app')).toBe(true);
  });

  it('leaves ordinary tool input alone', () => {
    // A certificate is not a secret — the cert decoder's whole job is reading these.
    expect(looksSecret('-----BEGIN CERTIFICATE-----\nMIIBkTCB+wIJAK\n-----END CERTIFICATE-----')).toBe(false);
    expect(looksSecret('-----BEGIN PUBLIC KEY-----')).toBe(false);
    expect(looksSecret('10.0.0.0/24')).toBe(false);
    expect(looksSecret('FROM node:22\nRUN npm ci')).toBe(false);
    expect(looksSecret('0 2 * * *')).toBe(false);
    expect(looksSecret('https://user@github.com/org/repo.git')).toBe(false); // user, no password
    expect(looksSecret('{"replicas": 3, "image": "app:1.2.3"}')).toBe(false);
  });
});

describe('looksSecret: an address with a password but no user name', () => {
  it.each([
    'redis://:hunter2@cache.internal:6379/0',
    'REDIS_URL=redis://:hunter2@cache.internal',
    'url: "rediss://:p%40ss@10.0.0.5:6380"',
    'docker run -e CACHE=redis://:hunter2@redis:6379 app',
    JSON.stringify({ text: 'broker\namqp://:hunter2@mq' }),
  ])('knows %s', (value) => expect(looksSecret(value)).toBe(true));

  it.each([
    ['no password', 'redis://cache.internal:6379/0'],
    ['a port and no host', 'redis://:6379'],
    ['a port, and an @ in the path', 'redis://:6379/users/@me'],
    ['an empty password', 'redis://:@cache.internal:6379'],
    ['a user name only', 'redis://default@cache.internal:6379'],
    ['an IPv6 host', 'http://[::1]:8080/a@b'],
    ['an IPv6 host without brackets', 'http://::1/a@b'],
    ['a port and an @ in the path', 'http://localhost:8080/@scope/pkg'],
    ['an image with a digest', 'docker://alpine:3.20/x@sha256:abc'],
    ['a git address', 'git@github.com:org/repo.git'],
    ['a mail address after a port', 'http://:8080 ops@example.com'],
    ['an emoji code', 'see://:smile: and @you'],
  ])('lets %s through', (_, value) => expect(looksSecret(value)).toBe(false));
});

describe('getLastInput', () => {
  it('returns null for an unknown or malformed slug', () => {
    const store: LastInputStore = { v: 1, entries: {} };
    expect(getLastInput(store, 'unknown-tool')).toBeNull();
    expect(getLastInput(store, '../etc')).toBeNull();
  });
});

describe('looksSecret: Kubernetes manifests', () => {
  const doc = (kind: string) => `apiVersion: v1\nkind: ${kind}\nmetadata:\n  name: db\ndata:\n  password: aHVudGVyMg==\n`;

  it.each([
    ['a Secret', doc('Secret')],
    ['quoted', doc('"Secret"')],
    ['single-quoted, with a comment', doc("'Secret' # do not commit")],
    ['a quoted key', doc('x').replace('kind: x', '"kind" : Secret')],
    ['CRLF line ends', doc('Secret').replace(/\n/g, '\r\n')],
    ['the second document', `${doc('ConfigMap')}---\n${doc('Secret')}`],
    ['an item of a List', 'apiVersion: v1\nkind: List\nitems:\n- kind: Secret\n  data: {a: Yg==}\n'],
    ['flow style', '{apiVersion: v1, kind: Secret, data: {a: Yg==}}'],
    ['JSON', '{"apiVersion":"v1","kind":"Secret","data":{"a":"Yg=="}}'],
    ['JSON, indented', JSON.stringify({ kind: 'List', items: [{ kind: 'Secret' }] }, null, 2)],
    ['a SecretList', '{"kind":"SecretList","items":[]}'],
    ['inside the JSON a tool stores (YAML)', JSON.stringify({ config: doc('Secret'), labels: '' })],
    ['inside the JSON a tool stores (JSON)', JSON.stringify({ text: '{"kind": "Secret"}' })],
  ])('knows %s', (_, value) => expect(looksSecret(value)).toBe(true));

  it.each([
    ['a ConfigMap', doc('ConfigMap')],
    ['a SecretStore', doc('SecretStore')],
    ['a SealedSecret', doc('SealedSecret')],
    ['an ExternalSecret', doc('ExternalSecret')],
    ['a SecretProviderClass', doc('SecretProviderClass')],
    ['a secretKeyRef', 'env:\n- name: A\n  valueFrom:\n    secretKeyRef:\n      name: db\n      key: password\n'],
    ['the words in a sentence', 'a kind of Secret garden'],
    ['another key that ends in kind', 'mankind: Secret\nby.kind: Secret'],
  ])('lets %s through', (_, value) => expect(looksSecret(value)).toBe(false));

  it('is not written by recordLastInput', () => {
    const store = parseLastInputStore(null);
    expect(recordLastInput(store, 'json-yaml-converter', doc('Secret'), '2027-01-01T00:00:00.000Z')).toBe(store);
  });
});

describe('looksSecret: text stored as JSON', () => {
  // A line break in front of a token becomes the two characters `\n`, and the
  // `n` then sticks to the token.
  const tokens = [
    'ghp_16C7e42F292c6912E7710c838347Ae178B4a',
    'glpat-ABCDEFGHIJKLMNOPQRST',
    'AKIAIOSFODNN7EXAMPLE',
    'xoxb-2508095029-1548959030-abcdefabcdef',
    'sk-proj-abc123abc123abc123abc123',
    'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U',
  ];
  it.each(tokens.flatMap((token) => ['\n', '\r\n', '\t', '\f', '\u0001'].map((gap) => [JSON.stringify(gap), token])))(
    'knows a token after %s',
    (gap, token) => {
      const text = `first line${JSON.parse(gap)}${token}`;
      expect(looksSecret(JSON.stringify({ text }))).toBe(true);
      expect(looksSecret(JSON.stringify({ state: JSON.stringify({ text }) }))).toBe(true);
    },
  );

  it('lets an ordinary log through', () => {
    expect(looksSecret(JSON.stringify({ text: 'GET /a 200\nnext line\tdone', pattern: '^\\d+\\n' }))).toBe(false);
  });
});

describe('looksSecret: percent-encoded text', () => {
  // In `%3Dghp_…` the `D` sticks to the token, and `%3A%2F%2F` hides the address around a password.
  const token = 'ghp_16C7e42F292c6912E7710c838347Ae178B4a';
  const twice = (text: string) => encodeURIComponent(encodeURIComponent(text));
  it.each([
    ['a token in an address', encodeURIComponent(`https://x.example/?token=${token}`)],
    ['a token in an address, encoded twice', twice(`https://x.example/?token=${token}`)],
    ['a token in lower-case escapes', `https%3a%2f%2fx.example%2f%3ftoken%3d${token}`],
    ['a token after an encoded line break', `a%0A${token}`],
    ['a token beside bytes that are no text', `%ff%3D${token}`],
    ['a password in an address', encodeURIComponent('https://user:hunter2@x.example/')],
    ['a password in a nested address', 'https://x.example/?next=https%3A%2F%2Fuser%3Ahunter2%40y.example%2F'],
    ['a private key', encodeURIComponent('-----BEGIN PRIVATE KEY-----')],
    ['a Kubernetes Secret', encodeURIComponent('apiVersion: v1\nkind: Secret\n')],
  ])('knows %s', (_, value) => expect(looksSecret(value)).toBe(true));

  it.each([
    ['an ordinary address', encodeURIComponent('https://x.example/a b?q=1&next=/docs#top')],
    ['an address with an e-mail', 'https://x.example/?to=ops%40x.example'],
    ['percent signs that are no escapes', '100% of 5%zz, date +%Y-%m-%d'],
  ])('lets %s through', (_, value) => expect(looksSecret(value)).toBe(false));
});

describe('forgetLastInput', () => {
  const at = '2027-01-02T00:00:00.000Z';
  it('removes one tool and keeps the others', () => {
    const store = recordLastInput(recordLastInput(parseLastInputStore(null), 'a-tool', 'x', at), 'b-tool', 'y', at);
    expect(Object.keys(forgetLastInput(store, 'a-tool').entries)).toEqual(['b-tool']);
  });
  it('returns the same store when there is nothing to remove', () => {
    const store = parseLastInputStore(null);
    expect(forgetLastInput(store, 'a-tool')).toBe(store);
  });
});
