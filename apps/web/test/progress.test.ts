import { describe, expect, it } from 'vitest';
import { MISSED_KEEP, mergeProgress, nextMissed, progressFile, readProgressFile, record, type Progress } from '../src/learn/progress';

describe('practice record', () => {
  it('counts tried and right per level and unit', () => {
    let p: Progress = {};
    p = record(p, 'basic', 'derivative', 'power', 'tried');
    p = record(p, 'basic', 'derivative', 'power', 'right');
    p = record(p, 'basic', 'derivative', 'chain', 'tried');
    p = record(p, 'exam', 'derivative', 'chain', 'tried');
    expect(p['basic:derivative']).toEqual({ tried: 2, right: 1, missed: [] });
    expect(p['exam:derivative']).toEqual({ tried: 1, right: 0, missed: [] });
  });

  it('counts solved-with-hints and fixed-after-diagnosis apart from right', () => {
    let p = record({}, 'basic', 'derivative', 'derivative-chain', 'hinted');
    expect(p['basic:derivative']).toEqual({ tried: 0, right: 0, hinted: 1, missed: [] });
    p = record(p, 'basic', 'derivative', 'derivative-chain', 'diagnosed-fixed');
    expect(p['basic:derivative']!.diagnosedFixed).toBe(1);
    const back = readProgressFile(progressFile(p))!;
    expect(back['basic:derivative']).toEqual({ tried: 0, right: 0, hinted: 1, diagnosedFixed: 1, missed: [] });
    const merged = mergeProgress({}, back);
    expect(merged['basic:derivative']!.hinted).toBe(1);
  });

  it('reads a file from before hints, and refuses a bad hinted count', () => {
    const old = JSON.stringify({ kind: 'curvelet-progress', version: 1, units: { 'basic:derivative': { tried: 2, right: 1, missed: [] } } });
    expect(readProgressFile(old)!['basic:derivative']).toEqual({ tried: 2, right: 1, missed: [] });
    const bad = JSON.stringify({ kind: 'curvelet-progress', version: 1, units: { 'basic:derivative': { tried: 2, right: 1, hinted: -1, missed: [] } } });
    expect(readProgressFile(bad)).toEqual({});
  });

  it('keeps each missed kind once, the latest last, and drops it once fixed', () => {
    let p: Progress = {};
    for (const t of ['a', 'b', 'a']) p = record(p, 'basic', 'integral', t, 'missed');
    expect(p['basic:integral']!.missed).toEqual(['b', 'a']);
    expect(nextMissed(p, 'basic', 'integral', () => true)).toBe('a');
    p = record(p, 'basic', 'integral', 'a', 'fixed');
    expect(p['basic:integral']!.missed).toEqual(['b']);
  });

  it('a set problem retried as another kind leaves missed when fixed under its own name', () => {
    let p = record({}, 'basic', 'algebra', 'bank-a01', 'missed');
    p = record(p, 'basic', 'algebra', 'bank-a01', 'fixed');
    expect(p['basic:algebra']!.missed).toEqual([]);
  });

  it('skips missed kinds that no longer exist, and keeps only the latest few', () => {
    let p: Progress = {};
    for (let k = 0; k < MISSED_KEEP + 5; k++) p = record(p, 'basic', 'equation', `t${k}`, 'missed');
    expect(p['basic:equation']!.missed).toHaveLength(MISSED_KEEP);
    expect(nextMissed(p, 'basic', 'equation', (t) => t !== `t${MISSED_KEEP + 4}`)).toBe(`t${MISSED_KEEP + 3}`);
    expect(nextMissed(p, 'advanced', 'equation', () => true)).toBeNull();
  });
});

describe('record file', () => {
  const here: Progress = { 'basic:derivative': { tried: 5, right: 3, missed: ['a'] } };

  it('reads back what it wrote', () => {
    expect(readProgressFile(progressFile(here))).toEqual(here);
  });

  it('refuses other files and leaves out units that do not read', () => {
    expect(readProgressFile('{"kind":"curvelet-project"}')).toBeNull();
    expect(readProgressFile('not json')).toBeNull();
    const text = JSON.stringify({ kind: 'curvelet-progress', units: { 'basic:derivative': { tried: 1, right: 2, missed: [] }, 'nope': here['basic:derivative'], 'exam:integral': { tried: 2, right: 1, missed: ['b'] } } });
    expect(readProgressFile(text)).toEqual({ 'exam:integral': { tried: 2, right: 1, missed: ['b'] } });
  });

  it('merges: the side that tried more wins a unit, missed kinds from both stay', () => {
    const from: Progress = {
      'basic:derivative': { tried: 8, right: 6, missed: ['b'] },
      'basic:integral': { tried: 1, right: 1, missed: [] },
    };
    const merged = mergeProgress(here, from);
    expect(merged['basic:derivative']).toEqual({ tried: 8, right: 6, missed: ['a', 'b'] });
    expect(merged['basic:integral']).toEqual({ tried: 1, right: 1, missed: [] });
    // the same file twice changes nothing more
    expect(mergeProgress(merged, from)).toEqual(merged);
    // an older copy doesn't undo newer work
    expect(mergeProgress(merged, here)['basic:derivative']!.tried).toBe(8);
  });
});
