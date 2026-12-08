import { printNode, Workspace, type EvalSettings, type Graphable } from '@math/engine';
import { pointsOfInterest } from '@math/render';
import { explainGraph, type Problem, type ProblemPlot } from '@math/steps';
import type { Range } from '../graph/fit';
import { latexToText } from '../math/latex';

/**
 * The function a practice problem is about, to look at after a wrong answer:
 * the calculator lines to draw and y = f(x) to explain. Taken from the
 * problem's figure, the function a drill asks about (for an equation, left
 * minus right, whose zeros are the solutions), or an `f(x) = …` written in
 * the problem with no unknown constants. Null when there is none.
 */
export interface CurveGraph {
  kind: 'curve';
  lines: string[];
  fn: (x: number) => number;
  /** the part of the plane that shows the intercepts, the turns and the bends */
  view: Range;
  /** a k problem: the slider and what to count as it moves */
  plot?: ProblemPlot;
}

/** A sequence problem's terms as dots (n, a(n)), or a series' partial sums S(n). */
export interface SequenceGraph {
  kind: 'sequence';
  /** the calculator line, a(n) = … or S(n) = … */
  line: string;
  name: 'a' | 'S';
  dots: { x: number; y: number }[];
  view: Range;
}

/** A probability problem's distribution: bars for B(n, p), the density for N(m, σ²), and the event shaded. */
export interface DistributionGraph {
  kind: 'distribution';
  distribution: NonNullable<ProblemPlot['distribution']>;
  /** B(n, p): P(X = x) for x = 0 … n, from binompdf */
  bars?: { x: number; p: number }[];
  /** N(m, σ²): the density, from normalpdf */
  density?: (x: number) => number;
  /** the shaded event's probability: the shaded bars added up, or normalcdf over the shaded stretch */
  shaded?: number;
  view: Range;
}

export type ProblemGraph = CurveGraph | SequenceGraph | DistributionGraph;

/** a view that holds what the explanation talks about, with some room around it */
export function viewOf(fn: (x: number) => number): Range {
  const e = explainGraph(fn);
  const v = (n: { value: number } | null | undefined) => (n && Number.isFinite(n.value) ? [n.value] : []);
  const points = [...e.maxima, ...e.minima, ...e.inflections];
  const xs = [0, ...e.xIntercepts.flatMap(v), ...points.flatMap((p) => v(p.x)), ...e.vertical.flatMap(v)].filter((x) => Math.abs(x) <= 50);
  let [xmin, xmax] = [Math.min(-3, ...xs), Math.max(3, ...xs)];
  const padX = (xmax - xmin) * 0.25;
  [xmin, xmax] = [xmin - padX, xmax + padX];
  const sampled: number[] = [];
  for (let k = 0; k <= 200; k++) {
    const y = fn(xmin + ((xmax - xmin) * k) / 200);
    if (Number.isFinite(y)) sampled.push(y);
  }
  sampled.sort((a, b) => a - b);
  // the middle of what is drawn, so a pole's tall ends don't flatten the rest
  const middle = sampled.length ? [sampled[Math.floor(sampled.length * 0.1)]!, sampled[Math.floor(sampled.length * 0.9)]!] : [];
  const ys = [0, ...v(e.yIntercept), ...points.flatMap((p) => v(p.y)), ...middle];
  let [ymin, ymax] = [Math.min(...ys), Math.max(...ys)];
  const padY = Math.max((ymax - ymin) * 0.2, 1);
  [ymin, ymax] = [ymin - padY, ymax + padY];
  return { xmin, xmax, ymin, ymax };
}

function sourcesOf(p: Problem): string[] | null {
  if (p.figure?.lines.length) return p.figure.lines;
  if (p.plot?.slider) return p.plot.lines;
  if (p.topic === 'derivative' || p.topic === 'integral') return [`f(x)=${printNode(p.target[0]!)}`];
  if (p.topic === 'equation') return [`f(x)=(${printNode(p.target[0]!)})-(${printNode(p.target[1]!)})`];
  const written = /\$\$\s*f\(x\)\s*=\s*([^$]+?)\s*\$\$/.exec(p.prompt?.ko ?? '');
  return written ? [`f(x)=${latexToText(written[1]!)}`] : null;
}

export function problemGraph(p: Problem, settings: EvalSettings): ProblemGraph | null {
  if (!p.figure?.lines.length && p.plot?.sequence) return sequenceGraph(p.plot.sequence, settings);
  if (!p.figure?.lines.length && p.plot?.distribution) return distributionGraph(p.plot.distribution, settings);
  const lines = sourcesOf(p);
  if (!lines) return null;
  try {
    const w = new Workspace(settings);
    lines.forEach((src, k) => w.set(String(k), src));
    const curve = w.graphables().find((g) => g.kind === 'curve' && g.dir === 'y');
    if (!curve || curve.kind !== 'curve') return null;
    // a function that is undefined everywhere on screen (an unknown constant) is no use
    const seen = [-2, -1, -0.5, 0.5, 1, 2].some((x) => Number.isFinite(curve.fn(x)));
    if (!seen) return null;
    // a problem's own figure keeps the view it was drawn in
    if (p.figure?.lines.length) return { kind: 'curve', lines, fn: curve.fn, view: p.figure.range };
    const plot = p.plot?.slider ? p.plot : undefined;
    return plot ? { kind: 'curve', lines, fn: curve.fn, view: slidingView(plot, settings), plot } : { kind: 'curve', lines, fn: curve.fn, view: viewOf(curve.fn) };
  } catch {
    return null;
  }
}

/** Calculator lines on one graph: the first curve with its turns, the rest drawn quieter; null when none draws. */
export function linesGraph(lines: string[], settings: EvalSettings): { fn: (x: number) => number; others: ((x: number) => number)[]; view: Range } | null {
  try {
    const [first, ...rest] = curvesOf(lines, settings);
    return first ? { fn: first.fn, others: rest.map((c) => c.fn), view: viewOf(first.fn) } : null;
  } catch {
    return null;
  }
}

/** the y = f(x) curves of some calculator lines */
function curvesOf(lines: string[], settings: EvalSettings): Extract<Graphable, { kind: 'curve' }>[] {
  const w = new Workspace(settings);
  lines.forEach((src, k) => w.set(String(k), src));
  return w.graphables().filter((g): g is Extract<Graphable, { kind: 'curve' }> => g.kind === 'curve' && g.dir === 'y');
}

/** the plot's lines with its slider set to `value` */
function linesAt(plot: ProblemPlot, value: number): string[] {
  const name = plot.slider!.name;
  return plot.lines.map((l) => (l.replace(/\s/g, '').startsWith(`${name}=`) ? `${name}=${value}` : l));
}

/** one view for the whole slider: it holds what every curve does at both ends and at the start */
function slidingView(plot: ProblemPlot, settings: EvalSettings): Range {
  const { min, max, value } = plot.slider!;
  const views = [min, value, max].flatMap((v) => curvesOf(linesAt(plot, v), settings).map((c) => viewOf(c.fn)));
  return {
    xmin: Math.min(...views.map((v) => v.xmin)),
    xmax: Math.max(...views.map((v) => v.xmax)),
    ymin: Math.min(...views.map((v) => v.ymin)),
    ymax: Math.max(...views.map((v) => v.ymax)),
  };
}

/** What a k problem's graph shows with the slider at `value`. */
export interface SlidAt {
  /** the curves to draw, the problem's function first */
  fns: ((x: number) => number)[];
  /** the meeting points or turns being counted, in view */
  points: { x: number; y: number }[];
  count: number;
}

/**
 * The curves at a slider value, and how many meeting points (the first curve
 * with the others) or turns (of the first curve) are in view: found the way
 * the graph tool finds them, so a line touching a turn counts.
 */
export function slideTo(g: CurveGraph, value: number, settings: EvalSettings): SlidAt | null {
  if (!g.plot?.slider) return null;
  try {
    const curves = curvesOf(linesAt(g.plot, value), settings);
    if (!curves.length) return null;
    const { xmin, xmax, ymin, ymax } = g.view;
    // the graph tool's viewport over the same part of the plane, 320 px across
    const scale = 320 / (xmax - xmin);
    const viewport = { cx: (xmin + xmax) / 2, cy: (ymin + ymax) / 2, scale, width: 320, height: (ymax - ymin) * scale };
    const kinds = g.plot.watch === 'extrema' ? ['max', 'min'] : ['intersection'];
    const points = pointsOfInterest(curves, viewport, curves[0]!.id)
      .filter((p) => kinds.includes(p.kind))
      .map(({ x, y }) => ({ x, y }));
    return { fns: curves.map((c) => c.fn), points, count: points.length };
  } catch {
    return null;
  }
}

/** room around [lo, hi], and 0 always in it, so the axis shows */
function span(values: number[], pad: number): [number, number] {
  const lo = Math.min(0, ...values);
  const hi = Math.max(0, ...values);
  const room = Math.max((hi - lo) * pad, 1e-9);
  return [lo - room, hi + room];
}

function sequenceGraph(line: string, settings: EvalSettings): SequenceGraph | null {
  try {
    const w = new Workspace(settings);
    w.set('0', line);
    const g = w.graphables().find((q) => q.kind === 'scatter');
    if (!g || g.kind !== 'scatter' || !g.pts.length) return null;
    const dots = g.pts.map(({ x, y }) => ({ x, y }));
    const [ymin, ymax] = span(
      dots.map((d) => d.y),
      0.15,
    );
    const last = dots[dots.length - 1]!.x;
    return { kind: 'sequence', line, name: line.startsWith('S') ? 'S' : 'a', dots, view: { xmin: -0.05 * last - 0.5, xmax: last + 0.05 * last + 0.5, ymin, ymax } };
  } catch {
    return null;
  }
}

/** a calculator line's number, or NaN */
function valueOf(w: Workspace, id: string): number {
  const r = w.result(id);
  return r?.status === 'value' && r.value.kind === 'num' ? r.value.z.re : NaN;
}

function distributionGraph(d: NonNullable<ProblemPlot['distribution']>, settings: EvalSettings): DistributionGraph | null {
  try {
    const w = new Workspace(settings);
    if (d.kind === 'binom') {
      w.set('0', `seq(binompdf(${d.n}, ${d.p}, k), k, 0, ${d.n})`);
      const r = w.result('0');
      if (r?.status !== 'value' || r.value.kind !== 'list') return null;
      const bars = r.value.items.map((z, x) => ({ x, p: z.re }));
      const shaded = d.shade ? bars.filter((b) => b.x >= d.shade![0] && b.x <= d.shade![1]).reduce((t, b) => t + b.p, 0) : undefined;
      const top = Math.max(...bars.map((b) => b.p));
      return { kind: 'distribution', distribution: d, bars, ...(shaded === undefined ? {} : { shaded }), view: { xmin: -1, xmax: d.n + 1, ymin: -top * 0.12, ymax: top * 1.1 } };
    }
    w.set('0', `y=normalpdf(x, ${d.mean}, ${d.sd})`);
    const curve = w.graphables().find((g) => g.kind === 'curve');
    if (!curve || curve.kind !== 'curve') return null;
    let shaded: number | undefined;
    if (d.shade) {
      w.set('1', `normalcdf(${d.shade[0]}, ${d.shade[1]}, ${d.mean}, ${d.sd})`);
      shaded = valueOf(w, '1');
    }
    const top = curve.fn(d.mean);
    return {
      kind: 'distribution',
      distribution: d,
      density: curve.fn,
      ...(shaded === undefined ? {} : { shaded }),
      view: { xmin: d.mean - 4 * d.sd, xmax: d.mean + 4 * d.sd, ymin: -top * 0.08, ymax: top * 1.15 },
    };
  } catch {
    return null;
  }
}
