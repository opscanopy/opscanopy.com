/**
 * LLM Token Counter — byte pair merging with a priority queue.
 *
 * Makes the same merges in the same order as gpt-tokenizer 4.0.0 (lowest rank
 * first, leftmost on a tie), so every token is the same; merge.test.ts compares
 * the two. It takes the place of one method of the library's core object. The
 * package is pinned to an exact version, and the test fails if a bump moves
 * that method.
 */

/** The part of gpt-tokenizer's `BytePairEncodingCore` that is used here. */
export interface MergeCore {
  bytePairMerge(piece: Uint8Array): number[];
  getBpeRankFromBytes(key: Uint8Array): number | undefined;
  getBpeRankFromBytesOrThrow(key: Uint8Array): number;
}

/** Shorter pieces (every normal word) stay with the library's own loop. */
const SHORT = 256;
/** Queue key = rank × 2^30 + start. Ranks stay under 2^18, so a key is an exact number. */
const START_RANGE = 2 ** 30;

/** Merge one piece of text into token ids. */
export function mergeBytes(core: MergeCore, piece: Uint8Array): number[] {
  const n = piece.length;
  // Parts form a linked list over their start offsets; `next[i]` is also the end.
  const next = new Int32Array(n + 1);
  const previous = new Int32Array(n + 1);
  /** Rank of the part at `i` joined with the one after it, or -1. */
  const pairRank = new Int32Array(n + 1).fill(-1);
  const queue: number[] = [];

  const rate = (i: number): void => {
    const middle = next[i];
    const rank = middle < n ? core.getBpeRankFromBytes(piece.subarray(i, next[middle])) : undefined;
    pairRank[i] = rank ?? -1;
    if (rank !== undefined) push(queue, rank * START_RANGE + i);
  };

  for (let i = 0; i <= n; i += 1) {
    next[i] = i + 1;
    previous[i] = i - 1;
  }
  for (let i = 0; i < n - 1; i += 1) rate(i);

  while (queue.length > 0) {
    const key = pop(queue);
    const i = key % START_RANGE;
    // An entry is stale once its pair has changed.
    if (pairRank[i] !== (key - i) / START_RANGE) continue;
    const gone = next[i];
    next[i] = next[gone];
    previous[next[i]] = i;
    pairRank[gone] = -1;
    rate(i);
    if (i > 0) rate(previous[i]);
  }

  const tokens: number[] = [];
  for (let i = 0; i < n; i = next[i]) tokens.push(core.getBpeRankFromBytesOrThrow(piece.subarray(i, next[i])));
  return tokens;
}

/** Use `mergeBytes` for long pieces of this encoding from now on. */
export function useFastMerge(encoding: unknown): void {
  const api = (encoding as { default?: { bytePairEncodingCoreProcessor?: MergeCore } } | null)?.default;
  const core = api?.bytePairEncodingCoreProcessor;
  if (!core || typeof core.bytePairMerge !== 'function' || Object.hasOwn(core, 'bytePairMerge')) return;
  const original = core.bytePairMerge;
  core.bytePairMerge = (piece) => (piece.length <= SHORT ? original.call(core, piece) : mergeBytes(core, piece));
}

/* A binary heap of numbers, smallest first. */

function push(heap: number[], value: number): void {
  let i = heap.length;
  heap.push(value);
  while (i > 0) {
    const parent = (i - 1) >> 1;
    if (heap[parent] <= value) break;
    heap[i] = heap[parent];
    i = parent;
  }
  heap[i] = value;
}

function pop(heap: number[]): number {
  const top = heap[0];
  const last = heap.pop() as number;
  const n = heap.length;
  if (n === 0) return top;
  let i = 0;
  for (;;) {
    let child = 2 * i + 1;
    if (child >= n) break;
    if (child + 1 < n && heap[child + 1] < heap[child]) child += 1;
    if (heap[child] >= last) break;
    heap[i] = heap[child];
    i = child;
  }
  heap[i] = last;
  return top;
}
