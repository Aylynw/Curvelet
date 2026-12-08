import { describe, expect, it } from 'vitest';
import { checkAnswer, LEVEL_TEMPLATES, makeProblem, type Mistake } from '../src';

const DRILLS = (['basic', 'advanced'] as const).flatMap((level) => (['derivative', 'equation', 'integral'] as const).flatMap((t) => LEVEL_TEMPLATES[level][t]!));

/** at seed 3, a wrong answer for each drill template and the mistake it shows (worked out by hand) */
const SEED_3: Record<string, [string, Mistake]> = {
  // x^4 − 6x^2 − 8x: the exponents lowered, the coefficients not brought down
  'derivative-polynomial': ['x^3 - 6x - 8', 'power-rule'],
  // x^3 sin x
  'derivative-product': ['3x^2 cos(x)', 'product-rule'],
  // (2x − 6)^2
  'derivative-chain': ['2(2x - 6)', 'chain-inner'],
  // (2x − 6)/(−4x + 3)
  'derivative-quotient': ['(2(-4x + 3) - 4(2x - 6))/(-4x + 3)^2', 'quotient-sign'],
  // −9x − 13 = −x − 45: x = 4
  'equation-linear': ['x = -4', 'root-sign'],
  // x = −7, 3
  'equation-quadratic': ['x = 3', 'missing-root'],
  // ∫12x^3: divided by 3, not 4
  'integral-polynomial': ['4x^4 + C', 'power-rule'],
  // ∫cos 2x
  'integral-basic': ['-sin(2x)/2 + C', 'integral-sign'],
  // 3 e^(2x) sin x
  'derivative-exp-trig': ['3(2e^(2x) cos(x))', 'product-rule'],
  // x cos^4 x: d/dx cos x taken as sin x
  'derivative-power-of-trig': ['cos(x)^4 + 4x cos(x)^3 sin(x)', 'trig-sign'],
  // ln(4x^2 + 1)/(x^2 + 1)
  'derivative-log-quotient': ['((8x/(4x^2 + 1))(x^2 + 1) + 2x ln(4x^2 + 1))/(x^2 + 1)^2', 'quotient-sign'],
  // x = −5, 0, 2
  'equation-cubic': ['x = 0, x = 2', 'missing-root'],
  // x = −3, −7/4
  'equation-fraction-roots': ['x = 3, x = 7/4', 'root-sign'],
  // ∫10x e^(x^2) = 5e^(x^2): not divided by 2
  'integral-substitution': ['10e^(x^2) + C', 'substitution-factor'],
  // ∫x e^(2x) = (x/2 − 1/4)e^(2x): divided by 2 once fewer
  'integral-parts': ['(x - 1/2) e^(2x) + C', 'substitution-factor'],
};

function someMistakeFires(name: string, seed: number): boolean {
  const [wrong, mistake] = SEED_3[name] ?? ['', 'chain-inner'];
  const v = checkAnswer(makeProblem(name, seed), wrong);
  return !v.correct && v.mistake === mistake;
}

describe('the mistake behind a wrong answer', () => {
  it('a chain rule without the inner derivative', () => {
    const chain = makeProblem('derivative-chain', 3); // (2x − 6)^2
    expect(checkAnswer(chain, '2(2x - 6)')).toEqual({ correct: false, reason: 'wrong', mistake: 'chain-inner' });
    expect(checkAnswer(chain, chain.answer)).toEqual({ correct: true });
    expect(checkAnswer(chain, '4(2x - 6)')).toEqual({ correct: true });
    expect(checkAnswer(chain, '0')).toEqual({ correct: false, reason: 'wrong' });
  });

  it('a root left out', () => {
    const quad = makeProblem('equation-quadratic', 3);
    expect(checkAnswer(quad, `x = ${quad.solutions![0]}`)).toMatchObject({ reason: 'count', mistake: 'missing-root' });
    // a different number, too few: no diagnosis
    expect(checkAnswer(quad, 'x = 5')).toEqual({ correct: false, reason: 'count' });
    expect(checkAnswer(quad, 'x = 5, x = 6')).toEqual({ correct: false, reason: 'wrong' });
  });

  it('every drill template has a wrong answer that is diagnosed (seed 3)', () => {
    expect(DRILLS).toHaveLength(16);
    for (const name of DRILLS) expect(someMistakeFires(name, 3), name).toBe(true);
  });

  it('the specific mistake wins over the power rule', () => {
    // x^3 sin x with f′g′ also has a power step; the product rule is named
    expect(checkAnswer(makeProblem('derivative-product', 3), '3x^2 cos(x)')).toMatchObject({ mistake: 'product-rule' });
    // the other power-rule slip: the exponent not lowered
    expect(checkAnswer(makeProblem('derivative-polynomial', 3), '4x^4 - 12x^2 - 8x')).toMatchObject({ mistake: 'power-rule' });
    // differentiated instead of integrated: 36x^2
    expect(checkAnswer(makeProblem('integral-polynomial', 3), '36x^2')).toMatchObject({ mistake: 'power-rule' });
  });

  it('the inner coefficient not divided by, and the sign of ∫sin', () => {
    // ∫cos 2x = sin(2x)/2
    expect(checkAnswer(makeProblem('integral-basic', 3), 'sin(2x) + C')).toMatchObject({ mistake: 'substitution-factor' });
    const sin = Array.from({ length: 40 }, (_, k) => makeProblem('integral-basic', k + 1)).find((p) => p.question.includes('sin'))!;
    const flipped = sin.answer.startsWith('-') ? sin.answer.slice(1) : `-(${sin.answer.replace(/\+ C$/, '')})`;
    expect(checkAnswer(sin, flipped)).toMatchObject({ mistake: 'integral-sign' });
  });

  it('a correct answer never carries a diagnosis (50 seeds)', () => {
    for (const name of DRILLS) {
      for (let seed = 1; seed <= 50; seed++) {
        const p = makeProblem(name, seed);
        expect(checkAnswer(p, p.answer), `${name} ${seed}`).toEqual({ correct: true });
      }
    }
  });
});
