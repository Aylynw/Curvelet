import { makeProblem } from '@math/steps';
import { describe, expect, it } from 'vitest';
import { LEARN } from '../src/learn/strings';
import { toSheetProblem } from '../src/teach/fromPractice';

describe('a practice problem on the worksheet', () => {
  it('puts its working in the answer key without the line marks', () => {
    const p = makeProblem('exam-extremum-gap', 3);
    expect(p.solution!.ko.join('\n')).toMatch(/\{\{d:/);
    for (const lang of ['ko', 'en'] as const) {
      const sheet = toSheetProblem(p, lang, LEARN[lang]);
      expect(sheet.answer).toMatch(/f'\(x\)/);
      expect(sheet.answer).not.toMatch(/\{\{[dsg]:/);
    }
  });
});
