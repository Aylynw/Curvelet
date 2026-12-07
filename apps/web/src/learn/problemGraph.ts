import { printNode, Workspace, type EvalSettings } from '@math/engine';
import { explainGraph, type Problem } from '@math/steps';
import type { Range } from '../graph/fit';
import { latexToText } from '../math/latex';

/**
 * The function a practice problem is about, to look at after a wrong answer:
 * the calculator lines to draw and y = f(x) to explain. Taken from the
 * problem's figure, the function a drill asks about (for an equation, left
 * minus right, whose zeros are the solutions), or an `f(x) = …` written in
 * the problem with no unknown constants. Null when there is none.
 */
export interface ProblemGraph {
  lines: string[];
  fn: (x: number) => number;
  /** the part of the plane that shows the intercepts, the turns and the bends */
  view: Range;
}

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
  if (p.topic === 'derivative' || p.topic === 'integral') return [`f(x)=${printNode(p.target[0]!)}`];
  if (p.topic === 'equation') return [`f(x)=(${printNode(p.target[0]!)})-(${printNode(p.target[1]!)})`];
  const written = /\$\$\s*f\(x\)\s*=\s*([^$]+?)\s*\$\$/.exec(p.prompt?.ko ?? '');
  return written ? [`f(x)=${latexToText(written[1]!)}`] : null;
}

export function problemGraph(p: Problem, settings: EvalSettings): ProblemGraph | null {
  const lines = sourcesOf(p);
  if (!lines) return null;
  try {
    const w = new Workspace(settings);
    lines.forEach((src, k) => w.set(String(k), src));
    const curve = w.graphables().find((g) => g.kind === 'curve' && g.dir === 'y');
    if (!curve || curve.kind !== 'curve') return null;
    // a function that is undefined everywhere on screen (an unknown constant) is no use
    const seen = [-2, -1, -0.5, 0.5, 1, 2].some((x) => Number.isFinite(curve.fn(x)));
    // a problem's own figure keeps the view it was drawn in
    return seen ? { lines, fn: curve.fn, view: p.figure?.lines.length ? p.figure.range : viewOf(curve.fn) } : null;
  } catch {
    return null;
  }
}
