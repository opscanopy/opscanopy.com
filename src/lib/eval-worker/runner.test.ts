/**
 * The shared evaluation runner. A Worker cannot run in vitest's node
 * environment, so these tests drive the runner with a fake one that behaves
 * like the real entries: it says `ready` once loaded and answers a run only
 * when the test says so.
 */
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createEvalRunner, EVAL_TIMEOUT_MESSAGE, EVAL_TIMEOUT_MS, type WorkerLike } from './runner';
import { serve, type WorkerScope } from './serve';
import { run as runRegex } from '../regex-tester/engine';
import { examples as regexExamples } from '../regex-tester/examples';
import { matchRoute } from '../alertmanager-route-tester/engine';
import { examples as routeExamples } from '../alertmanager-route-tester/examples';
import { applyRelabel } from '../prometheus-relabel-tester/engine';
import { examples as relabelExamples } from '../prometheus-relabel-tester/examples';
import { runTests } from '../alertlint/engine';
import { examples as lokiExamples } from '../alertlint/examples';

interface FakeWorker extends WorkerLike {
  posted: Array<{ type: string; id: number; args: unknown[] }>;
  terminated: boolean;
  reply(data: unknown): void;
  fail(message: string): void;
}

function fakeSpawn(mode: 'ready' | 'silent' | 'error' = 'ready') {
  const spawned: FakeWorker[] = [];
  const spawn = (): WorkerLike => {
    const w: FakeWorker = {
      posted: [],
      terminated: false,
      onmessage: null,
      onerror: null,
      postMessage: (msg) => void w.posted.push(msg as FakeWorker['posted'][number]),
      terminate: () => void (w.terminated = true),
      reply: (data) => w.onmessage?.({ data } as MessageEvent),
      fail: (message) => w.onerror?.({ message, preventDefault() {} } as unknown as ErrorEvent),
    };
    spawned.push(w);
    if (mode === 'ready') queueMicrotask(() => w.reply({ type: 'ready' }));
    if (mode === 'error') queueMicrotask(() => w.fail('blocked'));
    return w;
  };
  return { spawn, spawned };
}

const tick = () => vi.advanceTimersByTimeAsync(0);
const noFallback = () => {
  throw new Error('the fallback must not run');
};

describe('createEvalRunner', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('returns the answer of the worker', async () => {
    const { spawn, spawned } = fakeSpawn();
    const runner = createEvalRunner<[string, string], string>({ spawn, fallback: noFallback });
    const answer = runner.run('a', 'b');
    await tick();
    const [msg] = spawned[0].posted;
    expect(msg).toMatchObject({ type: 'run', args: ['a', 'b'] });
    spawned[0].reply({ type: 'result', id: msg.id, value: 'ab' });
    await expect(answer).resolves.toBe('ab');
  });

  it('uses one worker for runs that finish', async () => {
    const { spawn, spawned } = fakeSpawn();
    const runner = createEvalRunner<[number], number>({ spawn, fallback: noFallback });
    for (const n of [1, 2, 3]) {
      const answer = runner.run(n);
      await tick();
      const msg = spawned[0].posted[n - 1];
      spawned[0].reply({ type: 'result', id: msg.id, value: n * 10 });
      await expect(answer).resolves.toBe(n * 10);
    }
    expect(spawned).toHaveLength(1);
  });

  it('stops the worker at the limit, says so and has a fresh one ready', async () => {
    const { spawn, spawned } = fakeSpawn();
    const runner = createEvalRunner<[string], string>({ spawn, fallback: noFallback });
    const slow = runner.run('slow');
    const outcome = expect(slow).rejects.toThrow(EVAL_TIMEOUT_MESSAGE);
    await tick();
    await vi.advanceTimersByTimeAsync(EVAL_TIMEOUT_MS - 1);
    expect(spawned[0].terminated).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    await outcome;
    expect(spawned[0].terminated).toBe(true);
    expect(spawned).toHaveLength(2);

    const next = runner.run('quick');
    await tick();
    spawned[1].reply({ type: 'result', id: spawned[1].posted[0].id, value: 'ok' });
    await expect(next).resolves.toBe('ok');
  });

  it('answers in under three seconds with the debounce of the page', () => {
    expect(EVAL_TIMEOUT_MS + 220).toBeLessThan(3000);
    expect(EVAL_TIMEOUT_MESSAGE).toBe(
      'This pattern takes too long on this text. Simplify the pattern or shorten the text.',
    );
  });

  it('starts the limit only when the worker has loaded', async () => {
    const { spawn, spawned } = fakeSpawn('silent');
    const runner = createEvalRunner<[string], string>({ spawn, fallback: noFallback });
    const answer = runner.run('x');
    await vi.advanceTimersByTimeAsync(EVAL_TIMEOUT_MS + 1000);
    spawned[0].reply({ type: 'ready' });
    await tick();
    spawned[0].reply({ type: 'result', id: spawned[0].posted[0].id, value: 'late' });
    await expect(answer).resolves.toBe('late');
  });

  it('replaces a running input with a newer one, and the old answer never arrives', async () => {
    const { spawn, spawned } = fakeSpawn();
    const runner = createEvalRunner<[string], string>({ spawn, fallback: noFallback });
    const first = runner.run('first');
    await tick();
    const old = spawned[0].posted[0];
    const second = runner.run('second');
    await expect(first).resolves.toBeNull();
    expect(spawned[0].terminated).toBe(true);
    await tick();
    spawned[0].reply({ type: 'result', id: old.id, value: 'old' });
    spawned[1].reply({ type: 'result', id: old.id, value: 'old' });
    spawned[1].reply({ type: 'result', id: spawned[1].posted[0].id, value: 'new' });
    await expect(second).resolves.toBe('new');
  });

  it('keeps a worker that is still loading when a newer input arrives', async () => {
    const { spawn, spawned } = fakeSpawn('silent');
    const runner = createEvalRunner<[string], string>({ spawn, fallback: noFallback });
    const first = runner.run('first');
    const second = runner.run('second');
    spawned[0].reply({ type: 'ready' });
    await expect(first).resolves.toBeNull();
    await tick();
    expect(spawned).toHaveLength(1);
    expect(spawned[0].posted.map((m) => m.args[0])).toEqual(['second']);
    spawned[0].reply({ type: 'result', id: spawned[0].posted[0].id, value: 'new' });
    await expect(second).resolves.toBe('new');
  });

  it('cancel() ends the running input without an answer', async () => {
    const { spawn, spawned } = fakeSpawn();
    const runner = createEvalRunner<[string], string>({ spawn, fallback: noFallback });
    const answer = runner.run('x');
    await tick();
    runner.cancel();
    await expect(answer).resolves.toBeNull();
    expect(spawned[0].terminated).toBe(true);
  });

  it.each(['error', 'silent'] as const)('evaluates on the page when the worker cannot start (%s)', async (mode) => {
    const { spawn, spawned } = fakeSpawn(mode);
    const runner = createEvalRunner<[string], string>({ spawn, fallback: (s) => `page:${s}`, startMs: 5000 });
    const answer = runner.run('x');
    await vi.advanceTimersByTimeAsync(5000);
    await expect(answer).resolves.toBe('page:x');
    await expect(runner.run('y')).resolves.toBe('page:y');
    expect(spawned).toHaveLength(1);
  });

  it('evaluates on the page when the browser has no Worker', async () => {
    const runner = createEvalRunner<[string], string>({
      spawn: () => {
        throw new ReferenceError('Worker is not defined');
      },
      fallback: async (s) => `page:${s}`,
    });
    await expect(runner.run('x')).resolves.toBe('page:x');
  });

  it('passes on an error the evaluation threw, and keeps the worker', async () => {
    const { spawn, spawned } = fakeSpawn();
    const runner = createEvalRunner<[string], string>({ spawn, fallback: noFallback });
    const answer = runner.run('x');
    await tick();
    spawned[0].reply({ type: 'failed', id: spawned[0].posted[0].id, message: 'bad input' });
    await expect(answer).rejects.toThrow('bad input');
    expect(spawned[0].terminated).toBe(false);
  });

  it('a worker that fails during a run ends that run and is replaced, not the fallback', async () => {
    const { spawn, spawned } = fakeSpawn();
    const runner = createEvalRunner<[string], string>({ spawn, fallback: noFallback });
    const answer = runner.run('x');
    await tick();
    const outcome = expect(answer).rejects.toThrow('out of memory');
    spawned[0].fail('out of memory');
    await outcome;
    const next = runner.run('y');
    await tick();
    spawned[1].reply({ type: 'result', id: spawned[1].posted[0].id, value: 'ok' });
    await expect(next).resolves.toBe('ok');
  });
});

describe('serve', () => {
  function scopeOf() {
    const sent: unknown[] = [];
    const scope: WorkerScope = { onmessage: null, postMessage: (m) => void sent.push(m) };
    return { scope, sent };
  }

  it('says ready, then answers each run with its id', async () => {
    const { scope, sent } = scopeOf();
    serve((a: string, b: string) => a + b, scope);
    expect(sent).toEqual([{ type: 'ready' }]);
    await scope.onmessage!({ data: { type: 'run', id: 7, args: ['x', 'y'] } });
    expect(sent[1]).toEqual({ type: 'result', id: 7, value: 'xy' });
  });

  it('turns a thrown error into an answer', async () => {
    const { scope, sent } = scopeOf();
    serve(() => {
      throw new Error('no');
    }, scope);
    await scope.onmessage!({ data: { type: 'run', id: 1, args: [] } });
    expect(sent[1]).toEqual({ type: 'failed', id: 1, message: 'no' });
  });
});

describe('the four testers', () => {
  it('have results that survive the trip from a worker unchanged', () => {
    const results: unknown[] = [
      ...regexExamples.map((e) => runRegex(e.pattern, e.flags, e.text)),
      ...routeExamples.map((e) => matchRoute(e.config, e.labels)),
      ...relabelExamples.map((e) => applyRelabel(e.configs, e.labels)),
      ...lokiExamples.map((e) => runTests(e.rulesYaml, e.testYaml)),
    ];
    for (const r of results) expect(structuredClone(r)).toEqual(r);
  });

  it.each([
    ['RegexLogTesterPlayground', 'regex.worker.ts', /engine\.run\(/],
    ['AlertmanagerRouteTesterPlayground', 'alertmanager.worker.ts', /engine\.matchRoute\(/],
    ['PrometheusRelabelTesterPlayground', 'relabel.worker.ts', /engine\.applyRelabel\(/],
    ['AlertLintPlayground', 'loki.worker.ts', /engine\.runTests\(/],
  ])('%s evaluates through the runner', (component, entry, direct) => {
    const source = readFileSync(new URL(`../../components/${component}.astro`, import.meta.url), 'utf8');
    expect(source).toContain('createEvalRunner');
    expect(source).toContain(`new Worker(new URL('../lib/eval-worker/${entry}', import.meta.url)`);
    const calls = source.split('\n').filter((l) => direct.test(l) && !l.includes('fallback:'));
    expect(calls).toEqual([]);
  });
});
