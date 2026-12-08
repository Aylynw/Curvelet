import { DEFAULT_SETTINGS, Workspace } from '@math/engine';
import { LEVEL_TEMPLATES, lineLinks, makeProblem, TEMPLATES } from '@math/steps';
import { describe, expect, it } from 'vitest';
import { linesGraph, problemGraph, slideTo } from '../src/learn/problemGraph';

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
    expect([drawn, units]).toEqual([42, 139]); // 21 before the k problems, 23 before the sequences, 39 before the binomial distributions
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

/** the problems about a sequence, drawn as dots (n, a(n)), or the partial sums S(n) for a series */
const SEQUENCE_TYPES = [
  'basic-alg-arithmetic',
  'adv-alg-geometric',
  'adv-alg-sigma',
  'exam-arithmetic',
  'exam-geometric',
  'exam-sigma',
  'exam-arith-sum',
  'exam-geo-sum',
  'exam-alg-arith-abs',
  'exam-recurrence',
  'exam-a4-recurrence-threshold',
  'basic-c2-seq-limit',
  'exam-seq-limit',
  'adv-c2-telescoping',
  'exam-geo-series',
];

/** the dots a calculator line draws */
function dotsOf(line: string) {
  const w = new Workspace(settings);
  w.set('1', line);
  const g = w.graphables().find((q) => q.kind === 'scatter');
  return g?.kind === 'scatter' ? g.pts : [];
}

describe('the graph of a sequence problem', () => {
  for (const name of SEQUENCE_TYPES)
    it(`${name} shows its terms as dots`, () => {
      for (let seed = 0; seed < 30; seed++) {
        const p = makeProblem(name, seed);
        const at = `${name} seed ${seed}`;
        // the one form that is about a power series in x, not a sequence
        if (p.prompt!.ko.includes('수렴하도록 하는 정수')) continue;
        const seq = p.plot?.sequence;
        expect(seq, at).toMatch(/^[aS]\(n\)=/);
        expect(p.plot!.lines, at).toContain(seq);
        const dots = dotsOf(seq!);
        expect(dots.length, at).toBeGreaterThanOrEqual(3);
        // from n = 1, or from where the term is defined (√(n² − 10n) − n starts at n = 10)
        expect(dots[0]!.x, at).toBeGreaterThanOrEqual(1);
        const y = (n: number) => dots.find((d) => d.x === n)?.y;
        // a term the problem asks for is the dot over it
        const term = /\$\$a_\{(\d+)\}\$\$의 값은\?$/.exec(p.prompt!.ko);
        if (term) expect(y(Number(term[1])), at).toBeCloseTo(p.value!, 9);
        // a sum of the first N terms is the sum of the first N dots
        const sum = /\\sum_\{k=1\}\^\{(\d+)\} (?:a_\{?k\}?|\\left)/.exec(p.prompt!.ko);
        if (sum && seq!.startsWith('a')) expect(dots.filter((d) => d.x <= Number(sum[1])).reduce((t, d) => t + d.y, 0), at).toBeCloseTo(p.value!, 9);
        // a finite sum drawn as partial sums ends at the answer; a series' partial sums close in on it
        if (seq!.startsWith('S')) {
          const last = dots[dots.length - 1]!.y;
          if (/\\infty/.test(p.prompt!.ko) && !p.prompt!.ko.includes('등비급수의 합이')) expect(Math.abs(last - p.value!), at).toBeLessThan(Math.abs(dots[0]!.y - p.value!) + 1e-12);
          else if (!p.prompt!.ko.includes('등비급수의 합이')) expect(last, at).toBeCloseTo(p.value!, 9);
        }
        const g = problemGraph(p, settings);
        expect(g?.kind, at).toBe('sequence');
      }
    });
});

/** the binomial problems: the distribution as bars */
const DISTRIBUTION_TYPES = ['basic-st-coins', 'adv-st-binomial', 'exam-binomial-dist'];

describe('the graph of a probability problem', () => {
  for (const name of DISTRIBUTION_TYPES)
    it(`${name} shows the distribution, with the event shaded`, () => {
      for (let seed = 0; seed < 30; seed++) {
        const p = makeProblem(name, seed);
        const at = `${name} seed ${seed}`;
        // the dice form of basic-st-coins is not binomial
        if (p.prompt!.ko.includes('주사위')) {
          expect(p.plot, at).toBeUndefined();
          continue;
        }
        const d = p.plot?.distribution;
        expect(d?.kind, at).toBe('binom');
        if (d?.kind !== 'binom') continue;
        const g = problemGraph(p, settings);
        expect(g?.kind, at).toBe('distribution');
        if (g?.kind !== 'distribution') continue;
        const bars = g.bars!;
        expect(bars.map((b) => b.x), at).toEqual(Array.from({ length: d.n + 1 }, (_, k) => k));
        // the calculator line gives the shaded area, from binompdf
        const w = new Workspace(settings);
        w.set('1', p.plot!.lines[0]!);
        const r = w.result('1');
        if (d.shade) {
          expect(r?.status === 'value' && r.value.kind === 'num' ? r.value.z.re : NaN, at).toBeCloseTo(g.shaded!, 12);
          // the answer is p + q for the shaded probability q/p in lowest terms
          const P = g.shaded!;
          const den = p.value! / (1 + P);
          expect(Math.abs(den - Math.round(den)), at).toBeLessThan(1e-9);
          expect((p.value! - Math.round(den)) / Math.round(den), at).toBeCloseTo(P, 12);
        } else {
          // nothing to shade: the answer is a mean or a variance, read off the bars
          expect(g.shaded, at).toBeUndefined();
          const E = bars.reduce((t, b) => t + b.x * b.p, 0);
          const E2 = bars.reduce((t, b) => t + b.x * b.x * b.p, 0);
          const V = E2 - E * E;
          const ko = p.prompt!.ko;
          const scaled = /V}\((\d)X/.exec(ko);
          const want = ko.includes('E}(X) + \\mathrm{V}(X)') ? E + V : ko.includes('E}(X^{2})') ? E2 : scaled ? Number(scaled[1]) ** 2 * V : d.n;
          // the bars are binompdf's values, rounded to 12 digits
          expect(want, at).toBeCloseTo(p.value!, 6);
        }
      }
    });

  it('shades a normal distribution between two values', () => {
    const p = { ...makeProblem('basic-st-coins', 1), plot: { lines: ['normalcdf(-1, 1, 0, 1)'], distribution: { kind: 'normal' as const, mean: 0, sd: 1, shade: [-1, 1] as [number, number] } } };
    const g = problemGraph(p, settings);
    expect(g?.kind).toBe('distribution');
    if (g?.kind !== 'distribution') return;
    expect(g.shaded).toBeCloseTo(0.682689492137, 9);
    expect(g.density!(0)).toBeCloseTo(0.398942280401, 9);
    expect(g.view.xmin).toBeLessThan(-3);
    expect(g.view.xmax).toBeGreaterThan(3);
  });
});

describe('the graph a solution line opens', () => {
  it('draws its first line with the others quieter', () => {
    const p = makeProblem('exam-extremum-gap', 3);
    const link = p.solution!.ko.flatMap((l) => lineLinks(l).links).find((l) => l.kind === 'graph');
    const g = linesGraph(link!.kind === 'graph' ? link!.lines : [], settings);
    expect(g).not.toBeNull();
    expect(g!.others).toHaveLength(1);
    expect(g!.view.xmin).toBeLessThan(g!.view.xmax);
  });

  it('is null when nothing draws', () => {
    expect(linesGraph(['a=3'], settings)).toBeNull();
  });
});
