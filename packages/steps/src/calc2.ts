/**
 * 미적분Ⅱ (calc2) problems that ask in several ways: the basic and advanced
 * templates pick one of three or four forms, the geometric series asks
 * about convergence too, and five 평가원 types join: integration by
 * substitution and by parts, implicit differentiation, the addition
 * formulas, and tangents to exponential and log curves.
 */
import { forms, frac, m, minus, plus, polyTex, same, seqPlot, type ExamTemplate } from './exam';

/** c·v as a coefficient: 3x, -x, x */
const coef = (c: number, v: string) => (c === 1 ? v : c === -1 ? `-${v}` : `${c}${v}`);
/** a coefficient in front of a function: 3e^x, -e^x, e^x */
const lead = (c: number) => (c === 1 ? '' : c === -1 ? '-' : String(c));
/** "+ 3" after a term, or nothing for 0 */
const tail = (c: number) => (c === 0 ? '' : ` ${plus(c)}`);
/** a number in a product, in brackets when negative */
const br = (v: number) => (v < 0 ? `(${v})` : String(v));
/** the tangent line y = s(x − a) + b, written without 1( or (x) */
const line = (s: number, a: number, b: number) => (a === 0 ? `y = ${s === 0 ? b : `${coef(s, 'x')}${tail(b)}`}` : `y = ${lead(s)}(${minus('x', a)})${tail(b)}`);
const TRIPLES = [
  [3, 4, 5],
  [4, 3, 5],
  [5, 12, 13],
  [12, 5, 13],
  [8, 15, 17],
  [15, 8, 17],
] as const;

// ======================================================================
// Basic
// ======================================================================
export const BASIC_C2: Record<string, ExamTemplate> = {
  'basic-c2-seq-limit': {
    unit: 'calc2',
    points: 2,
    make: (r) =>
      forms(r, [
        () => {
          const [c, v, b, d] = [r.int(1, 5), r.nonzero(-6, 6), r.int(-9, 9), r.int(1, 9)];
          const top = polyTex([c * v, b], 'n');
          const bottom = polyTex([c, d], 'n');
          return {
            plot: seqPlot(`(${c * v}n+${br(b)})/(${c}n+${d})`, 20),
            prompt: { en: `Find ${m(`\\lim_{n \\to \\infty} \\frac{${top}}{${bottom}}`)}.`, ko: `${m(`\\lim_{n \\to \\infty} \\frac{${top}}{${bottom}}`)}의 값은?` },
            value: v,
            solution: {
              en: [`Divide top and bottom by ${m('n')}: ${m(`\\frac{${c * v}${b === 0 ? '' : ` ${plus(b)}/n`}}{${c} ${plus(d)}/n} \\to ${c === 1 ? v : `\\frac{${c * v}}{${c}} = ${v}`}`)}.`],
              ko: [`분모, 분자를 ${m('n')}으로 나누면 ${m(`\\frac{${c * v}${b === 0 ? '' : ` ${plus(b)}/n`}}{${c} ${plus(d)}/n} \\to ${c === 1 ? v : `\\frac{${c * v}}{${c}} = ${v}`}`)}`],
            },
          };
        },
        () => {
          // √(n² + an) − n → a/2
          const v = r.nonzero(-5, 5);
          const a = 2 * v;
          const lim = `\\lim_{n \\to \\infty} \\left(\\sqrt{n^{2} ${plus(a)}n} - n\\right)`.replace(/([+-]) 1n/, '$1 n');
          return {
            prompt: { en: `Find ${m(lim)}.`, ko: `${m(lim)}의 값은?` },
            value: v,
            plot: seqPlot(`sqrt(n^2+${br(a)}n)-n`, 20),
            solution: {
              en: [`Multiply by the conjugate: ${m(`\\frac{${a}n}{\\sqrt{n^{2} ${plus(a)}n} + n}`.replace(/([+-]) 1n/, '$1 n'))}.`, `Divide by ${m('n')}: ${m(`\\frac{${a}}{\\sqrt{1 ${plus(a)}/n} + 1} \\to \\frac{${a}}{2} = ${v}`)}.`],
              ko: [`분자를 유리화하면 ${m(`\\frac{${a}n}{\\sqrt{n^{2} ${plus(a)}n} + n}`.replace(/([+-]) 1n/, '$1 n'))}`, `분모, 분자를 ${m('n')}으로 나누면 ${m(`\\frac{${a}}{\\sqrt{1 ${plus(a)}/n} + 1} \\to \\frac{${a}}{2} = ${v}`)}`],
            },
          };
        },
        () => {
          // (p^(n+1) + q^n)/(p^n + c) → p for p > q ≥ 1
          const p = r.int(3, 6);
          const q = r.int(1, p - 1);
          const c = r.int(1, 9);
          const top = `${p}^{n+1} + ${q === 1 ? '1' : `${q}^{n}`}`;
          const lim = `\\lim_{n \\to \\infty} \\frac{${top}}{${p}^{n} + ${c}}`;
          return {
            prompt: { en: `Find ${m(lim)}.`, ko: `${m(lim)}의 값은?` },
            value: p,
            plot: seqPlot(`(${p}^(n+1)+${q}^n)/(${p}^n+${c})`, 20),
            solution: {
              en: [`Divide top and bottom by ${m(`${p}^{n}`)}: ${m(`\\frac{${p} + ${q === 1 ? `\\left(\\frac{1}{${p}}\\right)^{n}` : `\\left(${frac(q, p)}\\right)^{n}`}}{1 + \\frac{${c}}{${p}^{n}}}`)}.`, `Both fractions go to 0, so the limit is ${m(String(p))}.`],
              ko: [`분모, 분자를 ${m(`${p}^{n}`)}으로 나누면 ${m(`\\frac{${p} + ${q === 1 ? `\\left(\\frac{1}{${p}}\\right)^{n}` : `\\left(${frac(q, p)}\\right)^{n}`}}{1 + \\frac{${c}}{${p}^{n}}}`)}`, `${m(`n \\to \\infty`)}일 때 나머지 항이 0으로 수렴하므로 극한값은 ${m(String(p))}`],
            },
          };
        },
      ]),
  },
  'basic-c2-trig-limit': {
    unit: 'calc2',
    points: 2,
    make: (r) =>
      forms(r, [
        () => {
          const [b, v] = [r.int(1, 4), r.int(1, 5)];
          const a = b * v;
          const fn = r.pick(['sin', 'tan'] as const);
          const lim = `\\lim_{x \\to 0} \\frac{\\${fn} ${a === 1 ? '' : a}x}{${b === 1 ? '' : b}x}`;
          return {
            prompt: { en: `Find ${m(lim)}.`, ko: `${m(lim)}의 값은?` },
            value: v,
            solution: {
              en: [`${m(`\\frac{\\${fn} ${a === 1 ? '' : a}x}{${a === 1 ? '' : a}x} \\to 1`)}, so the limit is ${m(b === 1 ? String(v) : `\\frac{${a}}{${b}} = ${v}`)}.`],
              ko: [`${m(`\\frac{\\${fn} ${a === 1 ? '' : a}x}{${a === 1 ? '' : a}x} \\to 1`)}이므로 극한값은 ${m(b === 1 ? String(v) : `\\frac{${a}}{${b}} = ${v}`)}`],
            },
          };
        },
        () => {
          // (1 − cos ax)/x² → a²/2
          const a = 2 * r.int(1, 3);
          const lim = `\\lim_{x \\to 0} \\frac{1 - \\cos ${a}x}{x^{2}}`;
          const value = (a * a) / 2;
          return {
            prompt: { en: `Find ${m(lim)}.`, ko: `${m(lim)}의 값은?` },
            value,
            solution: {
              en: [`Multiply by ${m(`1 + \\cos ${a}x`)}: ${m(`\\frac{\\sin^{2} ${a}x}{x^{2}(1 + \\cos ${a}x)}`)}.`, `${m(`\\left(\\frac{\\sin ${a}x}{${a}x}\\right)^{2} \\times \\frac{${a * a}}{1 + \\cos ${a}x} \\to \\frac{${a * a}}{2} = ${value}`)}.`],
              ko: [`분모, 분자에 ${m(`1 + \\cos ${a}x`)}를 곱하면 ${m(`\\frac{\\sin^{2} ${a}x}{x^{2}(1 + \\cos ${a}x)}`)}`, m(`\\left(\\frac{\\sin ${a}x}{${a}x}\\right)^{2} \\times \\frac{${a * a}}{1 + \\cos ${a}x} \\to \\frac{${a * a}}{2} = ${value}`)],
            },
          };
        },
        () => {
          // sin ax / sin bx → a/b
          const [b, v] = [r.int(1, 4), r.int(2, 5)];
          const a = b * v;
          const lim = `\\lim_{x \\to 0} \\frac{\\sin ${a}x}{\\sin ${b === 1 ? '' : b}x}`;
          return {
            prompt: { en: `Find ${m(lim)}.`, ko: `${m(lim)}의 값은?` },
            value: v,
            solution: {
              en: [`${m(`\\frac{\\sin ${a}x}{\\sin ${b === 1 ? '' : b}x} = \\frac{\\sin ${a}x}{${a}x} \\times \\frac{${b === 1 ? '' : b}x}{\\sin ${b === 1 ? '' : b}x} \\times ${b === 1 ? a : `\\frac{${a}}{${b}}`}`)}.`, `The limit is ${m(b === 1 ? String(v) : `\\frac{${a}}{${b}} = ${v}`)}.`],
              ko: [m(`\\frac{\\sin ${a}x}{\\sin ${b === 1 ? '' : b}x} = \\frac{\\sin ${a}x}{${a}x} \\times \\frac{${b === 1 ? '' : b}x}{\\sin ${b === 1 ? '' : b}x} \\times ${b === 1 ? a : `\\frac{${a}}{${b}}`}`), `극한값은 ${m(b === 1 ? String(v) : `\\frac{${a}}{${b}} = ${v}`)}`],
            },
          };
        },
      ]),
  },
  'basic-c2-exp-derivative': {
    unit: 'calc2',
    points: 2,
    make: (r) =>
      forms(r, [
        () => {
          // f(x) = k e^(ax) + cx  →  f'(0) = ka + c
          const [k, a, c] = [r.int(1, 5), r.nonzero(-3, 3), r.int(-6, 6)];
          const value = k * a + c;
          const f = `${lead(k)}e^{${coef(a, 'x')}}${c === 0 ? '' : c < 0 ? ` - ${coef(-c, 'x')}` : ` + ${coef(c, 'x')}`}`;
          return {
            prompt: { en: `For ${m(`f(x) = ${f}`)}, find ${m("f'(0)")}.`, ko: `함수 ${m(`f(x) = ${f}`)}에 대하여 ${m("f'(0)")}의 값은?` },
            value,
            solution: same(`${m(`f'(x) = ${lead(k * a)}e^{${coef(a, 'x')}}${tail(c)}`)}`, `${m(`f'(0) = ${k * a} ${plus(c)} = ${value}`)}`),
          };
        },
        () => {
          // f(x) = k ln(bx + 1)  →  f'(0) = kb
          const [k, b] = [r.int(1, 5), r.int(1, 4)];
          const f = `${lead(k)}\\ln(${coef(b, 'x')} + 1)`;
          return {
            prompt: { en: `For ${m(`f(x) = ${f}`)}, find ${m("f'(0)")}.`, ko: `함수 ${m(`f(x) = ${f}`)}에 대하여 ${m("f'(0)")}의 값은?` },
            value: k * b,
            solution: same(`${m(`f'(x) = \\frac{${k * b}}{${coef(b, 'x')} + 1}`)}`, `${m(`f'(0) = ${k * b}`)}`),
          };
        },
        () => {
          // f(x) = (x + c)e^(ax)  →  f'(0) = 1 + ac
          const [c, a] = [r.int(-4, 4), r.nonzero(-3, 3)];
          const value = 1 + a * c;
          const f = `(${minus('x', -c)})e^{${coef(a, 'x')}}`;
          return {
            prompt: { en: `For ${m(`f(x) = ${f}`)}, find ${m("f'(0)")}.`, ko: `함수 ${m(`f(x) = ${f}`)}에 대하여 ${m("f'(0)")}의 값은?` },
            value,
            solution: {
              en: [`Product rule: ${m(`f'(x) = e^{${coef(a, 'x')}} + ${a === 1 ? '' : br(a)}(${minus('x', -c)})e^{${coef(a, 'x')}}`)}.`, `${m(`f'(0) = 1 + ${br(a)} \\times ${br(c)} = ${value}`)}.`],
              ko: [`곱의 미분법에 의하여 ${m(`f'(x) = e^{${coef(a, 'x')}} + ${a === 1 ? '' : br(a)}(${minus('x', -c)})e^{${coef(a, 'x')}}`)}`, m(`f'(0) = 1 + ${br(a)} \\times ${br(c)} = ${value}`)],
            },
          };
        },
        () => {
          // f(x) = p sin ax + q cos x  →  f'(0) = pa
          const [p, a, q] = [r.nonzero(-4, 4), r.int(1, 4), r.nonzero(-5, 5)];
          const f = `${lead(p)}\\sin ${coef(a, 'x')} ${q < 0 ? '-' : '+'} ${lead(Math.abs(q))}\\cos x`;
          return {
            prompt: { en: `For ${m(`f(x) = ${f}`)}, find ${m("f'(0)")}.`, ko: `함수 ${m(`f(x) = ${f}`)}에 대하여 ${m("f'(0)")}의 값은?` },
            value: p * a,
            solution: same(`${m(`f'(x) = ${lead(p * a)}\\cos ${coef(a, 'x')} ${q < 0 ? '+' : '-'} ${lead(Math.abs(q))}\\sin x`)}`, `${m(`f'(0) = ${p * a}`)}`),
          };
        },
      ]),
  },
};

// ======================================================================
// Advanced
// ======================================================================
export const ADVANCED_C2: Record<string, ExamTemplate> = {
  'adv-c2-chain': {
    unit: 'calc2',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          const [n, a] = [r.int(2, 4), r.int(0, 3)];
          const value = n * (1 + a) ** (n - 1) * 2;
          const inner = `x^{2}${tail(a)}`;
          return {
            prompt: { en: `For ${m(`f(x) = (${inner})^{${n}}`)}, find ${m("f'(1)")}.`, ko: `함수 ${m(`f(x) = (${inner})^{${n}}`)}에 대하여 ${m("f'(1)")}의 값은?` },
            value,
            solution: {
              en: [`By the chain rule ${m(`f'(x) = ${n}(${inner})^{${n - 1}} \\times 2x`)}.`, `${m(`f'(1) = ${n} \\times ${1 + a}^{${n - 1}} \\times 2 = ${value}`)}.`],
              ko: [`합성함수의 미분법에 의하여 ${m(`f'(x) = ${n}(${inner})^{${n - 1}} \\times 2x`)}`, m(`f'(1) = ${n} \\times ${1 + a}^{${n - 1}} \\times 2 = ${value}`)],
            },
          };
        },
        () => {
          // e^(x² + ax) at x = −a: the exponent is 0
          const a = r.nonzero(-4, 4);
          const inner = polyTex([1, a, 0]);
          const value = -a;
          return {
            prompt: { en: `For ${m(`f(x) = e^{${inner}}`)}, find ${m(`f'(${-a})`)}.`, ko: `함수 ${m(`f(x) = e^{${inner}}`)}에 대하여 ${m(`f'(${-a})`)}의 값은?` },
            value,
            solution: {
              en: [`${m(`f'(x) = (${polyTex([2, a])})e^{${inner}}`)}.`, `At ${m(`x = ${-a}`)} the exponent is ${m('0')}: ${m(`f'(${-a}) = (${-2 * a} ${plus(a)}) \\times e^{0} = ${value}`)}.`],
              ko: [m(`f'(x) = (${polyTex([2, a])})e^{${inner}}`), `${m(`x = ${-a}`)}일 때 지수가 ${m('0')}이므로 ${m(`f'(${-a}) = (${-2 * a} ${plus(a)}) \\times e^{0} = ${value}`)}`],
            },
          };
        },
        () => {
          // ln(x² + ax + b) at a point where the inside is 1
          const [x0, a] = [r.int(-2, 3), r.int(-4, 4)];
          const b = 1 - x0 * x0 - a * x0;
          const inner = polyTex([1, a, b]);
          const value = 2 * x0 + a;
          return {
            prompt: { en: `For ${m(`f(x) = \\ln(${inner})`)}, find ${m(`f'(${x0})`)}.`, ko: `함수 ${m(`f(x) = \\ln(${inner})`)}에 대하여 ${m(`f'(${x0})`)}의 값은?` },
            value,
            solution: {
              en: [`${m(`f'(x) = \\frac{${polyTex([2, a])}}{${inner}}`)}.`, `At ${m(`x = ${x0}`)} the bottom is ${m('1')}: ${m(`f'(${x0}) = ${value}`)}.`],
              ko: [m(`f'(x) = \\frac{${polyTex([2, a])}}{${inner}}`), `${m(`x = ${x0}`)}일 때 분모가 ${m('1')}이므로 ${m(`f'(${x0}) = ${value}`)}`],
            },
          };
        },
      ]),
  },
  'adv-c2-quotient': {
    unit: 'calc2',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          const [c, v, a] = [r.int(1, 3), r.nonzero(-5, 5), r.nonzero(-5, 5)];
          const b = a * c - v * c * c;
          const top = polyTex([a, b]);
          return {
            prompt: { en: `For ${m(`f(x) = \\frac{${top}}{${minus('x', -c)}}`)}, find ${m("f'(0)")}.`, ko: `함수 ${m(`f(x) = \\frac{${top}}{${minus('x', -c)}}`)}에 대하여 ${m("f'(0)")}의 값은?` },
            value: v,
            solution: same(`${m(`f'(x) = \\frac{${a}(${minus('x', -c)}) - (${top})}{(${minus('x', -c)})^{2}}`)}`, `${m(`f'(0) = \\frac{${a * c} - ${br(b)}}{${c * c}} = ${v}`)}`),
          };
        },
        () => {
          // (ax + b)/(x² + 1) at x = 1: (2a − 2(a + b))/4 = −b/2
          const [a, h] = [r.nonzero(-5, 5), r.nonzero(-4, 4)];
          const b = 2 * h;
          const top = polyTex([a, b]);
          const value = -h;
          return {
            prompt: { en: `For ${m(`f(x) = \\frac{${top}}{x^{2} + 1}`)}, find ${m("f'(1)")}.`, ko: `함수 ${m(`f(x) = \\frac{${top}}{x^{2} + 1}`)}에 대하여 ${m("f'(1)")}의 값은?` },
            value,
            solution: same(`${m(`f'(x) = \\frac{${a}(x^{2} + 1) - (${top}) \\times 2x}{(x^{2} + 1)^{2}}`)}`, `${m(`f'(1) = \\frac{${2 * a} - ${br(2 * (a + b))}}{4} = ${value}`)}`),
          };
        },
        () => {
          // (x² + p)/x = x + p/x: f'(k) = 1 − p/k²
          const [k, t] = [r.int(1, 3), r.nonzero(-5, 5)];
          const p = t * k * k;
          const value = 1 - t;
          return {
            prompt: { en: `For ${m(`f(x) = \\frac{x^{2} ${plus(p)}}{x}`)}, find ${m(`f'(${k})`)}.`, ko: `함수 ${m(`f(x) = \\frac{x^{2} ${plus(p)}}{x}`)}에 대하여 ${m(`f'(${k})`)}의 값은?` },
            value,
            solution: {
              en: [`${m(`f(x) = x ${plus(p)}x^{-1}`)}, so ${m(`f'(x) = 1 ${p > 0 ? '-' : '+'} \\frac{${Math.abs(p)}}{x^{2}}`)}.`, `${m(`f'(${k}) = 1 ${p > 0 ? '-' : '+'} \\frac{${Math.abs(p)}}{${k * k}} = ${value}`)}.`],
              ko: [`${m(`f(x) = x ${plus(p)}x^{-1}`)}이므로 ${m(`f'(x) = 1 ${p > 0 ? '-' : '+'} \\frac{${Math.abs(p)}}{x^{2}}`)}`, m(`f'(${k}) = 1 ${p > 0 ? '-' : '+'} \\frac{${Math.abs(p)}}{${k * k}} = ${value}`)],
            },
          };
        },
      ]),
  },
  'adv-c2-telescoping': {
    unit: 'calc2',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          const [p, v] = [r.int(0, 3), r.int(1, 6)];
          const c = v * (p + 1);
          const nn = (q: number) => (q === 0 ? 'n' : `(n ${plus(q)})`);
          const term = `\\frac{${c}}{${nn(p)}${nn(p + 1)}}`;
          const one = (q: number) => (q === 0 ? 'n' : `n ${plus(q)}`);
          return {
            prompt: { en: `Find ${m(`\\sum_{n=1}^{\\infty} ${term}`)}.`, ko: `${m(`\\sum_{n=1}^{\\infty} ${term}`)}의 값은?` },
            value: v,
            // the partial sums c(1/(p + 1) − 1/(n + p + 1)) climbing to the sum
            plot: seqPlot(`${c}*(1/${p + 1}-1/(n+${p + 1}))`, 20, 'S'),
            solution: {
              en: [`${m(`${term} = ${c}\\left(\\frac{1}{${one(p)}} - \\frac{1}{${one(p + 1)}}\\right)`)}, so the partial sums telescope.`, `The sum is ${m(`${p === 0 ? v : `${c} \\times \\frac{1}{${p + 1}} = ${v}`}`)}.`],
              ko: [`${m(`${term} = ${c}\\left(\\frac{1}{${one(p)}} - \\frac{1}{${one(p + 1)}}\\right)`)}이므로 부분합에서 항이 차례로 지워진다`, `급수의 합은 ${m(`${p === 0 ? v : `${c} \\times \\frac{1}{${p + 1}} = ${v}`}`)}`],
            },
          };
        },
        () => {
          // a finite sum: Σ_{n=1}^{N} c/(n(n + 1)) = cN/(N + 1)
          const N = r.int(3, 11);
          const c = (N + 1) * r.int(1, 3);
          const value = (c * N) / (N + 1);
          const s = `\\sum_{n=1}^{${N}} \\frac{${c}}{n(n + 1)}`;
          return {
            prompt: { en: `Find ${m(s)}.`, ko: `${m(s)}의 값은?` },
            value,
            plot: seqPlot(`${c}n/(n+1)`, N, 'S'),
            solution: {
              en: [`${m(`\\frac{${c}}{n(n + 1)} = ${c}\\left(\\frac{1}{n} - \\frac{1}{n + 1}\\right)`)}.`, `${m(`${c}\\left(1 - \\frac{1}{${N + 1}}\\right) = ${value}`)}.`],
              ko: [m(`\\frac{${c}}{n(n + 1)} = ${c}\\left(\\frac{1}{n} - \\frac{1}{n + 1}\\right)`), `중간 항이 지워지므로 ${m(`${c}\\left(1 - \\frac{1}{${N + 1}}\\right) = ${value}`)}`],
            },
          };
        },
        () => {
          // a sequence given by its partial sums: S_n = (an + b)/(n + 1) → Σ a_n = a
          const a = r.nonzero(-6, 6);
          let b = r.int(-5, 5);
          if (b === a) b = a === 5 ? 4 : a + 1;
          const S = `\\frac{${polyTex([a, b], 'n')}}{n + 1}`;
          return {
            prompt: {
              en: `For every natural number ${m('n')}, ${m(`\\sum_{k=1}^{n} a_{k} = ${S}`)}. Find ${m('\\sum_{n=1}^{\\infty} a_{n}')}.`,
              ko: `수열 ${m('\\{a_{n}\\}')}이 모든 자연수 ${m('n')}에 대하여 ${m(`\\sum_{k=1}^{n} a_{k} = ${S}`)}를 만족시킬 때, ${m('\\sum_{n=1}^{\\infty} a_{n}')}의 값은?`,
            },
            value: a,
            plot: seqPlot(`(${a}n+${br(b)})/(n+1)`, 20, 'S'),
            solution: {
              en: [`The series is the limit of the partial sums.`, `${m(`\\lim_{n \\to \\infty} ${S} = ${a}`)}.`],
              ko: [`급수의 합은 부분합의 극한이다`, m(`\\lim_{n \\to \\infty} ${S} = ${a}`)],
            },
          };
        },
      ]),
  },
};

// ======================================================================
// Exam (3 points)
// ======================================================================
export const EXAM_C2: Record<string, ExamTemplate> = {
  'exam-geo-series': {
    unit: 'calc2',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          const k = r.int(2, 5);
          const v = r.int(1, 9);
          const a = (k - 1) * v;
          const s = `\\sum_{n=1}^{\\infty} \\frac{${a}}{${k}^{n}}`;
          return {
            prompt: { en: `Find ${m(s)}.`, ko: `${m(s)}의 값은?` },
            value: v,
            plot: seqPlot(`${v}*(1-(1/${k})^n)`, 12, 'S'),
            solution: {
              en: [`A geometric series with first term ${m(frac(a, k))} and ratio ${m(frac(1, k))}.`, `${m(`\\frac{${frac(a, k)}}{1 - ${frac(1, k)}} = ${v}`)}.`],
              ko: [`첫째항 ${m(frac(a, k))}, 공비 ${m(frac(1, k))}인 등비급수`, m(`\\frac{${frac(a, k)}}{1 - ${frac(1, k)}} = ${v}`)],
            },
          };
        },
        () => {
          // Σ ((x − c)/k)^n converges for |x − c| < k: 2k − 1 integers
          const [c, k] = [r.int(-3, 5), r.int(2, 6)];
          const s = `\\sum_{n=1}^{\\infty} \\left(\\frac{${minus('x', c)}}{${k}}\\right)^{n}`;
          const value = 2 * k - 1;
          return {
            prompt: { en: `For how many integers ${m('x')} does ${m(s)} converge?`, ko: `등비급수 ${m(s)}가 수렴하도록 하는 정수 ${m('x')}의 개수는?` },
            value,
            solution: {
              en: [`A geometric series converges exactly when the ratio is between ${m('-1')} and ${m('1')}: ${m(`-1 < \\frac{${minus('x', c)}}{${k}} < 1`)}.`, `${m(`${c - k} < x < ${c + k}`)}: ${m(String(value))} integers.`],
              ko: [`등비급수는 공비가 ${m('-1')}보다 크고 ${m('1')}보다 작을 때 수렴하므로 ${m(`-1 < \\frac{${minus('x', c)}}{${k}} < 1`)}`, `${m(`${c - k} < x < ${c + k}`)}이므로 정수 ${m('x')}의 개수는 ${m(String(value))}`],
            },
          };
        },
        () => {
          // first term from the sum: a/(1 − 1/k) = S
          const [k, v] = [r.int(2, 5), r.int(1, 8)];
          const a = v * (k - 1);
          const S = v * k;
          return {
            prompt: {
              en: `A geometric series with ratio ${m(frac(1, k))} has sum ${m(String(S))}. Find its first term.`,
              ko: `공비가 ${m(frac(1, k))}인 등비급수의 합이 ${m(String(S))}일 때, 첫째항은?`,
            },
            value: a,
            plot: seqPlot(`${S}*(1-(1/${k})^n)`, 12, 'S'),
            solution: same(`${m(`\\frac{a}{1 - ${frac(1, k)}} = ${S}`)}`, `${m(`a = ${S} \\times ${frac(k - 1, k)} = ${a}`)}`),
          };
        },
      ]),
  },
  'exam-c2-substitution': {
    unit: 'calc2',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          // ∫₀^{ln k} c·eˣ(eˣ + d) dx with t = eˣ: c[(t + d)²/2] from 1 to k
          const k = r.int(2, 5);
          const d = r.nonzero(-2, 4);
          const c = k % 2 === 0 ? 2 : r.pick([1, 2] as const);
          const value = (c * ((k + d) ** 2 - (1 + d) ** 2)) / 2;
          const body = `${lead(c)}e^{x}(e^{x}${tail(d)})`;
          return {
            prompt: { en: `Find ${m(`\\int_{0}^{\\ln ${k}} ${body}\\,dx`)}.`, ko: `${m(`\\int_{0}^{\\ln ${k}} ${body}\\,dx`)}의 값은?` },
            value,
            solution: {
              en: [`Let ${m('t = e^{x}')}: ${m('dt = e^{x}dx')}, and ${m('t')} runs from ${m('1')} to ${m(String(k))}.`, `${m(`\\int_{1}^{${k}} ${lead(c)}(t${tail(d)})\\,dt = ${c === 2 ? '' : frac(c, 2)}\\left[(t${tail(d)})^{2}\\right]_{1}^{${k}} = ${value}`)}.`],
              ko: [`${m('t = e^{x}')}로 놓으면 ${m('dt = e^{x}dx')}이고 ${m('t')}는 ${m('1')}부터 ${m(String(k))}까지`, m(`\\int_{1}^{${k}} ${lead(c)}(t${tail(d)})\\,dt = ${c === 2 ? '' : frac(c, 2)}\\left[(t${tail(d)})^{2}\\right]_{1}^{${k}} = ${value}`)],
            },
          };
        },
        () => {
          // ∫₀ᵃ 2x(x² + c) dx with t = x² + c
          for (;;) {
            const [a, c] = [r.int(1, 3), r.int(-2, 3)];
            const value = ((a * a + c) ** 2 - c * c) / 2;
            if (!Number.isInteger(value) || value === 0) continue;
            const inner = `x^{2}${tail(c)}`;
            return {
              prompt: { en: `Find ${m(`\\int_{0}^{${a}} 2x(${inner})\\,dx`)}.`, ko: `${m(`\\int_{0}^{${a}} 2x(${inner})\\,dx`)}의 값은?` },
              value,
              solution: {
                en: [`Let ${m(`t = ${inner}`)}: ${m('dt = 2x\\,dx')}, and ${m('t')} runs from ${m(String(c))} to ${m(String(a * a + c))}.`, `${m(`\\int_{${c}}^{${a * a + c}} t\\,dt = \\left[\\frac{t^{2}}{2}\\right]_{${c}}^{${a * a + c}} = ${value}`)}.`],
                ko: [`${m(`t = ${inner}`)}로 놓으면 ${m('dt = 2x\\,dx')}이고 ${m('t')}는 ${m(String(c))}부터 ${m(String(a * a + c))}까지`, m(`\\int_{${c}}^{${a * a + c}} t\\,dt = \\left[\\frac{t^{2}}{2}\\right]_{${c}}^{${a * a + c}} = ${value}`)],
              },
            };
          }
        },
        () => {
          // ∫₀^{π/2} (a sin x + b) cos x dx with t = sin x: a/2 + b
          const [h, b] = [r.nonzero(-4, 4), r.nonzero(-5, 5)];
          const a = 2 * h;
          const value = h + b;
          const body = `(${lead(a)}\\sin x${tail(b)})\\cos x`;
          return {
            prompt: { en: `Find ${m(`\\int_{0}^{\\frac{\\pi}{2}} ${body}\\,dx`)}.`, ko: `${m(`\\int_{0}^{\\frac{\\pi}{2}} ${body}\\,dx`)}의 값은?` },
            value,
            solution: {
              en: [`Let ${m('t = \\sin x')}: ${m('dt = \\cos x\\,dx')}, and ${m('t')} runs from ${m('0')} to ${m('1')}.`, `${m(`\\int_{0}^{1} (${coef(a, 't')}${tail(b)})\\,dt = ${h} ${plus(b)} = ${value}`)}.`],
              ko: [`${m('t = \\sin x')}로 놓으면 ${m('dt = \\cos x\\,dx')}이고 ${m('t')}는 ${m('0')}부터 ${m('1')}까지`, m(`\\int_{0}^{1} (${coef(a, 't')}${tail(b)})\\,dt = ${h} ${plus(b)} = ${value}`)],
            },
          };
        },
      ]),
  },
  'exam-c2-parts': {
    unit: 'calc2',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          // ∫₀^{kπ} x sin x dx = (−1)^(k+1) kπ
          const k = r.int(1, 4);
          const value = (k % 2 === 1 ? 1 : -1) * k;
          const top = k === 1 ? '\\pi' : `${k}\\pi`;
          return {
            prompt: {
              en: `${m(`\\int_{0}^{${top}} x\\sin x\\,dx = a\\pi`)}. Find ${m('a')}.`,
              ko: `${m(`\\int_{0}^{${top}} x\\sin x\\,dx = a\\pi`)}일 때, 상수 ${m('a')}의 값은?`,
            },
            value,
            solution: {
              en: [`By parts, ${m('\\int x\\sin x\\,dx = -x\\cos x + \\sin x + C')}.`, `${m(`\\left[-x\\cos x + \\sin x\\right]_{0}^{${top}} = -${top}\\cos ${top} = ${value === 1 ? '' : value === -1 ? '-' : value}\\pi`)}: ${m(`a = ${value}`)}.`],
              ko: [`부분적분법에 의하여 ${m('\\int x\\sin x\\,dx = -x\\cos x + \\sin x + C')}`, `${m(`\\left[-x\\cos x + \\sin x\\right]_{0}^{${top}} = -${top}\\cos ${top} = ${value === 1 ? '' : value === -1 ? '-' : value}\\pi`)}이므로 ${m(`a = ${value}`)}`],
            },
          };
        },
        () => {
          // ∫₁^{e^k} ln x dx = (k − 1)e^k + 1 = a e^k + b: a + b = k
          const k = r.int(2, 6);
          return {
            prompt: {
              en: `${m(`\\int_{1}^{e^{${k}}} \\ln x\\,dx = ae^{${k}} + b`)} for rational numbers ${m('a, b')}. Find ${m('a + b')}.`,
              ko: `${m(`\\int_{1}^{e^{${k}}} \\ln x\\,dx = ae^{${k}} + b`)}일 때, ${m('a + b')}의 값은? (단, ${m('a, b')}는 유리수이다.)`,
            },
            value: k,
            solution: {
              en: [`By parts, ${m('\\int \\ln x\\,dx = x\\ln x - x + C')}.`, `${m(`\\left[x\\ln x - x\\right]_{1}^{e^{${k}}} = ${k}e^{${k}} - e^{${k}} + 1 = ${lead(k - 1)}e^{${k}} + 1`)}, so ${m(`a + b = ${k - 1} + 1 = ${k}`)}.`],
              ko: [`부분적분법에 의하여 ${m('\\int \\ln x\\,dx = x\\ln x - x + C')}`, `${m(`\\left[x\\ln x - x\\right]_{1}^{e^{${k}}} = ${k}e^{${k}} - e^{${k}} + 1 = ${lead(k - 1)}e^{${k}} + 1`)}이므로 ${m(`a + b = ${k - 1} + 1 = ${k}`)}`],
            },
          };
        },
        () => {
          // ∫₀^π c·x cos x dx = −2c
          const c = r.nonzero(-5, 5);
          const value = -2 * c;
          const body = `${lead(c)}x\\cos x`;
          return {
            prompt: { en: `Find ${m(`\\int_{0}^{\\pi} ${body}\\,dx`)}.`, ko: `${m(`\\int_{0}^{\\pi} ${body}\\,dx`)}의 값은?` },
            value,
            solution: {
              en: [`By parts, ${m('\\int x\\cos x\\,dx = x\\sin x + \\cos x + C')}.`, `${m(`${br(c)} \\times \\left[x\\sin x + \\cos x\\right]_{0}^{\\pi} = ${br(c)} \\times (-1 - 1) = ${value}`)}.`],
              ko: [`부분적분법에 의하여 ${m('\\int x\\cos x\\,dx = x\\sin x + \\cos x + C')}`, m(`${br(c)} \\times \\left[x\\sin x + \\cos x\\right]_{0}^{\\pi} = ${br(c)} \\times (-1 - 1) = ${value}`)],
            },
          };
        },
      ]),
  },
  'exam-c2-implicit': {
    unit: 'calc2',
    points: 3,
    make: (r) => {
      // x² + axy + y² = C through (p, q): dy/dx = −(2x + ay)/(ax + 2y)
      for (;;) {
        const [a, p, q] = [r.pick([-3, -1, 1, 3] as const), r.nonzero(-3, 3), r.nonzero(-3, 3)];
        const den = a * p + 2 * q;
        const num = -(2 * p + a * q);
        if (den === 0 || num % den !== 0) continue;
        const slope = num / den;
        const C = p * p + a * p * q + q * q;
        if (C <= 0) continue;
        const curve = `x^{2} ${a < 0 ? '-' : '+'} ${coef(Math.abs(a), 'xy')} + y^{2} = ${C}`;
        const diff = {
          en: `Differentiate in ${m('x')}: ${m(`2x ${a < 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}\\left(y + x\\frac{dy}{dx}\\right) + 2y\\frac{dy}{dx} = 0`)}, so ${m(`\\frac{dy}{dx} = -\\frac{2x ${a < 0 ? '-' : '+'} ${coef(Math.abs(a), 'y')}}{${coef(a, 'x')} + 2y}`)}.`,
          ko: `양변을 ${m('x')}에 대하여 미분하면 ${m(`2x ${a < 0 ? '-' : '+'} ${Math.abs(a) === 1 ? '' : Math.abs(a)}\\left(y + x\\frac{dy}{dx}\\right) + 2y\\frac{dy}{dx} = 0`)}이므로 ${m(`\\frac{dy}{dx} = -\\frac{2x ${a < 0 ? '-' : '+'} ${coef(Math.abs(a), 'y')}}{${coef(a, 'x')} + 2y}`)}`,
        };
        const at = `\\frac{dy}{dx} = -\\frac{${2 * p} ${plus(a * q)}}{${a * p} ${plus(2 * q)}} = ${slope}`;
        return forms(r, [
          () => ({
            prompt: {
              en: `Find the slope of the tangent to the curve ${m(curve)} at ${m(`(${p}, ${q})`)}.`,
              ko: `곡선 ${m(curve)} 위의 점 ${m(`(${p}, ${q})`)}에서의 접선의 기울기는?`,
            },
            value: slope,
            solution: { en: [diff.en, `At ${m(`(${p}, ${q})`)}: ${m(at)}.`], ko: [diff.ko, `점 ${m(`(${p}, ${q})`)}에서 ${m(at)}`] },
          }),
          () => {
            const value = q - slope * p;
            return {
              prompt: {
                en: `The tangent to the curve ${m(curve)} at ${m(`(${p}, ${q})`)} meets the y-axis at ${m('(0, k)')}. Find ${m('k')}.`,
                ko: `곡선 ${m(curve)} 위의 점 ${m(`(${p}, ${q})`)}에서의 접선의 ${m('y')}절편을 ${m('k')}라 할 때, ${m('k')}의 값은?`,
              },
              value,
              solution: {
                en: [diff.en, `At ${m(`(${p}, ${q})`)}: ${m(at)}.`, `${m(line(slope, p, q))} at ${m('x = 0')}: ${m(`k = ${value}`)}.`],
                ko: [diff.ko, `점 ${m(`(${p}, ${q})`)}에서 ${m(at)}`, `접선 ${m(line(slope, p, q))}에 ${m('x = 0')}을 대입하면 ${m(`k = ${value}`)}`],
              },
            };
          },
          () => {
            // the constant is unknown: the point fixes it
            return {
              prompt: {
                en: `The curve ${m(`x^{2} ${a < 0 ? '-' : '+'} ${coef(Math.abs(a), 'xy')} + y^{2} = k`)} passes through ${m(`(${p}, ${q})`)}. Find ${m('k')} plus the slope of the tangent there.`,
                ko: `곡선 ${m(`x^{2} ${a < 0 ? '-' : '+'} ${coef(Math.abs(a), 'xy')} + y^{2} = k`)}가 점 ${m(`(${p}, ${q})`)}를 지날 때, 상수 ${m('k')}와 이 점에서의 접선의 기울기의 합은?`,
              },
              value: C + slope,
              solution: {
                en: [`${m(`k = ${p * p} ${plus(a * p * q)} ${plus(q * q)} = ${C}`)}.`, diff.en, `${m(at)}; the sum is ${m(slope === 0 ? String(C) : `${C} ${plus(slope)} = ${C + slope}`)}.`],
                ko: [`${m(`k = ${p * p} ${plus(a * p * q)} ${plus(q * q)} = ${C}`)}`, diff.ko, `${m(at)}이므로 합은 ${m(slope === 0 ? String(C) : `${C} ${plus(slope)} = ${C + slope}`)}`],
              },
            };
          },
        ]);
      }
    },
  },
  'exam-c2-addition': {
    unit: 'calc2',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          // tan(α ± β) with whole-number tangents
          for (;;) {
            const [a, b] = [r.nonzero(-6, 6), r.nonzero(-6, 6)];
            const sum = r.int(0, 1) === 1;
            const num = sum ? a + b : a - b;
            const den = sum ? 1 - a * b : 1 + a * b;
            if (den === 0 || num % den !== 0 || num === 0) continue;
            const value = num / den;
            const ask = `\\tan(\\alpha ${sum ? '+' : '-'} \\beta)`;
            return {
              prompt: {
                en: `${m(`\\tan\\alpha = ${a}`)} and ${m(`\\tan\\beta = ${b}`)}. Find ${m(ask)}.`,
                ko: `${m(`\\tan\\alpha = ${a}`)}, ${m(`\\tan\\beta = ${b}`)}일 때, ${m(ask)}의 값은?`,
              },
              value,
              solution: same(`${m(`${ask} = \\frac{\\tan\\alpha ${sum ? '+' : '-'} \\tan\\beta}{1 ${sum ? '-' : '+'} \\tan\\alpha\\tan\\beta}`)}`, `${m(`\\frac{${a} ${sum ? plus(b) : plus(-b)}}{1 ${sum ? plus(-a * b) : plus(a * b)}} = ${value}`)}`),
            };
          }
        },
        () => {
          // acute α, β from right triangles: h₁h₂ sin(α + β) = y₁x₂ + x₁y₂
          const [x1, y1, h1] = r.pick(TRIPLES);
          const [x2, y2, h2] = r.pick(TRIPLES);
          const value = y1 * x2 + x1 * y2;
          return {
            prompt: {
              en: `Acute angles ${m('\\alpha, \\beta')} have ${m(`\\sin\\alpha = ${frac(y1, h1)}`)} and ${m(`\\cos\\beta = ${frac(x2, h2)}`)}. Find ${m(`${h1 * h2}\\sin(\\alpha + \\beta)`)}.`,
              ko: `${m('0 < \\alpha < \\frac{\\pi}{2}')}, ${m('0 < \\beta < \\frac{\\pi}{2}')}이고 ${m(`\\sin\\alpha = ${frac(y1, h1)}`)}, ${m(`\\cos\\beta = ${frac(x2, h2)}`)}일 때, ${m(`${h1 * h2}\\sin(\\alpha + \\beta)`)}의 값은?`,
            },
            value,
            solution: {
              en: [`${m(`\\cos\\alpha = ${frac(x1, h1)}`)}, ${m(`\\sin\\beta = ${frac(y2, h2)}`)}.`, `${m(`\\sin(\\alpha + \\beta) = \\sin\\alpha\\cos\\beta + \\cos\\alpha\\sin\\beta = \\frac{${y1 * x2} + ${x1 * y2}}{${h1 * h2}}`)}, so the answer is ${m(String(value))}.`],
              ko: [`${m(`\\cos\\alpha = ${frac(x1, h1)}`)}, ${m(`\\sin\\beta = ${frac(y2, h2)}`)}`, `${m(`\\sin(\\alpha + \\beta) = \\sin\\alpha\\cos\\beta + \\cos\\alpha\\sin\\beta = \\frac{${y1 * x2} + ${x1 * y2}}{${h1 * h2}}`)}이므로 구하는 값은 ${m(String(value))}`],
            },
          };
        },
        () => {
          const [x1, y1, h1] = r.pick(TRIPLES);
          const [x2, y2, h2] = r.pick(TRIPLES);
          const value = x1 * x2 + y1 * y2;
          return {
            prompt: {
              en: `Acute angles ${m('\\alpha, \\beta')} have ${m(`\\cos\\alpha = ${frac(x1, h1)}`)} and ${m(`\\sin\\beta = ${frac(y2, h2)}`)}. Find ${m(`${h1 * h2}\\cos(\\alpha - \\beta)`)}.`,
              ko: `${m('0 < \\alpha < \\frac{\\pi}{2}')}, ${m('0 < \\beta < \\frac{\\pi}{2}')}이고 ${m(`\\cos\\alpha = ${frac(x1, h1)}`)}, ${m(`\\sin\\beta = ${frac(y2, h2)}`)}일 때, ${m(`${h1 * h2}\\cos(\\alpha - \\beta)`)}의 값은?`,
            },
            value,
            solution: {
              en: [`${m(`\\sin\\alpha = ${frac(y1, h1)}`)}, ${m(`\\cos\\beta = ${frac(x2, h2)}`)}.`, `${m(`\\cos(\\alpha - \\beta) = \\cos\\alpha\\cos\\beta + \\sin\\alpha\\sin\\beta = \\frac{${x1 * x2} + ${y1 * y2}}{${h1 * h2}}`)}, so the answer is ${m(String(value))}.`],
              ko: [`${m(`\\sin\\alpha = ${frac(y1, h1)}`)}, ${m(`\\cos\\beta = ${frac(x2, h2)}`)}`, `${m(`\\cos(\\alpha - \\beta) = \\cos\\alpha\\cos\\beta + \\sin\\alpha\\sin\\beta = \\frac{${x1 * x2} + ${y1 * y2}}{${h1 * h2}}`)}이므로 구하는 값은 ${m(String(value))}`],
            },
          };
        },
      ]),
  },
  'exam-c2-tangent': {
    unit: 'calc2',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          // y = ln(x − a) + b at x = a + 1: slope 1, point (a + 1, b)
          const [a, b] = [r.int(-3, 3), r.int(-4, 4)];
          const value = b - a - 1;
          const curve = `y = ${a === 0 ? '\\ln x' : `\\ln(${minus('x', a)})`}${tail(b)}`;
          return {
            prompt: {
              en: `Find the y-intercept of the tangent to the curve ${m(curve)} at the point where ${m(`x = ${a + 1}`)}.`,
              ko: `곡선 ${m(curve)} 위의 ${m(`x = ${a + 1}`)}인 점에서의 접선의 ${m('y')}절편은?`,
            },
            value,
            solution: {
              en: [`The point is ${m(`(${a + 1}, ${b})`)}, and ${m(`y' = \\frac{1}{${minus('x', a)}} = 1`)} there.`, `${m(`y = x${tail(value)}`)}: the y-intercept is ${m(String(value))}.`],
              ko: [`접점은 ${m(`(${a + 1}, ${b})`)}이고, 이 점에서 ${m(`y' = \\frac{1}{${minus('x', a)}} = 1`)}`, `접선 ${m(`y = x${tail(value)}`)}의 ${m('y')}절편은 ${m(String(value))}`],
            },
          };
        },
        () => {
          // y = k e^(x − a) at x = a: slope k, point (a, k)
          const [k, a] = [r.nonzero(-4, 4), r.int(-3, 3)];
          const value = k - k * a;
          const curve = `y = ${lead(k)}e^{${minus('x', a)}}`;
          return {
            prompt: {
              en: `Find the y-intercept of the tangent to the curve ${m(curve)} at the point where ${m(`x = ${a}`)}.`,
              ko: `곡선 ${m(curve)} 위의 ${m(`x = ${a}`)}인 점에서의 접선의 ${m('y')}절편은?`,
            },
            value,
            solution: {
              en: [`The point is ${m(`(${a}, ${k})`)}, and ${m(`y' = ${lead(k)}e^{${minus('x', a)}} = ${k}`)} there.`, `${m(line(k, a, k))}: the y-intercept is ${m(String(value))}.`],
              ko: [`접점은 ${m(`(${a}, ${k})`)}이고, 이 점에서 ${m(`y' = ${lead(k)}e^{${minus('x', a)}} = ${k}`)}`, `접선 ${m(line(k, a, k))}의 ${m('y')}절편은 ${m(String(value))}`],
            },
          };
        },
        () => {
          // y = x e^x + c at x = 0: slope 1, point (0, c); asked where the tangent meets the x-axis
          const c = r.nonzero(-6, 6);
          const value = -c;
          const curve = `y = xe^{x}${tail(c)}`;
          return {
            prompt: {
              en: `The tangent to the curve ${m(curve)} at ${m(`(0, ${c})`)} meets the x-axis at ${m('(k, 0)')}. Find ${m('k')}.`,
              ko: `곡선 ${m(curve)} 위의 점 ${m(`(0, ${c})`)}에서의 접선이 ${m('x')}축과 만나는 점의 ${m('x')}좌표는?`,
            },
            value,
            solution: {
              en: [`${m("y' = (x + 1)e^{x}")}, which is ${m('1')} at ${m('x = 0')}.`, `${m(`y = x${tail(c)}`)} meets the x-axis at ${m(`x = ${value}`)}.`],
              ko: [`${m("y' = (x + 1)e^{x}")}이므로 ${m('x = 0')}에서의 기울기는 ${m('1')}`, `접선 ${m(`y = x${tail(c)}`)}가 ${m('x')}축과 만나는 점의 ${m('x')}좌표는 ${m(String(value))}`],
            },
          };
        },
      ]),
  },
};
