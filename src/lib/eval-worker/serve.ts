/**
 * The worker side of `runner.ts`: says `ready` once the entry has loaded, then
 * answers every run with its id. Each tester has its own entry next to this
 * file, because Vite ships a worker as one file: a shared entry would make
 * every page download all four engines.
 */

/** Worker → page messages. */
export type EvalReply =
  | { type: 'ready' }
  | { type: 'result'; id: number; value: unknown }
  | { type: 'failed'; id: number; message: string };

/** Page → worker messages. */
export interface EvalRequest {
  type: 'run';
  id: number;
  args: unknown[];
}

/** The slice of the worker's global scope used here. */
export interface WorkerScope {
  onmessage: ((event: { data: EvalRequest }) => unknown) | null;
  postMessage(message: EvalReply): void;
}

export function serve<A extends unknown[]>(
  evaluate: (...args: A) => unknown,
  scope: WorkerScope = self as unknown as WorkerScope,
): void {
  scope.onmessage = async ({ data }) => {
    try {
      scope.postMessage({ type: 'result', id: data.id, value: await evaluate(...(data.args as A)) });
    } catch (err) {
      scope.postMessage({ type: 'failed', id: data.id, message: err instanceof Error ? err.message : String(err) });
    }
  };
  scope.postMessage({ type: 'ready' });
}
