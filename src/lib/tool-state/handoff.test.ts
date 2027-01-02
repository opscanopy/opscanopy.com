import { afterEach, describe, it, expect, vi } from 'vitest';
import { HANDOFF_KEY, buildHandoff, parseHandoff, readHandoffOnce, writeHandoff } from './handoff';

describe('parseHandoff', () => {
  it('returns null for null, empty, and garbage input', () => {
    expect(parseHandoff(null)).toBeNull();
    expect(parseHandoff('')).toBeNull();
    expect(parseHandoff('not json')).toBeNull();
    expect(parseHandoff('[1,2,3]')).toBeNull();
    expect(parseHandoff('"just a string"')).toBeNull();
  });

  it('returns null for an empty value', () => {
    expect(parseHandoff(JSON.stringify({ value: '' }))).toBeNull();
  });

  it('extracts a well-formed value', () => {
    expect(parseHandoff(JSON.stringify({ value: 'eyJhbGciOiJIUzI1NiJ9' }))).toBe('eyJhbGciOiJIUzI1NiJ9');
  });

  it('round-trips through buildHandoff', () => {
    expect(parseHandoff(buildHandoff('some secret-looking value'))).toBe('some secret-looking value');
  });

  it('exports the storage key page scripts write under', () => {
    expect(HANDOFF_KEY).toBe('oc-handoff-v1');
  });
});

describe('writeHandoff', () => {
  afterEach(() => vi.unstubAllGlobals());
  function stubSession() {
    const data = new Map<string, string>();
    vi.stubGlobal('sessionStorage', {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
      removeItem: (k: string) => void data.delete(k),
    });
    return data;
  }

  it('hands a value over once', () => {
    stubSession();
    writeHandoff('eyJhbGciOiJIUzI1NiJ9');
    expect(readHandoffOnce()).toBe('eyJhbGciOiJIUzI1NiJ9');
    expect(readHandoffOnce()).toBeNull();
  });

  it('stores nothing for a Kubernetes Secret', () => {
    const data = stubSession();
    writeHandoff('apiVersion: v1\nkind: Secret\ndata:\n  password: aHVudGVyMg==\n');
    expect(data.size).toBe(0);
  });
});
