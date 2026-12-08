import { parseExpression } from '@math/engine';
import { describe, expect, it } from 'vitest';
import { hintCount, makeProblem, TEMPLATES } from '../src';

describe('hint count', () => {
  it('is the lines of working the screen lists', () => {
    expect(hintCount(makeProblem('derivative-chain', 3), 'ko')).toBeGreaterThan(1);
    expect(hintCount(makeProblem('equation-quadratic', 3), 'ko')).toBeGreaterThan(1);
    expect(hintCount(makeProblem('integral-polynomial', 3), 'ko')).toBeGreaterThan(1);
  });

  it('is 0 for an integral our own steps do not cover, so the button hides', () => {
    const p = { ...makeProblem('integral-polynomial', 3), target: [parseExpression('exp(x^2)')] };
    expect(hintCount(p, 'ko')).toBe(0);
  });

  it('is the length of the written solution for a unit problem', () => {
    const exam = makeProblem(Object.keys(TEMPLATE_WITH_SOLUTION())[0]!, 5);
    expect(hintCount(exam, 'ko')).toBe(exam.solution!.ko.length);
    expect(hintCount(exam, 'en')).toBe(exam.solution!.en.length);
  });
});

function TEMPLATE_WITH_SOLUTION() {
  const found: Record<string, true> = {};
  for (const n of Object.keys(TEMPLATES)) if (makeProblem(n, 5).solution) { found[n] = true; break; }
  return found;
}
