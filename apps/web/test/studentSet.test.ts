import { CasResolver } from '@math/cas';
import { createNodeRuntime } from '@math/cas/src/node';
import { DEFAULT_SETTINGS, Workspace, type Result } from '@math/engine';
import { explainGraph, type Num } from '@math/steps';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, it } from 'vitest';
import { quickDerivative } from '../src/cas/quickDerivative';
import { latexToText } from '../src/math/latex';
import { CASES, type StudentCase } from './student-set/cases';

const TOL = 1e-6;
/** a line with a backslash, a leading {}_ or equations joined by a comma came from the math editor; other lines are not converted */
const EDITOR_LATEX = /\\|\{\}_|=[^,]*,[^,]*=/;
const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'packages', 'cas', 'pyodide-dist');

/** the app's first answer: f'(x) from the step rules, SymPy not asked to finish */
const quick = new CasResolver({ run: () => new Promise(() => {}) });
quick.derivative = quickDerivative;
let sympy: CasResolver;
beforeAll(async () => {
  sympy = new CasResolver(await createNodeRuntime(DIST));
}, 120_000);

/** the tested line's id and the workspace holding it; SymPy only when the quick answer is still pending */
async function open(src: string): Promise<{ w: Workspace; id: string }> {
  const lines = src.split('\n').map((line) => (EDITOR_LATEX.test(line) ? latexToText(line) : line));
  const id = String(lines.length - 1);
  const build = (resolver: CasResolver) => {
    const w = new Workspace({ ...DEFAULT_SETTINGS }, resolver);
    lines.forEach((line, k) => w.set(String(k), line));
    return w;
  };
  const w = build(quick);
  if (w.result(id)?.status !== 'pending') return { w, id };
  const full = build(sympy);
  for (let round = 0; round < 10 && full.result(id)?.status === 'pending'; round++) {
    await sympy.idle();
    full.refresh();
  }
  return { w: full, id };
}

const answerOf = (r: Result | undefined): string =>
  r?.status === 'value' ? (r.exact ?? r.text) : r?.status === 'solved' || r?.status === 'symbolic' ? r.text : `(${r?.status ?? 'nothing'})`;

const close = (got: number, want: number) => Math.abs(got - want) <= TOL * Math.max(1, Math.abs(want));
const values = (nums: Num[]) => nums.map((n) => n.value).sort((a, b) => a - b);
const sorted = (xs: number[]) => [...xs].sort((a, b) => a - b);
const points = (ps: { x: Num; y: Num }[]) => ps.map((p) => [p.x.value, p.y.value] as [number, number]).sort((a, b) => a[0] - b[0]);

function sameNumbers(got: number[], want: number[], what: string) {
  expect(got.length, `${what}: ${got.join(', ')} vs ${want.join(', ')}`).toBe(want.length);
  sorted(want).forEach((x, k) => expect(close(got[k]!, x), `${what}: ${got[k]} vs ${x}`).toBe(true));
}

function checkGraph(c: StudentCase, w: Workspace, id: string) {
  const curve = w.graphables().find((g) => g.id === id && g.kind === 'curve' && g.dir === 'y');
  expect(curve, 'the last line draws a curve y = f(x)').toBeDefined();
  if (!curve || curve.kind !== 'curve') return;
  const e = explainGraph(curve.fn);
  const g = c.graph!;
  if (g.xIntercepts) sameNumbers(values(e.xIntercepts), g.xIntercepts, 'x-intercepts');
  if (g.vertical) sameNumbers(values(e.vertical), g.vertical, 'vertical asymptotes');
  if (g.holes) {
    const poles = e.vertical.map((n) => n.value);
    sameNumbers(values(e.excluded.filter((n) => !poles.some((p) => close(p, n.value)))), g.holes, 'holes');
  }
  for (const [name, got, want] of [
    ['maxima', e.maxima, g.maxima],
    ['minima', e.minima, g.minima],
  ] as const) {
    if (!want) continue;
    const have = points(got);
    expect(have.length, `${name}: ${JSON.stringify(have)}`).toBe(want.length);
    want.forEach(([x, y], k) => {
      expect(close(have[k]![0], x) && close(have[k]![1], y), `${name}: ${JSON.stringify(have[k])} vs ${[x, y]}`).toBe(true);
    });
  }
}

describe('student expression set', () => {
  it.each(CASES.map((c) => [c.src, c] as const))('%s', async (_name, c) => {
    const { w, id } = await open(c.src);
    if (c.graph) checkGraph(c, w, id);
    if (c.value !== undefined) expect(answerOf(w.result(id))).toBe(c.value);
  });
});
