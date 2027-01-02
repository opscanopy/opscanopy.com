/**
 * Runs a tester's evaluation in a Web Worker with a time limit.
 *
 * The regex, Alertmanager, relabel and Loki testers match the visitor's own
 * patterns. Each sends its input to its worker entry in this folder; when no
 * answer arrives within `EVAL_TIMEOUT_MS`, the worker is stopped, `run()`
 * rejects with `EVAL_TIMEOUT_MESSAGE` and a fresh worker is started for the
 * next input.
 *
 * A newer input replaces a running one: the older `run()` resolves to `null`,
 * so its answer can never be painted over the newer one. When a worker cannot
 * start (no `Worker`, script blocked or not loaded within `EVAL_START_MS`),
 * `fallback` evaluates on the page for the rest of the visit.
 *
 * Pure apart from `setTimeout`: the worker is injected through `spawn`, so
 * everything here is tested in node with a fake (`runner.test.ts`).
 */
import type { WorkerLike } from '../jq-playground/runner';
import type { EvalReply } from './serve';

export type { WorkerLike };

/** Longest evaluation, counted from the moment the worker has loaded. */
export const EVAL_TIMEOUT_MS = 2000;
/** Longest wait for the worker script itself. */
export const EVAL_START_MS = 10_000;

export const EVAL_TIMEOUT_MESSAGE =
  'This pattern takes too long on this text. Simplify the pattern or shorten the text.';

export interface EvalRunnerOptions<A extends unknown[], R> {
  spawn: () => WorkerLike;
  /** The same evaluation on the page, used only when no worker can start. */
  fallback: (...args: A) => R | Promise<R>;
  timeoutMs?: number;
  startMs?: number;
}

export interface EvalRunner<A extends unknown[], R> {
  /** Resolves to the result, or `null` when a newer input replaced this one. */
  run(...args: A): Promise<R | null>;
  /** End the running input, if any, without an answer. */
  cancel(): void;
}

export function createEvalRunner<A extends unknown[], R>({
  spawn,
  fallback,
  timeoutMs = EVAL_TIMEOUT_MS,
  startMs = EVAL_START_MS,
}: EvalRunnerOptions<A, R>): EvalRunner<A, R> {
  let worker: WorkerLike | null = null;
  /** Resolves to true once the worker answers, false when it cannot start. */
  let ready: Promise<boolean> | null = null;
  let onPage = false;
  let current: { id: number; resolve: (value: R | null) => void; reject: (err: Error) => void } | null = null;
  let lastId = 0;

  function kill(): void {
    worker?.terminate();
    worker = null;
    ready = null;
  }

  function start(): Promise<boolean> {
    if (onPage) return Promise.resolve(false);
    if (ready) return ready;
    ready = new Promise<boolean>((resolve) => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const giveUp = (): void => {
        clearTimeout(timer);
        onPage = true;
        kill();
        resolve(false);
      };
      let w: WorkerLike;
      try {
        w = spawn();
      } catch {
        giveUp();
        return;
      }
      worker = w;
      let started = false;
      timer = setTimeout(giveUp, startMs);
      w.onmessage = ({ data }) => {
        if (worker !== w) return; // already replaced
        const msg = data as EvalReply;
        if (msg.type === 'ready') {
          started = true;
          clearTimeout(timer);
          resolve(true);
        } else if (current?.id === msg.id) {
          if (msg.type === 'result') current.resolve(msg.value as R);
          else current.reject(new Error(msg.message));
        }
      };
      w.onerror = (event) => {
        event.preventDefault();
        if (worker !== w) return;
        if (!started) {
          giveUp();
          return;
        }
        kill();
        current?.reject(new Error(event.message || 'The evaluation stopped unexpectedly.'));
      };
    });
    return ready;
  }

  function cancel(): void {
    lastId++;
    if (!current) return; // idle, or still loading: the worker stays usable
    const { resolve } = current;
    kill();
    resolve(null);
  }

  async function run(...args: A): Promise<R | null> {
    cancel();
    const id = lastId;
    const usable = await start();
    if (id !== lastId) return null;
    if (!usable || !worker) {
      const value = await fallback(...args);
      return id === lastId ? value : null;
    }
    const w = worker;
    return new Promise<R | null>((resolve, reject) => {
      const timer = setTimeout(() => {
        kill();
        current?.reject(new Error(EVAL_TIMEOUT_MESSAGE));
        void start();
      }, timeoutMs);
      const settle = (): void => {
        clearTimeout(timer);
        current = null;
      };
      current = {
        id,
        resolve: (value) => {
          settle();
          resolve(value);
        },
        reject: (err) => {
          settle();
          reject(err);
        },
      };
      w.postMessage({ type: 'run', id, args });
    });
  }

  return { run, cancel };
}
