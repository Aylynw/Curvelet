import { printNode, type IntegralStep, type Node } from '@math/engine';
import { add, call, div, has, id, isVar, mul, neg, num, numValue, pow, sub, tidy } from './ast';
import { diffSteps, NoSteps } from './derivative';
import { Q } from './rational';

/**
 * Integration steps without SymPy, for the integrals students practise:
 * sums, constant multiples, powers, e^x, a^x, sin, cos, substitution and
 * integration by parts. The steps have SymPy's shape and rule names
 * (AddRule, ConstantTimesRule, PowerRule, URule, PartsRule…), so they are
 * shown the same way. Anything else throws NoSteps, and the caller asks
 * SymPy instead.
 */
export function integralSteps(f: Node, x: string): IntegralStep {
  return out(go(tidy(f), x, 0), x);
}

interface Step {
  rule: string;
  integrand: Node;
  result: Node;
  parts?: Step[];
  fields?: Record<string, string>;
}

const MAX_DEPTH = 8;
const same = (a: Node, b: Node) => JSON.stringify(a) === JSON.stringify(b);
const show = (n: Node) => printNode(tidy(n));

function out(s: Step, x: string): IntegralStep {
  return {
    rule: s.rule,
    integrand: show(neat(s.integrand, x)),
    result: show(neat(s.result, x)),
    ...(s.fields ?? {}),
    ...(s.parts ? { parts: s.parts.map((p) => out(p, s.fields?.u_var ?? x)) } : {}),
  };
}

/** a product as a number, the other constant factors (π, ln 2) and the factors with the variable */
interface Product {
  coef: Q;
  consts: Node[];
  factors: Node[];
}

function split(node: Node, x: string): Product {
  const p: Product = { coef: new Q(1), consts: [], factors: [] };
  const take = (n: Node, sign: 1 | -1, inverse: boolean) => {
    const v = numValue(n);
    if (v !== null) {
      const q = Q.of(v);
      p.coef = inverse ? p.coef.div(q) : p.coef.mul(q);
      return;
    }
    if (n.type === 'unary') {
      p.coef = p.coef.neg();
      return take(n.arg, sign, inverse);
    }
    if (n.type === 'binary' && n.op === '*') {
      take(n.left, sign, inverse);
      return take(n.right, sign, inverse);
    }
    if (n.type === 'binary' && n.op === '/') {
      take(n.left, sign, inverse);
      return take(n.right, sign, !inverse);
    }
    if (!has(n, x)) {
      p.consts.push(inverse ? div(num(1), n) : n);
      return;
    }
    p.factors.push(inverse ? tidy(pow(n, num(-1))) : n);
  };
  take(node, 1, false);
  return p;
}

const product = (factors: Node[]): Node => (factors.length === 0 ? num(1) : factors.reduce((a, b) => mul(a, b)));
const build = (coef: Q, consts: Node[], factors: Node[]): Node => tidy(product([coef.node(), ...consts, ...factors]));

/** each term as one number times the other factors: e^(2x)/2/2 → e^(2x)/4, 4(sin(3x)/3) → 4/3·sin(3x) */
function neat(n: Node, x: string): Node {
  return tidy(
    terms(n)
      .map((t) => {
        const p = split(t, x);
        return build(p.coef, p.consts, p.factors);
      })
      .reduce((a, b) => add(a, b)),
  );
}

/** the terms of a sum, each with its sign */
function terms(node: Node): Node[] {
  if (node.type === 'binary' && node.op === '+') return [...terms(node.left), ...terms(node.right)];
  if (node.type === 'binary' && node.op === '-') return [...terms(node.left), ...terms(node.right).map((t) => tidy(neg(t)))];
  return [node];
}

function go(f: Node, x: string, depth: number): Step {
  if (depth > MAX_DEPTH) throw new NoSteps('too deep');
  const X = id(x);
  if (!has(f, x)) return { rule: 'ConstantRule', integrand: f, result: tidy(mul(f, X)) };

  const ts = terms(f);
  if (ts.length > 1) {
    const parts = ts.map((t) => go(t, x, depth + 1));
    return { rule: 'AddRule', integrand: f, result: tidy(parts.map((p) => p.result).reduce((a, b) => add(a, b))), parts };
  }

  const p = split(f, x);
  if (!p.coef.eq(new Q(1)) || p.consts.length) {
    const constant = build(p.coef, p.consts, []);
    const inner = go(build(new Q(1), [], p.factors), x, depth + 1);
    return {
      rule: 'ConstantTimesRule',
      integrand: f,
      result: tidy(mul(constant, inner.result)),
      parts: [inner],
      fields: { constant: show(constant) },
    };
  }

  if (p.factors.length === 1) {
    const basic = single(f, x);
    if (basic) return basic;
  }
  const viaU = substitution(f, x, depth);
  if (viaU) return viaU;
  const viaParts = byParts(p.factors, f, x, depth);
  if (viaParts) return viaParts;
  throw new NoSteps('no method for this integral');
}

/** x^n, 1/x, e^x, a^x, sin x and cos x */
function single(f: Node, x: string): Step | null {
  const X = id(x);
  if (isVar(f, x)) return { rule: 'PowerRule', integrand: f, result: tidy(div(pow(X, num(2)), num(2))) };
  if (f.type === 'binary' && f.op === '^') {
    const n = numValue(f.right);
    if (isVar(f.left, x) && n !== null) {
      if (n === -1) return { rule: 'ReciprocalRule', integrand: f, result: call('ln', X) };
      const m = Q.of(n).add(new Q(1));
      return { rule: 'PowerRule', integrand: f, result: tidy(div(pow(X, m.node()), m.node())) };
    }
    if (isVar(f.right, x) && f.left.type === 'ident' && f.left.name === 'e') return { rule: 'ExpRule', integrand: f, result: f };
    const a = numValue(f.left);
    if (isVar(f.right, x) && a !== null && a > 0 && a !== 1) return { rule: 'ExpRule', integrand: f, result: tidy(div(f, call('ln', f.left))) };
  }
  if (f.type === 'call' && f.args.length === 1 && isVar(f.args[0]!, x)) {
    if (f.name === 'exp') return { rule: 'ExpRule', integrand: f, result: f };
    if (f.name === 'sin') return { rule: 'SinRule', integrand: f, result: tidy(neg(call('cos', X))) };
    if (f.name === 'cos') return { rule: 'CosRule', integrand: f, result: call('sin', X) };
  }
  return null;
}

/** the inside parts a substitution might take: a function's argument, a power's base or exponent */
function insides(n: Node, x: string, found: Node[] = []): Node[] {
  const keep = (m: Node) => {
    if (has(m, x) && !isVar(m, x) && !found.some((k) => same(k, m))) found.push(m);
  };
  if (n.type === 'call') n.args.forEach((a) => (keep(a), insides(a, x, found)));
  else if (n.type === 'binary') {
    if (n.op === '^') {
      if (!has(n.right, x)) keep(n.left);
      if (!has(n.left, x)) keep(n.right);
    }
    insides(n.left, x, found);
    insides(n.right, x, found);
  } else if (n.type === 'unary') insides(n.arg, x, found);
  return found;
}

function replace(n: Node, target: Node, by: Node): Node {
  if (same(n, target)) return by;
  switch (n.type) {
    case 'unary':
      return { ...n, arg: replace(n.arg, target, by) };
    case 'binary':
      return { ...n, left: replace(n.left, target, by), right: replace(n.right, target, by) };
    case 'call':
      return { ...n, args: n.args.map((a) => replace(a, target, by)) };
    default:
      return n;
  }
}

/** ∫ g(u(x)) u'(x) dx = ∫ g(u) du, when the rest of the integrand is u′ up to a number */
function substitution(f: Node, x: string, depth: number): Step | null {
  const u = x === 'u' ? 't' : 'u';
  for (const inner of insides(f, x)) {
    let du: Node;
    try {
      du = tidy(diffSteps(inner, x).result);
    } catch {
      continue;
    }
    const withU = split(tidy(replace(f, inner, id(u))), x);
    const d = split(du, x);
    if (d.consts.length || d.coef.zero) continue;
    const left = [...withU.factors];
    const all = d.factors.every((g) => {
      const k = left.findIndex((h) => same(h, g));
      if (k < 0) return false;
      left.splice(k, 1);
      return true;
    });
    if (!all || left.some((g) => has(g, x))) continue;
    const g = build(withU.coef.div(d.coef), withU.consts, left);
    let inU: Step;
    try {
      inU = go(g, u, depth + 1);
    } catch (e) {
      if (e instanceof NoSteps) continue;
      throw e;
    }
    return {
      rule: 'URule',
      integrand: f,
      result: tidy(replace(inU.result, id(u), inner)),
      parts: [inU],
      fields: { u_var: u, u_func: show(inner) },
    };
  }
  return null;
}

/** ∫ u dv = uv − ∫ v du, with u a power of x */
function byParts(factors: Node[], f: Node, x: string, depth: number): Step | null {
  if (factors.length < 2) return null;
  for (let k = 0; k < factors.length; k++) {
    const P = factors[k]!;
    const power = isVar(P, x) || (P.type === 'binary' && P.op === '^' && isVar(P.left, x) && Number.isInteger(numValue(P.right)) && numValue(P.right)! > 0);
    if (!power) continue;
    const dv = tidy(product(factors.filter((_, j) => j !== k)));
    try {
      const vStep = go(dv, x, depth + 1);
      const du = tidy(diffSteps(P, x).result);
      const second = go(tidy(mul(du, vStep.result)), x, depth + 1);
      return {
        rule: 'PartsRule',
        integrand: f,
        result: tidy(sub(mul(P, vStep.result), second.result)),
        parts: [vStep, second],
        fields: { u: show(P), dv: show(dv) },
      };
    } catch (e) {
      if (!(e instanceof NoSteps)) throw e;
    }
  }
  return null;
}
