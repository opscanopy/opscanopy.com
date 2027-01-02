import { afterEach, describe, expect, it, vi } from 'vitest';
import { base64UrlDecode } from '../codec';
import { decodeState, encodeState } from './share';

const at = (hash: string) => vi.stubGlobal('window', { location: { hash } });

describe('share link of the regex & log line tester', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('writes and reads the format of the links that exist', () => {
    // {"pattern":"ä+","flags":"g","text":"b"}
    const link = '#s=eyJwYXR0ZXJuIjoiw6QrIiwiZmxhZ3MiOiJnIiwidGV4dCI6ImIifQ';
    expect(encodeState('ä+', 'g', 'b')).toBe(link);
    at(link);
    expect(decodeState()).toEqual({ pattern: 'ä+', flags: 'g', text: 'b' });
  });

  it.each([
    ['(?<level>ERROR)', 'gm', 'line one\nline two'],
    ['', '', ''],
    ['\\d+', 'g', 'café — 日本語 — 🚀 42'],
  ])('%s: a link gives back what was put in', (pattern, flags, text) => {
    const link = encodeState(pattern, flags, text);
    expect(JSON.parse(base64UrlDecode(link.slice('#s='.length)))).toEqual({ pattern, flags, text });
    at(link);
    expect(decodeState()).toEqual({ pattern, flags, text });
  });

  it.each(['', '#playground', '#s=', '#s=%%%', '#s=e30'])('%s holds no input', (hash) => {
    at(hash);
    expect(decodeState()).toBeNull();
  });
});
