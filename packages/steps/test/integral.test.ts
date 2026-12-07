import { compileReal, parseExpression } from '@math/engine';
import { describe, expect, it } from 'vitest';
import { integralSteps } from '../src/integral';
import { NoSteps } from '../src/derivative';
import { LEVEL_TEMPLATES, makeProblem } from '../src/practice';

const ctx = { vars: ['x'], value: () => undefined, func: () => undefined, angle: 'rad' as const };
const fnOf = (text: string) => {
  const f = compileReal(parseExpression(text), ctx);
  return (x: number) => f([x]);
};

/** F' = f at a few points, by a central difference */
function antiderivativeOf(F: string, f: string) {
  const [Fn, fn] = [fnOf(F), fnOf(f)];
  for (const x of [0.37, 0.81, 1.23, -0.53, -1.41, 1.77]) {
    const h = 1e-5;
    const d = (Fn(x + h) - Fn(x - h)) / (2 * h);
    const want = fn(x);
    expect(Number.isFinite(want), `${f} at ${x}`).toBe(true);
    expect(Math.abs(d - want), `${F} at ${x}`).toBeLessThan(1e-4 * Math.max(1, Math.abs(want)));
  }
}

const rules = (s: { rule: string; parts?: unknown[] }): string[] => [s.rule, ...((s.parts ?? []) as { rule: string }[]).flatMap(rules)];

describe('integral steps without SymPy', () => {
  it('the check catches a wrong antiderivative', () => {
    expect(() => antiderivativeOf('x^2', 'x')).toThrow();
  });

  it('does every practice integral, and each result differentiates back', () => {
    const names = [...(LEVEL_TEMPLATES.basic.integral ?? []), ...(LEVEL_TEMPLATES.advanced.integral ?? [])];
    expect(names.length).toBeGreaterThan(0);
    for (const name of names)
      for (let seed = 0; seed < 150; seed++) {
        const p = makeProblem(name, seed);
        const step = integralSteps(p.target[0]!, 'x');
        antiderivativeOf(step.result!, step.integrand);
      }
  });

  it('uses the method a student would', () => {
    expect(rules(integralSteps(parseExpression('3x^2 + 2x - 5'), 'x'))).toEqual(['AddRule', 'ConstantTimesRule', 'PowerRule', 'ConstantTimesRule', 'PowerRule', 'ConstantRule']);
    expect(rules(integralSteps(parseExpression('6x*(x^2+2)^4'), 'x'))).toContain('URule');
    expect(rules(integralSteps(parseExpression('x e^(2x)'), 'x'))[0]).toBe('PartsRule');
    expect(rules(integralSteps(parseExpression('4cos(3x)'), 'x'))).toEqual(['ConstantTimesRule', 'URule', 'ConstantTimesRule', 'CosRule']);
  });

  it('every step differentiates back too', () => {
    const check = (s: { integrand: string; result?: string; parts?: unknown[]; u_var?: string }) => {
      if (!s.u_var && s.result) antiderivativeOf(s.result, s.integrand);
      for (const q of (s.parts ?? []) as (typeof s)[]) if (!s.u_var) check(q);
    };
    for (const t of ['3x^2 + 2x - 5', '6x*(x^2+2)^4', 'x e^(2x)', 'x sin(-3x)', '5e^(-2x)', '2x e^(x^2)']) check(integralSteps(parseExpression(t), 'x'));
  });

  it('leaves the rest to SymPy', () => {
    for (const t of ['e^(x^2)', 'ln(x)', '1/(x^2+1)', 'sqrt(1-x^2)', 'tan(x)']) expect(() => integralSteps(parseExpression(t), 'x'), t).toThrow(NoSteps);
  });
});
