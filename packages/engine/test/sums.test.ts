import { describe, expect, it } from 'vitest';
import { Workspace, compileReal, parseExpression, type CompileContext, type Graphable } from '../src';

const ctx = (vars: string[], values: Record<string, number> = {}): CompileContext => ({ vars, angle: 'rad', value: (n) => values[n], func: () => undefined });
const fn = (src: string, values: Record<string, number> = {}) => {
  const f = compileReal(parseExpression(src), ctx(['x'], values));
  return (x: number) => f([x]);
};
type Curve = Extract<Graphable, { kind: 'curve' }>;
const curve = (...lines: string[]): Curve => {
  const w = new Workspace();
  lines.forEach((src, k) => w.set(String(k + 1), src));
  const g = w.graphables().find((c) => c.id === String(lines.length));
  expect(w.graphIssue(String(lines.length))).toBeUndefined();
  return g as Curve;
};
const value = (src: string) => {
  const w = new Workspace();
  w.set('1', src);
  return w.result('1');
};

describe('graphing finite sums and products', () => {
  it('binds the index', () => {
    expect(fn('sum(seq(x^k, k, 0, 3))')(2)).toBe(15);
    expect(fn('sum(seq(x^k, k, 0, 4, 2))')(2)).toBe(21);
    expect(fn('prod(seq(x + k, k, 1, 3))')(1)).toBe(24);
  });
  it('the index wins over a slider or the graph variable of the same name', () => {
    expect(fn('sum(seq(k x, k, 1, 3))', { k: 100 })(2)).toBe(12);
    expect(fn('x + sum(seq(x, x, 1, 3))')(10)).toBe(16);
  });
  it('takes bounds from sliders and from x, and nests', () => {
    expect(fn('sum(seq(k, k, 1, n))', { n: 4 })(0)).toBe(10);
    expect(fn('sum(seq(k, k, 1, floor(x)))')(3.5)).toBe(6);
    expect(fn('sum(seq(sum(seq(j x, j, 1, k)), k, 1, 3))')(1)).toBe(10);
  });
  it('a function called with the index keeps its own index apart', () => {
    // f(1) + f(2) with f(x) = x + 2x + 3x
    expect(curve('f(x) = sum(seq(k x, k, 1, 3))', 'y = x + sum(seq(f(k), k, 1, 2))').fn(0)).toBe(18);
  });
});

describe('graphing infinite sums and products', () => {
  it('the partial fractions of cot x', () => {
    const f = curve('y = sum(seq(1/(x + k pi), k, -inf, inf))').fn;
    for (const x of [0.01, 0.5, 1, 2, -4, 7.605, 10, 31, 100.3]) expect(Math.abs(f(x) * Math.tan(x) - 1)).toBeLessThan(1e-6);
  });
  it('has no gaps far from the origin, and is close enough to count as the same curve', () => {
    const f = fn('sum(seq(1/(x + k pi), k, -inf, inf))');
    for (let x = -620.01; x < 620; x += 0.713) {
      const c = 1 / Math.tan(x);
      expect(Math.abs(f(x) - c)).toBeLessThan((Math.abs(x) < 60 ? 1e-9 : 1e-4) * Math.max(1, Math.abs(c)));
    }
  });
  it.each([
    ['1/k^2, k, 1, inf', 0, Math.PI ** 2 / 6],
    ['1/k^2, k, -inf, -1', 0, Math.PI ** 2 / 6],
    ['1/k^1.5, k, 1, inf', 0, 2.612375348685488],
    ['x^k/k!, k, 0, inf', 10, Math.exp(10)],
    ['x^k/k!, k, 0, inf', -5, Math.exp(-5)],
    ['x^k, k, 0, inf', 0.9, 10],
    ['(-1)^k/(2k + 1), k, 0, inf', 0, Math.PI / 4],
    ['sin(k x)/k, k, 1, inf', 1, (Math.PI - 1) / 2],
    ['sin(k x)/k, k, 1, inf', 0, 0],
    ['e^(-(x - k)^2), k, -inf, inf', 40, 1.772637204826652],
  ])('sum(seq(%s)) at %d', (body, x, expected) => {
    expect(Math.abs(fn(`sum(seq(${body}))`)(x) - expected)).toBeLessThan(1e-7 * Math.max(1, Math.abs(expected)));
  });
  it('the product for sin x', () => {
    const f = fn('x prod(seq(1 - x^2/(k^2 pi^2), k, 1, inf))');
    for (const x of [0.5, 2, 4, -5]) expect(f(x)).toBeCloseTo(Math.sin(x), 6);
  });
  it.each([
    ['1/k, k, 1, inf', 0],
    ['1/sqrt(k), k, 1, inf', 0],
    ['1/(k ln(k)), k, 2, inf', 0],
    ['k, k, 1, inf', 0],
    ['(-1)^k, k, 0, inf', 0],
    ['cos(k x), k, 1, inf', 1],
    ['x^k, k, 0, inf', 1],
    ['x^k, k, 0, inf', -1],
    ['x^k, k, 0, inf', 1.5],
  ])('no point where sum(seq(%s)) diverges, at %d', (body, x) => {
    expect(fn(`sum(seq(${body}))`)(x)).toBeNaN();
  });
});

describe('the value of an infinite sum', () => {
  it('is worked out like on the graph', () => {
    expect(value('sum(seq((1/2)^n, n, 1, inf))')).toMatchObject({ status: 'value', text: '1' });
    const r = value('sum(seq(1/n^2, n, 1, inf))');
    expect(r?.status === 'value' && r.value.kind === 'num' ? r.value.z.re : NaN).toBeCloseTo(Math.PI ** 2 / 6, 9);
  });
  it('says when it diverges', () => {
    expect(value('sum(seq(1/n, n, 1, inf))')).toMatchObject({ status: 'error', message: expect.stringContaining('converge') });
  });
});

it('a divergent sum and the cotangent sum stay quick to draw', () => {
  for (const src of ['sum(seq(1/(x + k), k, 1, inf))', 'sum(seq(1/(x + k pi), k, -inf, inf))']) {
    const f = fn(src);
    const start = performance.now();
    for (let k = 0; k < 2000; k++) f(-10 + k / 100 + 0.003);
    const ms = performance.now() - start;
    expect(ms).toBeLessThan(2000);
  }
});
