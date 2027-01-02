import { describe, it, expect } from 'vitest';
import * as o200k from 'gpt-tokenizer/encoding/o200k_base';
import * as cl100k from 'gpt-tokenizer/encoding/cl100k_base';
import { countTokens, MAX_CHARS } from './engine';
import { mergeBytes, type MergeCore } from './merge';

const ENCODERS = [
  ['o200k_base', o200k],
  ['cl100k_base', cl100k],
] as const;

/** The library's own method, read from the class so that a replaced one is never compared with itself. */
function library(enc: unknown): { core: MergeCore; merge: (piece: Uint8Array) => number[] } {
  const core = (enc as { default: { bytePairEncodingCoreProcessor: MergeCore } }).default.bytePairEncodingCoreProcessor;
  const own = (Object.getPrototypeOf(core) as MergeCore).bytePairMerge;
  return { core, merge: (piece) => own.call(core, piece) };
}

/** A small seeded generator, so that a failing run can be repeated. */
function random(seed: number): (max: number) => number {
  let x = seed;
  return (max) => {
    x = (Math.imul(x, 1103515245) + 12345) >>> 0;
    return Math.floor((x / 2 ** 32) * max);
  };
}

const ALPHABETS = ['a', 'ab', 'the quick brown', 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', '=-_*#', 'äöüßéñ', '日本語中文한국어', '🚀👋🏽✅', '\u0000\u00a0\u200b\ufeff'];

describe('mergeBytes', () => {
  for (const [id, enc] of ENCODERS) {
    it(`${id}: gives the library's tokens for 600 random pieces`, () => {
      const { core, merge } = library(enc);
      const next = random(7);
      const bytes = new TextEncoder();
      for (let n = 0; n < 600; n += 1) {
        const letters = [...ALPHABETS[n % ALPHABETS.length]];
        let text = '';
        for (let i = next(300); i >= 0; i -= 1) text += letters[next(letters.length)];
        const piece = bytes.encode(text);
        expect(mergeBytes(core, piece), JSON.stringify(text)).toEqual(merge(piece));
      }
    });

    it(`${id}: gives the library's tokens for random bytes, one byte and no byte`, () => {
      const { core, merge } = library(enc);
      const next = random(11);
      for (const size of [0, 1, 2, 3, 400]) {
        const piece = Uint8Array.from({ length: size }, () => next(256));
        expect(mergeBytes(core, piece)).toEqual(merge(piece));
      }
    });
  }
});

describe('countTokens with one word of MAX_CHARS letters', () => {
  for (const [id, enc] of ENCODERS) {
    it(`${id}: counts it within five seconds`, { timeout: 120_000 }, () => {
      const text = 'a'.repeat(MAX_CHARS - 1);
      const start = performance.now();
      const result = countTokens(text, id, enc);
      expect(performance.now() - start).toBeLessThan(5_000);
      expect(result.spans.map((s) => s.text).join('')).toBe(text);
      // One token for eight letters; the library's own result for this text has 12,501.
      expect(result.tokens).toHaveLength(12_501);
    });

    it(`${id}: counts one word of MAX_CHARS Chinese and Japanese letters`, { timeout: 120_000 }, () => {
      const text = '日本語'.repeat(MAX_CHARS / 3);
      const result = countTokens(text, id, enc);
      expect(result.spans.map((s) => s.text).join('')).toBe(text);
      expect(result.spans.flatMap((s) => s.ids)).toEqual(result.tokens);
    });
  }
});
