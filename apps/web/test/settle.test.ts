import { describe, expect, it } from 'vitest';
import { freshTold, settleEvents } from '../src/learn/settle';

const base = { correct: true, revealed: false, hints: 0, solved: false };

describe('settleEvents', () => {
  it('a plain solve is right and counts for the score', () => {
    expect(settleEvents({ ...base, told: freshTold() })).toEqual({ events: ['tried', 'right'], scoreRight: true });
  });
  it('one hint line makes it hinted and not counted', () => {
    expect(settleEvents({ ...base, hints: 1, told: freshTold() })).toEqual({ events: ['tried', 'hinted'], scoreRight: false });
  });
  it('the full working opened first makes it hinted and not counted', () => {
    expect(settleEvents({ ...base, told: { ...freshTold(), aided: true } })).toEqual({ events: ['tried', 'hinted'], scoreRight: false });
  });
  it('a revealed answer records nothing right', () => {
    expect(settleEvents({ ...base, revealed: true, told: { ...freshTold(), tried: true, missed: true } })).toEqual({ events: [], scoreRight: false });
  });
  it('a wrong answer is missed once', () => {
    expect(settleEvents({ ...base, correct: false, told: freshTold() }).events).toEqual(['tried', 'missed']);
    expect(settleEvents({ ...base, correct: false, told: { ...freshTold(), tried: true, missed: true } }).events).toEqual([]);
  });
  it('a retried problem is fixed only when solved alone on the first check', () => {
    const retry = freshTold('power');
    expect(settleEvents({ ...base, told: retry }).events).toEqual(['tried', 'right', 'fixed']);
    expect(settleEvents({ ...base, hints: 1, told: retry }).events).toEqual(['tried', 'hinted']);
    expect(settleEvents({ ...base, told: { ...retry, aided: true } }).events).toEqual(['tried', 'hinted']);
    expect(settleEvents({ ...base, revealed: true, told: retry }).events).toEqual(['tried']);
    expect(settleEvents({ ...base, told: { ...retry, checked: true } }).events).toEqual(['tried', 'right']);
  });
  it('diagnosed-fixed is gated on the answer not being revealed only', () => {
    const t = { ...freshTold(), tried: true, missed: true, checked: true, diagnosed: true };
    expect(settleEvents({ ...base, hints: 2, told: t }).events).toEqual(['hinted', 'diagnosed-fixed']);
    expect(settleEvents({ ...base, told: { ...t, aided: true } }).events).toEqual(['hinted', 'diagnosed-fixed']);
    expect(settleEvents({ ...base, revealed: true, told: t }).events).toEqual([]);
    expect(settleEvents({ ...base, told: { ...t, diagnosedTold: true } }).events).toEqual(['right']);
  });
  it('a later solve in the session does not add to the score twice', () => {
    expect(settleEvents({ ...base, solved: true, told: { ...freshTold(), tried: true, right: true } }).scoreRight).toBe(false);
  });
});
