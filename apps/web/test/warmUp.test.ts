import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mayWarmUp } from '../src/cas/warmUp';
import { createWorkerRuntime } from '../src/cas/workerRuntime';

describe('mayWarmUp', () => {
  it('loads early in the installed apps and where the connection is unknown or fast', () => {
    expect(mayWarmUp(true, { type: 'cellular', saveData: true })).toBe(true);
    expect(mayWarmUp(false)).toBe(true);
    expect(mayWarmUp(false, { effectiveType: '4g' })).toBe(true);
  });
  it('waits until needed on a metered or slow connection', () => {
    expect(mayWarmUp(false, { saveData: true })).toBe(false);
    expect(mayWarmUp(false, { type: 'cellular', effectiveType: '4g' })).toBe(false);
    expect(mayWarmUp(false, { effectiveType: '3g' })).toBe(false);
  });
});

describe('warming up the worker', () => {
  class FakeWorker {
    static made: FakeWorker[] = [];
    sent: { type: string; id?: number }[] = [];
    onmessage?: (e: { data: unknown }) => void;
    constructor() {
      FakeWorker.made.push(this);
    }
    postMessage(m: { type: string }) {
      this.sent.push(m);
    }
    terminate() {}
  }
  beforeEach(() => {
    FakeWorker.made = [];
    vi.stubGlobal('Worker', FakeWorker);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('starts one worker, which the first request then uses', async () => {
    const states: string[] = [];
    const r = createWorkerRuntime((s) => states.push(s));
    r.warmUp();
    r.warmUp();
    const answer = r.run('diff', ['x'], false);
    expect(FakeWorker.made).toHaveLength(1);
    const w = FakeWorker.made[0]!;
    expect(w.sent.map((m) => m.type)).toEqual(['warm', 'run']);
    w.onmessage!({ data: { type: 'ready' } });
    w.onmessage!({ data: { type: 'answer', id: w.sent[1]!.id, answer: { ok: false, error: 'x' } } });
    expect(await answer).toEqual({ ok: false, error: 'x' });
    expect(states).toEqual(['loading', 'ready']);
  });
  it('does nothing once a request has started the worker', () => {
    const r = createWorkerRuntime(() => {});
    void r.run('diff', ['x'], false);
    r.warmUp();
    FakeWorker.made[0]!.onmessage!({ data: { type: 'answer', id: 1, answer: { ok: false, error: '' } } });
    expect(FakeWorker.made[0]!.sent.map((m) => m.type)).toEqual(['run']);
  });
  it('goes back to idle quietly when the early load fails', () => {
    const states: string[] = [];
    createWorkerRuntime((s) => states.push(s)).warmUp();
    FakeWorker.made[0]!.onmessage!({ data: { type: 'failed' } });
    expect(states).toEqual(['loading', 'idle']);
  });
});
