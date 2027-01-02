import { afterEach, describe, expect, it, vi } from 'vitest';
import { decodeState, encodeState } from './share';

const at = (hash: string) => vi.stubGlobal('window', { location: { hash } });

describe('share link of the Loki alert rule tester', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('writes and reads the format of the links that exist', () => {
    // {"rules":"a: ä","test":"b"}
    const link = '#s=eyJydWxlcyI6ImE6IMOkIiwidGVzdCI6ImIifQ';
    expect(encodeState('a: ä', 'b')).toBe(link);
    at(link);
    expect(decodeState()).toEqual({ rules: 'a: ä', test: 'b' });
  });

  it.each(['', '#playground', '#s=', '#s=%%%', '#s=e30'])('%s holds no documents', (hash) => {
    at(hash);
    expect(decodeState()).toBeNull();
  });
});
