import { DEFAULT_SETTINGS } from '@math/engine';
import { LEVEL_TEMPLATES, makeProblem, TEMPLATES } from '@math/steps';
import { describe, expect, it } from 'vitest';
import { problemGraph } from '../src/learn/problemGraph';

const settings = { ...DEFAULT_SETTINGS };

describe('the graph of a practice problem', () => {
  it('draws a drill function, and an equation as left minus right', () => {
    for (const t of ['derivative-polynomial', 'integral-polynomial', 'equation-quadratic']) {
      const p = makeProblem(t, 7);
      const g = problemGraph(p, settings);
      expect(g, t).not.toBeNull();
      if (p.topic === 'equation') for (const x of p.solutions ?? []) expect(Math.abs(g!.fn(x))).toBeLessThan(1e-9);
    }
  });

  it('finds f(x) written in a local-extremum problem', () => {
    const found = Object.keys(TEMPLATES)
      .flatMap((n) => Array.from({ length: 20 }, (_, seed) => makeProblem(n, seed)))
      .filter((p) => /^함수 \$\$f\(x\) = [^$]+\$\$의 극댓값은\?$/.test(p.prompt?.ko ?? ''));
    expect(found.length).toBeGreaterThan(0);
    for (const p of found) {
      const g = problemGraph(p, settings);
      expect(g, p.prompt!.ko).not.toBeNull();
      // the answer is the local maximum: f takes that value somewhere on screen
      const ys = Array.from({ length: 2001 }, (_, k) => g!.fn(-10 + k / 100));
      expect(ys.some((y) => Math.abs(y - p.value!) < 0.05), p.prompt!.ko).toBe(true);
      // and the view shows it
      expect(g!.view.ymax, p.prompt!.ko).toBeGreaterThan(p.value!);
      expect(g!.view.ymin, p.prompt!.ko).toBeLessThan(p.value!);
    }
  });

  it('gives nothing when the written function has an unknown constant', () => {
    const p = { ...makeProblem('derivative-polynomial', 1), topic: 'calculus' as const, target: [], prompt: { en: '', ko: '상수 $$k$$에 대하여 $$f(x) = x^{2} + kx$$' } };
    expect(problemGraph(p, settings)).toBeNull();
  });

  it('counts the unit problems that can be graphed (seed 3)', () => {
    let units = 0;
    let drawn = 0;
    for (const list of Object.values(LEVEL_TEMPLATES))
      for (const [topic, names] of Object.entries(list))
        if (!['derivative', 'integral', 'equation'].includes(topic))
          for (const n of names!) {
            units++;
            if (problemGraph(makeProblem(n, 3), settings)) drawn++;
          }
    // raise this when a kind of problem gets its graph (docs/plan-functional-edge.md, 문제 1)
    expect([drawn, units]).toEqual([21, 139]);
  });
});
