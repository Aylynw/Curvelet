import { compileReal, parseExpression, type Node } from '@math/engine';
import { add, call, div, id, mul, neg, num, numValue, pow, sub } from './ast';
import { DERIVATIVES, diffSteps, type DiffStep } from './derivative';
import { toPoly } from './rational';
import type { Problem } from './practice';

/** the common slips a wrong answer can be traced to */
export type Mistake =
  | 'chain-inner' | 'product-rule' | 'quotient-sign' | 'trig-sign'   // 미분
  | 'missing-root' | 'root-sign'                                       // 방정식
  | 'integral-sign' | 'power-rule' | 'substitution-factor';           // 적분 (power-rule: 미분도)

type Fn = (v: number[]) => number;

const ctx = { vars: ['x'], value: () => undefined, func: () => undefined, angle: 'rad' as const };
const POINTS = [0.37, 0.81, 1.23, 1.77, 2.31, 2.93, -0.53, -1.41];
const X = id('x');
const close = (a: number, b: number) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const compile = (n: Node): Fn | null => {
  try {
    return compileReal(n, ctx);
  } catch {
    return null;
  }
};

/** the points where both are defined, when there are enough to compare */
function usable(given: Fn, wrong: Fn): number[] | null {
  const at = POINTS.filter((x) => Number.isFinite(given([x])) && Number.isFinite(wrong([x])));
  return at.length >= 3 ? at : null;
}
const sameValues = (given: Fn, wrong: Fn) => {
  const at = usable(given, wrong);
  return !!at && at.every((x) => close(given([x]), wrong([x])));
};
/** antiderivatives: the same differences F(b) − F(a), so any + C matches */
const sameDifferences = (given: Fn, wrong: Fn) => {
  const at = usable(given, wrong);
  if (!at) return false;
  for (let k = 0; k + 1 < at.length; k++) {
    const [a, b] = [at[k]!, at[k + 1]!];
    if (!close(given([b]) - given([a]), wrong([b]) - wrong([a]))) return false;
  }
  return true;
};

// ---- derivatives: the steps tree worked out again with one rule done wrong

type Slip = 'chain-inner' | 'product-rule' | 'quotient-sign' | 'trig-sign' | 'power-lower' | 'power-coefficient';

/** the steps where a slip can happen */
function slipsAt(step: DiffStep, slip: Slip): boolean {
  switch (slip) {
    case 'chain-inner':
      return step.inner !== undefined;
    case 'product-rule':
      return step.rule === 'product';
    case 'quotient-sign':
      return step.rule === 'quotient';
    case 'trig-sign':
      return step.rule === 'function' && (step.fn === 'sin' || step.fn === 'cos');
    case 'power-lower':
    case 'power-coefficient':
      // c·xⁿ: the power of x itself, x being x¹
      return (step.rule === 'power' && step.inner === undefined) || step.rule === 'variable';
  }
}

/** d/dx again from the steps, with `slip` made at the steps in `at` */
function redo(step: DiffStep, slip: Slip, at: Set<DiffStep>): Node {
  const wrong = at.has(step);
  const subs = step.sub.map((s) => redo(s, slip, at));
  const e = step.expr;
  // the inside's derivative, or 1 when it is left out
  const chain = (outer: Node) => (step.inner === undefined ? outer : wrong && slip === 'chain-inner' ? outer : mul(subs[0]!, outer));
  switch (step.rule) {
    case 'constant':
      return num(0);
    case 'variable':
      // x¹ with the exponent not lowered: 1·x
      return wrong && slip === 'power-lower' ? X : num(1);
    case 'sum':
      return e.type === 'binary' && e.op === '-' ? sub(subs[0]!, subs[1]!) : add(subs[0]!, subs[1]!);
    case 'negation':
      return neg(subs[0]!);
    case 'constantMultiple':
      return mul(step.factor!, subs[0]!);
    case 'product': {
      if (e.type !== 'binary') break;
      const [du, dv] = subs as [Node, Node];
      return wrong ? mul(du, dv) : add(mul(du, e.right), mul(e.left, dv));
    }
    case 'quotient': {
      if (e.type !== 'binary') break;
      const [du, dv] = subs as [Node, Node];
      const top = wrong ? add(mul(du, e.right), mul(e.left, dv)) : sub(mul(du, e.right), mul(e.left, dv));
      return div(top, pow(e.right, num(2)));
    }
    case 'power': {
      if (e.type !== 'binary') break;
      const [u, n] = [e.left, e.right];
      const k = numValue(n);
      const lowered = pow(u, k !== null ? num(k - 1) : sub(n, num(1)));
      if (wrong && slip === 'power-lower') return mul(n, pow(u, n));
      if (wrong && slip === 'power-coefficient') return lowered;
      return chain(mul(n, lowered));
    }
    case 'exponential':
    case 'exponentialBase': {
      if (e.type !== 'binary') break;
      const outer = step.rule === 'exponential' ? e : mul(e, call('ln', e.left));
      return chain(outer);
    }
    case 'function': {
      if (e.type !== 'call') break;
      const outer = DERIVATIVES[step.fn!]!(e.args[0]!);
      return chain(wrong && slip === 'trig-sign' ? neg(outer) : outer);
    }
    case 'generalPower':
      return step.result;
  }
  return step.result;
}

function collect(step: DiffStep, slip: Slip, out: DiffStep[] = []): DiffStep[] {
  if (slipsAt(step, slip)) out.push(step);
  for (const s of step.sub) collect(s, slip, out);
  return out;
}

/** the wrong derivatives for a slip: made everywhere it can be, and at each place alone */
function wrongDerivatives(steps: DiffStep, slip: Slip): Node[] {
  const places = collect(steps, slip);
  if (!places.length) return [];
  const sets = [places, ...(places.length > 1 && !slip.startsWith('power') ? places.map((p) => [p]) : [])];
  return sets.map((set) => redo(steps, slip, new Set(set)));
}

const DERIVATIVE_SLIPS: [Slip, Mistake][] = [
  ['chain-inner', 'chain-inner'],
  ['product-rule', 'product-rule'],
  ['quotient-sign', 'quotient-sign'],
  ['trig-sign', 'trig-sign'],
  // the most general last, so a more specific slip is named first
  ['power-lower', 'power-rule'],
  ['power-coefficient', 'power-rule'],
];

// ---- integrals: the right antiderivative changed the way it is commonly got wrong

/** sin and cos with their signs turned over */
function flipTrig(n: Node): Node {
  switch (n.type) {
    case 'call': {
      const args = n.args.map(flipTrig);
      const c = { ...n, args };
      return n.name === 'sin' || n.name === 'cos' ? neg(c) : c;
    }
    case 'unary':
      return { ...n, arg: flipTrig(n.arg) };
    case 'binary':
      return { ...n, left: flipTrig(n.left), right: flipTrig(n.right) };
    default:
      return n;
  }
}
const hasTrig = (n: Node): boolean =>
  n.type === 'call' ? n.name === 'sin' || n.name === 'cos' || n.args.some(hasTrig) : n.type === 'unary' ? hasTrig(n.arg) : n.type === 'binary' ? hasTrig(n.left) || hasTrig(n.right) : false;

/** the inside of the first e^u, sin u, cos u or (u)ⁿ that is not just x */
function innerOf(n: Node): Node | null {
  const fits = (u: Node) => !(u.type === 'ident' && u.name === 'x') && toPoly(u, 'x') !== null && (toPoly(u, 'x')!.length > 1);
  if (n.type === 'call' && n.args.length === 1 && fits(n.args[0]!)) return n.args[0]!;
  if (n.type === 'binary' && n.op === '^') {
    if (n.left.type === 'ident' && n.left.name === 'e' && fits(n.right)) return n.right;
    if (numValue(n.right) !== null && fits(n.left) && n.left.type !== 'ident') return n.left;
  }
  if (n.type === 'unary') return innerOf(n.arg);
  if (n.type === 'binary') return innerOf(n.left) ?? innerOf(n.right);
  if (n.type === 'call') return n.args.map(innerOf).find(Boolean) ?? null;
  return null;
}

function wrongIntegrals(p: Problem): [Fn, Mistake][] {
  const out: [Fn, Mistake][] = [];
  let F: Node;
  try {
    F = parseExpression(p.answer.replace(/\+\s*C\s*$/u, ''));
  } catch {
    return out;
  }
  const push = (n: Node, m: Mistake) => {
    const f = compile(n);
    if (f) out.push([f, m]);
  };
  if (hasTrig(F)) push(flipTrig(F), 'integral-sign');
  // the inside's derivative, as a number: a for ax, 2 for x² + a
  const u = innerOf(F);
  if (u) {
    const du = compile(diffSteps(u, 'x').result);
    const c = du ? du([1]) : NaN;
    if (Number.isFinite(c) && c !== 0 && c !== 1) push(mul(num(c), F), 'substitution-factor');
  }
  // xⁿ integrated to xⁿ⁺¹/n, or differentiated
  const f = toPoly(p.target[0]!, 'x');
  if (f) {
    const cs = f.map((q) => q.value);
    out.push([([x]) => cs.reduce((s, c, k) => s + (k === 0 ? c * x! : (c * x! ** (k + 1)) / k), 0), 'power-rule']);
    out.push([([x]) => cs.reduce((s, c, k) => s + (k === 0 ? 0 : k * c * x! ** (k - 1)), 0), 'power-rule']);
  }
  return out;
}

/**
 * The common mistake a wrong derivative or antiderivative matches in value,
 * or null. Call it only once the answer is known to be wrong.
 */
export function diagnose(p: Problem, given: (v: number[]) => number): Mistake | null {
  if (p.topic === 'derivative') {
    let steps: DiffStep;
    try {
      steps = diffSteps(p.target[0]!, 'x');
    } catch {
      return null;
    }
    for (const [slip, mistake] of DERIVATIVE_SLIPS) {
      for (const n of wrongDerivatives(steps, slip)) {
        const wrong = compile(n);
        if (wrong && sameValues(given, wrong)) return mistake;
      }
    }
    return null;
  }
  if (p.topic === 'integral') {
    for (const [wrong, mistake] of wrongIntegrals(p)) if (sameDifferences(given, wrong)) return mistake;
  }
  return null;
}

/** an equation's wrong solutions: some of the roots left out, or every root with its sign turned */
export function diagnoseRoots(p: Problem, values: number[]): Mistake | null {
  const expected = p.solutions ?? [];
  const eq = (a: number, b: number) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
  const among = (list: number[]) => (v: number) => list.some((s) => eq(v, s));
  const unique = values.filter((v, k) => values.findIndex((w) => eq(w, v)) === k);
  if (unique.length && unique.length < expected.length && unique.every(among(expected))) return 'missing-root';
  const flipped = expected.map((s) => -s);
  if (unique.length === flipped.length && unique.every(among(flipped)) && flipped.every(among(unique))) return 'root-sign';
  return null;
}
