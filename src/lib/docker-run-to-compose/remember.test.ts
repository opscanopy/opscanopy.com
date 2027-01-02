import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LAST_INPUT_KEY } from '../tool-state/last-input';
import { linkNote } from './link-note';
import { remember } from './remember';

const SLUG = 'docker-run-to-compose';
const SECRET = 'docker run -e POSTGRES_PASSWORD=hunter2 postgres:16';
const stored = () => JSON.parse(localStorage.getItem(LAST_INPUT_KEY) ?? '{"entries":{}}').entries as Record<string, { value: string }>;

beforeEach(() => {
  const box = new Map<string, string>();
  vi.stubGlobal('localStorage', { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v) });
});
afterEach(() => vi.unstubAllGlobals());

describe('the last input of the docker run converter', () => {
  it('keeps a command without a secret', () => {
    remember(SLUG, 'docker run nginx', '');
    expect(stored()[SLUG].value).toBe('docker run nginx');
  });
  it('stores nothing when the note is shown, and removes the older one of this tool only', () => {
    remember('jq-playground', '#q=.a', '');
    remember(SLUG, 'docker run nginx', '');
    remember(SLUG, SECRET, linkNote(SECRET));
    expect(Object.keys(stored())).toEqual(['jq-playground']);
    expect(localStorage.getItem(LAST_INPUT_KEY)).not.toContain('hunter2');
  });
  it('does nothing when the browser refuses storage', () => {
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('denied'); } });
    expect(() => { remember(SLUG, 'a', ''); remember(SLUG, SECRET, 'note'); }).not.toThrow();
  });
  it('is the only way the playground stores a command', () => {
    const s = readFileSync(new URL('../../components/DockerRunToComposePlayground.astro', import.meta.url), 'utf8');
    expect(s).not.toContain('recordToolLastInput');
    expect(s).toContain('remember(SLUG');
  });
});
