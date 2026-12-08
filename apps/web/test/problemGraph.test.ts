import { DEFAULT_SETTINGS } from '@math/engine';
import { LEVEL_TEMPLATES, makeProblem, TEMPLATES } from '@math/steps';
import { describe, expect, it } from 'vitest';
import { problemGraph, slideTo } from '../src/learn/problemGraph';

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
    expect([drawn, units]).toEqual([23, 139]); // 21 before the k problems (exam-real-roots, exam-increasing)
  });
});

/** the problems whose answer comes from choosing a constant, and the constant's name */
const K_TYPES: Record<string, string> = { 'exam-real-roots': 'k', 'exam-increasing': 'a' };

describe('the graph of a k problem', () => {
  for (const [name, k] of Object.entries(K_TYPES))
    it(`${name} opens with ${k} on a slider that meets the condition`, () => {
      for (let seed = 0; seed < 30; seed++) {
        const p = makeProblem(name, seed);
        const at = `${name} seed ${seed}`;
        const plot = p.plot!;
        expect(plot, at).toBeDefined();
        expect(plot.slider?.name, at).toBe(k);
        expect(plot.watch, at).toBeDefined();
        expect(plot.lines, at).toContain(`${k}=${plot.slider!.value}`);
        const g = problemGraph(p, settings);
        expect(g, at).not.toBeNull();
        const s = plot.slider!;
        expect(s.min, at).toBeLessThan(s.value);
        expect(s.max, at).toBeGreaterThan(s.value);
        // every slider stop: how many meeting points or turns
        const stops = Array.from({ length: Math.round((s.max - s.min) / s.step) + 1 }, (_, j) => s.min + j * s.step);
        const count = new Map(stops.map((v) => [v, slideTo(g!, v, settings)!.count]));
        // the condition the problem asks for, and the answer from the stops that meet it
        const want = name === 'exam-increasing' ? 0 : p.prompt!.ko.includes('세 실근') ? 3 : 2;
        expect(count.get(s.value), at).toBe(want);
        const meet = stops.filter((v) => count.get(v) === want);
        const fromStops = name === 'exam-real-roots' && want === 2 ? meet.reduce((a, b) => a + b, 0) : meet.length;
        expect(fromStops, at).toBe(p.value! + 0); // + 0: a sum of 0 is written -0 by some templates
        // and the count changes somewhere on the slider
        expect(new Set(count.values()).size, at).toBeGreaterThan(1);
      }
    });

  it('marks the meeting points it counts', () => {
    const p = makeProblem('exam-real-roots', 3);
    const g = problemGraph(p, settings)!;
    const at = slideTo(g, p.plot!.slider!.value, settings)!;
    expect(at.points).toHaveLength(at.count);
    expect(at.fns.length).toBe(2);
  });
});
