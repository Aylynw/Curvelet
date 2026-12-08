/**
 * 대수 (algebra) and 미적분Ⅰ (calculus) problems that ask in several ways:
 * the basic and advanced templates each pick one of three or four
 * question forms, and the exam set adds the 평가원 problem types the other
 * files did not have (n-th roots, a triangle's area, exponential functions
 * on a closed interval, the greatest value on an interval, the product
 * rule with given values, integrals of |f|, and functions defined by an
 * integral). As everywhere, the answer's ingredients come first.
 */
import { br, forms, frac, gcdInt, m, minus, plus, polyCalc, polyTex, same, seqPlot, withPlot, type ExamTemplate } from './exam';
import { diffMark } from './links';

/** c·x as a coefficient in front of a letter: 3x, -x, x */
const coef = (c: number, v: string) => (c === 1 ? v : c === -1 ? `-${v}` : `${c}${v}`);
/** "+ 3" after a term, or nothing for 0 */
const tail = (c: number) => (c === 0 ? '' : ` ${plus(c)}`);
/** right triangles with whole sides: legs a, b and hypotenuse c */
const TRIPLES = [
  [3, 4, 5],
  [4, 3, 5],
  [5, 12, 13],
  [12, 5, 13],
  [8, 15, 17],
  [15, 8, 17],
] as const;
/** the tangent line y = s(x − a) + f(a), written without 1( or 0( */
const tangentTex = (s: number, a: number, fa: number) => (s === 0 ? `y = ${fa}` : `y = ${s === 1 ? '' : s === -1 ? '-' : s}(${minus('x', a)})${tail(fa)}`);
/** a factor x − a for a product: x, (x - 2) */
const factor = (v: string, a: number) => (a === 0 ? v : `(${minus(v, a)})`);
const cases = (left: string, right: string, a: number) => `\\begin{cases} ${left} & (x < ${a}) \\\\ ${right} & (x \\ge ${a}) \\end{cases}`;

// ======================================================================
// Basic: one idea, asked in several ways
// ======================================================================
export const BASIC_ALG_CALC: Record<string, ExamTemplate> = {
  // ---------------- 수학Ⅰ
  'basic-alg-power': {
    unit: 'algebra',
    points: 2,
    make: (r) =>
      forms(r, [
        () => {
          const n = r.pick([2, 3] as const);
          const c = r.pick(n === 2 ? [2, 3, 5] : [2, 3]);
          let k = r.int(1, n === 2 ? 5 : 4);
          if (gcdInt(k, n) !== 1) k += 1;
          while (c ** k > 999) k -= n;
          const base = c ** n;
          const value = c ** k;
          return {
            prompt: { en: `Find ${m(`${base}^{\\frac{${k}}{${n}}}`)}.`, ko: `${m(`${base}^{\\frac{${k}}{${n}}}`)}의 값은?` },
            value,
            solution: {
              en: [`${m(`${base} = ${c}^{${n}}`)}, so ${m(`${base}^{\\frac{${k}}{${n}}} = ${c}^{${n} \\times \\frac{${k}}{${n}}} = ${c}^{${k}} = ${value}`)}.`],
              ko: [`${m(`${base} = ${c}^{${n}}`)}이므로 ${m(`${base}^{\\frac{${k}}{${n}}} = ${c}^{${n} \\times \\frac{${k}}{${n}}} = ${c}^{${k}} = ${value}`)}`],
            },
          };
        },
        () => {
          // ⁿ√(c^a) × c^(b/n) = c^((a + b)/n)
          const n = r.pick([2, 3] as const);
          const c = r.pick([2, 3] as const);
          const s = r.int(2, c === 2 ? 6 : 4);
          let a = r.int(1, n * s - 1);
          if (a % n === 0) a += 1;
          const b = n * s - a;
          const root = n === 2 ? `\\sqrt{${c}^{${a}}}` : `\\sqrt[3]{${c}^{${a}}}`;
          const expr = `${root} \\times ${c}^{\\frac{${b}}{${n}}}`;
          const value = c ** s;
          return {
            prompt: { en: `Find ${m(expr)}.`, ko: `${m(expr)}의 값은?` },
            value,
            solution: same(`${m(`${root} = ${c}^{\\frac{${a}}{${n}}}`)}`, `${m(`${c}^{\\frac{${a}}{${n}} + \\frac{${b}}{${n}}} = ${c}^{${s}} = ${value}`)}`),
          };
        },
        () => {
          // b^x = k, so (b^j)^x = k^j
          const base = r.pick([2, 3] as const);
          const k = r.int(2, base === 2 ? 9 : 6);
          const j = k ** 3 > 999 ? 2 : r.pick([2, 3] as const);
          const big = base ** j;
          const value = k ** j;
          return {
            prompt: {
              en: `A real number ${m('x')} satisfies ${m(`${base}^{x} = ${k}`)}. Find ${m(`${big}^{x}`)}.`,
              ko: `실수 ${m('x')}가 ${m(`${base}^{x} = ${k}`)}를 만족시킬 때, ${m(`${big}^{x}`)}의 값은?`,
            },
            value,
            solution: same(`${m(`${big}^{x} = \\left(${base}^{${j}}\\right)^{x} = \\left(${base}^{x}\\right)^{${j}} = ${k}^{${j}} = ${value}`)}`),
          };
        },
      ]),
  },
  'basic-alg-log': {
    unit: 'algebra',
    points: 2,
    make: (r) => {
      const b = r.pick([2, 3, 5] as const);
      const p = r.pick(b === 2 ? [3, 5, 6, 7, 10] : b === 3 ? [2, 4, 5, 6] : [2, 3, 4, 6]);
      return forms(r, [
        () => {
          const k = r.int(2, b === 2 ? 6 : 3);
          const second = frac(b ** k, p);
          return {
            prompt: { en: `Find ${m(`\\log_{${b}} ${p} + \\log_{${b}} ${second}`)}.`, ko: `${m(`\\log_{${b}} ${p} + \\log_{${b}} ${second}`)}의 값은?` },
            value: k,
            solution: {
              en: [`The sum of logs is the log of the product: ${m(`\\log_{${b}} \\left(${p} \\times ${second}\\right) = \\log_{${b}} ${b ** k} = ${k}`)}.`],
              ko: [`로그의 합은 곱의 로그이므로 ${m(`\\log_{${b}} \\left(${p} \\times ${second}\\right) = \\log_{${b}} ${b ** k} = ${k}`)}`],
            },
          };
        },
        () => {
          const k = r.int(1, b === 2 ? 5 : 3);
          const expr = `\\log_{${b}} ${p * b ** k} - \\log_{${b}} ${p}`;
          return {
            prompt: { en: `Find ${m(expr)}.`, ko: `${m(expr)}의 값은?` },
            value: k,
            solution: {
              en: [`The difference of logs is the log of the quotient: ${m(`\\log_{${b}} \\frac{${p * b ** k}}{${p}} = \\log_{${b}} ${b ** k} = ${k}`)}.`],
              ko: [`로그의 차는 몫의 로그이므로 ${m(`\\log_{${b}} \\frac{${p * b ** k}}{${p}} = \\log_{${b}} ${b ** k} = ${k}`)}`],
            },
          };
        },
        () => {
          const k = r.int(2, b === 2 ? 6 : 4);
          const expr = `\\log_{${b}} ${p} \\times \\log_{${p}} ${b ** k}`;
          return {
            prompt: { en: `Find ${m(expr)}.`, ko: `${m(expr)}의 값은?` },
            value: k,
            solution: {
              en: [`Change the base: ${m(`\\frac{\\log ${p}}{\\log ${b}} \\times \\frac{\\log ${b ** k}}{\\log ${p}} = \\log_{${b}} ${b ** k} = ${k}`)}.`],
              ko: [`밑을 바꾸면 ${m(`\\frac{\\log ${p}}{\\log ${b}} \\times \\frac{\\log ${b ** k}}{\\log ${p}} = \\log_{${b}} ${b ** k} = ${k}`)}`],
            },
          };
        },
        () => {
          const expr = `${b}^{2\\log_{${b}} ${p}}`;
          return {
            prompt: { en: `Find ${m(expr)}.`, ko: `${m(expr)}의 값은?` },
            value: p * p,
            solution: same(`${m(`${expr} = \\left(${b}^{\\log_{${b}} ${p}}\\right)^{2} = ${p}^{2} = ${p * p}`)}`),
          };
        },
      ]);
    },
  },
  'basic-alg-arithmetic': {
    unit: 'algebra',
    points: 2,
    make: (r) => {
      const [a, d] = [r.int(-9, 9), r.nonzero(-5, 5)];
      const at = (n: number) => a + (n - 1) * d;
      const seq = m('\\{a_{n}\\}');
      return withPlot(forms(r, [
        () => {
          const n = r.int(5, 15);
          const value = at(n);
          return {
            prompt: {
              en: `An arithmetic sequence has ${m(`a_{1} = ${a}`)} and common difference ${m(String(d))}. Find ${m(`a_{${n}}`)}.`,
              ko: `첫째항이 ${m(String(a))}이고 공차가 ${m(String(d))}인 등차수열 ${seq}에 대하여 ${m(`a_{${n}}`)}의 값은?`,
            },
            value,
            solution: {
              en: [`${m('a_{n} = a_{1} + (n - 1)d')}, so ${m(`a_{${n}} = ${a} + ${n - 1} \\times (${d}) = ${value}`)}.`],
              ko: [`${m('a_{n} = a_{1} + (n - 1)d')}이므로 ${m(`a_{${n}} = ${a} + ${n - 1} \\times (${d}) = ${value}`)}`],
            },
          };
        },
        () => {
          const i = r.int(2, 4);
          const j = i + r.int(2, 4);
          const n = j + r.int(2, 6);
          const value = at(n);
          return {
            prompt: {
              en: `An arithmetic sequence ${seq} has ${m(`a_{${i}} = ${at(i)}`)} and ${m(`a_{${j}} = ${at(j)}`)}. Find ${m(`a_{${n}}`)}.`,
              ko: `등차수열 ${seq}에 대하여 ${m(`a_{${i}} = ${at(i)}`)}, ${m(`a_{${j}} = ${at(j)}`)}일 때, ${m(`a_{${n}}`)}의 값은?`,
            },
            value,
            solution: {
              en: [`${m(`a_{${j}} - a_{${i}} = ${j - i}d = ${at(j) - at(i)}`)}, so ${m(`d = ${d}`)}.`, `${m(`a_{${n}} = a_{${j}} + ${n - j}d = ${at(j)} ${plus((n - j) * d)} = ${value}`)}.`],
              ko: [`${m(`a_{${j}} - a_{${i}} = ${j - i}d = ${at(j) - at(i)}`)}이므로 공차 ${m(`d = ${d}`)}`, `${m(`a_{${n}} = a_{${j}} + ${n - j}d = ${at(j)} ${plus((n - j) * d)} = ${value}`)}`],
            },
          };
        },
        () => {
          const n = r.int(5, 10);
          const value = (n * (2 * a + (n - 1) * d)) / 2;
          return {
            prompt: {
              en: `An arithmetic sequence has first term ${m(String(a))} and common difference ${m(String(d))}. Find the sum of its first ${m(String(n))} terms.`,
              ko: `첫째항이 ${m(String(a))}이고 공차가 ${m(String(d))}인 등차수열의 첫째항부터 제${m(String(n))}항까지의 합은?`,
            },
            value,
            solution: {
              en: [`${m(`S_{n} = \\frac{n\\{2a_{1} + (n - 1)d\\}}{2}`)}.`, `${m(`S_{${n}} = \\frac{${n} \\times \\{${2 * a} ${plus((n - 1) * d)}\\}}{2} = ${value}`)}.`],
              ko: [`${m(`S_{n} = \\frac{n\\{2a_{1} + (n - 1)d\\}}{2}`)}`, `${m(`S_{${n}} = \\frac{${n} \\times \\{${2 * a} ${plus((n - 1) * d)}\\}}{2} = ${value}`)}`],
            },
          };
        },
        () => {
          const c = r.int(4, 8);
          const t = r.int(1, 3);
          const value = at(c);
          const sum = at(c - t) + at(c + t);
          return {
            prompt: {
              en: `An arithmetic sequence ${seq} has ${m(`a_{${c - t}} + a_{${c + t}} = ${sum}`)}. Find ${m(`a_{${c}}`)}.`,
              ko: `등차수열 ${seq}에 대하여 ${m(`a_{${c - t}} + a_{${c + t}} = ${sum}`)}일 때, ${m(`a_{${c}}`)}의 값은?`,
            },
            value,
            solution: {
              en: [`${m(`a_{${c}}`)} is halfway between ${m(`a_{${c - t}}`)} and ${m(`a_{${c + t}}`)}: ${m(`a_{${c - t}} + a_{${c + t}} = 2a_{${c}}`)}.`, `${m(`a_{${c}} = \\frac{${sum}}{2} = ${value}`)}.`],
              ko: [`${m(`a_{${c}}`)}는 ${m(`a_{${c - t}}`)}와 ${m(`a_{${c + t}}`)}의 등차중항이므로 ${m(`a_{${c - t}} + a_{${c + t}} = 2a_{${c}}`)}`, `${m(`a_{${c}} = \\frac{${sum}}{2} = ${value}`)}`],
            },
          };
        },
      ]), seqPlot(`${a}+(n-1)*${br(d)}`, 15));
    },
  },
  'basic-alg-trig': {
    unit: 'algebra',
    points: 2,
    make: (r) =>
      forms(r, [
        () => {
          // values in halves: sin π/6 = 1/2 is 1
          const ANGLES = [
            ['\\sin\\frac{\\pi}{6}', 1],
            ['\\cos\\frac{\\pi}{3}', 1],
            ['\\cos\\frac{2}{3}\\pi', -1],
            ['\\sin\\frac{7}{6}\\pi', -1],
            ['\\tan\\frac{\\pi}{4}', 2],
            ['\\tan\\frac{3}{4}\\pi', -2],
            ['\\sin\\frac{\\pi}{2}', 2],
            ['\\cos\\pi', -2],
          ] as const;
          const first = r.pick(ANGLES);
          let second = r.pick(ANGLES);
          while (second[0] === first[0]) second = r.pick(ANGLES);
          const [a, b] = [2 * r.int(1, 3), 2 * r.nonzero(-3, 3)];
          const value = (a * first[1] + b * second[1]) / 2;
          const expr = `${a}${first[0]} ${b < 0 ? '-' : '+'} ${Math.abs(b)}${second[0]}`;
          const half = (h: number) => (h % 2 === 0 ? String(h / 2) : frac(h, 2));
          return {
            prompt: { en: `Find ${m(expr)}.`, ko: `${m(expr)}의 값은?` },
            value,
            solution: same(`${m(`${first[0]} = ${half(first[1])}`)}, ${m(`${second[0]} = ${half(second[1])}`)}`, `${m(`${a} \\times \\left(${half(first[1])}\\right) ${b < 0 ? '-' : '+'} ${Math.abs(b)} \\times \\left(${half(second[1])}\\right) = ${value}`)}`),
          };
        },
        () => {
          // one ratio and the quadrant give the other
          const [x, y, h] = r.pick(TRIPLES);
          const quadrant = r.int(1, 4);
          const [sinSign, cosSign] = [quadrant <= 2 ? 1 : -1, quadrant === 1 || quadrant === 4 ? 1 : -1];
          const RANGES = ['0 < \\theta < \\frac{\\pi}{2}', '\\frac{\\pi}{2} < \\theta < \\pi', '\\pi < \\theta < \\frac{3}{2}\\pi', '\\frac{3}{2}\\pi < \\theta < 2\\pi'];
          const giveSin = r.int(0, 1) === 1;
          const [given, asked] = giveSin ? (['\\sin', '\\cos'] as const) : (['\\cos', '\\sin'] as const);
          const g = giveSin ? sinSign * y : cosSign * x;
          const value = giveSin ? cosSign * x : sinSign * y;
          const range = RANGES[quadrant - 1]!;
          return {
            prompt: {
              en: `${m(range)} and ${m(`${given}\\theta = ${frac(g, h)}`)}. Find ${m(`${h}${asked}\\theta`)}.`,
              ko: `${m(range)}이고 ${m(`${given}\\theta = ${frac(g, h)}`)}일 때, ${m(`${h}${asked}\\theta`)}의 값은?`,
            },
            value,
            solution: {
              en: [`${m(`${asked}^{2}\\theta = 1 - ${given}^{2}\\theta = 1 - \\frac{${g * g}}{${h * h}} = \\frac{${value * value}}{${h * h}}`)}.`, `In this quadrant ${m(`${asked}\\theta`)} is ${value > 0 ? 'positive' : 'negative'}, so ${m(`${asked}\\theta = ${frac(value, h)}`)} and ${m(`${h}${asked}\\theta = ${value}`)}.`],
              ko: [`${m(`${asked}^{2}\\theta = 1 - ${given}^{2}\\theta = 1 - \\frac{${g * g}}{${h * h}} = \\frac{${value * value}}{${h * h}}`)}`, `이 범위에서 ${m(`${asked}\\theta`)}${value > 0 ? '는 양수' : '는 음수'}이므로 ${m(`${asked}\\theta = ${frac(value, h)}`)}, ${m(`${h}${asked}\\theta = ${value}`)}`],
            },
          };
        },
        () => {
          // a sin(πx/k) + c: period 2k, greatest value a + c
          const [a, k, c] = [r.int(1, 5), r.int(2, 6), r.int(-5, 5)];
          const fn = r.pick(['\\sin', '\\cos'] as const);
          const f = `${a === 1 ? '' : a}${fn}\\frac{\\pi}{${k}}x${tail(c)}`;
          const value = 2 * k + a + c;
          return {
            prompt: {
              en: `The function ${m(`f(x) = ${f}`)} has period ${m('p')} and maximum value ${m('M')}. Find ${m('p + M')}.`,
              ko: `함수 ${m(`f(x) = ${f}`)}의 주기를 ${m('p')}, 최댓값을 ${m('M')}이라 할 때, ${m('p + M')}의 값은?`,
            },
            value,
            solution: {
              en: [`Period: ${m(`p = \\frac{2\\pi}{\\frac{\\pi}{${k}}} = ${2 * k}`)}.`, `${m(`${fn}`)} is at most 1, so ${m(`M = ${c === 0 ? a : `${a} ${plus(c)} = ${a + c}`}`)} and ${m(`p + M = ${value}`)}.`],
              ko: [`주기는 ${m(`p = \\frac{2\\pi}{\\frac{\\pi}{${k}}} = ${2 * k}`)}`, `${m(`${fn}`)}의 최댓값이 1이므로 ${m(`M = ${c === 0 ? a : `${a} ${plus(c)} = ${a + c}`}`)}, ${m(`p + M = ${value}`)}`],
            },
          };
        },
      ]),
  },

  // ---------------- 수학Ⅱ
  'basic-calc-limit': {
    unit: 'calculus',
    points: 2,
    make: (r) =>
      forms(r, [
        () => {
          const a = r.nonzero(-5, 5);
          let b = r.int(-6, 6);
          if (b === -a) b += 1;
          // (x − a)(x + b) over (x − a)
          const top = polyTex([1, b - a, -a * b]);
          const value = a + b;
          return {
            prompt: { en: `Find ${m(`\\lim_{x \\to ${a}} \\frac{${top}}{${minus('x', a)}}`)}.`, ko: `${m(`\\lim_{x \\to ${a}} \\frac{${top}}{${minus('x', a)}}`)}의 값은?` },
            value,
            solution: {
              en: [`Factor the top: ${m(`${top} = (${minus('x', a)})(${minus('x', -b)})`)}.`, `Cancel ${m(minus('x', a))}: the limit is ${m(`${a} ${plus(b)} = ${value}`)}.`],
              ko: [`분자를 인수분해하면 ${m(`${top} = (${minus('x', a)})(${minus('x', -b)})`)}`, `분모와 분자를 약분하면 극한값은 ${m(`${a} ${plus(b)} = ${value}`)}`],
            },
          };
        },
        () => {
          const [d, v, b, c, e] = [r.int(1, 4), r.nonzero(-5, 5), r.int(-6, 6), r.int(-9, 9), r.nonzero(-9, 9)];
          const [top, bottom] = [polyTex([v * d, b, c]), polyTex([d, 0, e])];
          const lim = `\\lim_{x \\to \\infty} \\frac{${top}}{${bottom}}`;
          return {
            prompt: { en: `Find ${m(lim)}.`, ko: `${m(lim)}의 값은?` },
            value: v,
            solution: {
              en: [`Divide the top and the bottom by ${m('x^{2}')}: every term but the leading ones goes to 0.`, `The limit is ${m(`\\frac{${v * d}}{${d}} = ${v}`)}.`],
              ko: [`분모, 분자를 ${m('x^{2}')}으로 나누면 최고차항을 뺀 나머지 항은 0으로 수렴`, `극한값은 ${m(`\\frac{${v * d}}{${d}} = ${v}`)}`],
            },
          };
        },
        () => {
          const [a, p, q, s] = [r.int(-2, 2), r.nonzero(-3, 3), r.int(-5, 5), r.int(-5, 5)];
          const [left, right] = [p * a + q, a * a + s];
          const value = left + right;
          const f = cases(polyTex([p, q]), polyTex([1, 0, s]), a);
          const lim = `\\lim_{x \\to ${a}-} f(x) + \\lim_{x \\to ${a}+} f(x)`;
          return {
            prompt: { en: `For ${m(`f(x) = ${f}`)}, find ${m(lim)}.`, ko: `함수 ${m(`f(x) = ${f}`)}에 대하여 ${m(lim)}의 값은?` },
            value,
            solution: {
              en: [`From the left ${m(`f(x) = ${polyTex([p, q])}`)}, so ${m(`\\lim_{x \\to ${a}-} f(x) = ${left}`)}.`, `From the right ${m(`f(x) = ${polyTex([1, 0, s])}`)}, so ${m(`\\lim_{x \\to ${a}+} f(x) = ${right}`)}; the sum is ${m(String(value))}.`],
              ko: [`${m(`x < ${a}`)}에서 ${m(`f(x) = ${polyTex([p, q])}`)}이므로 ${m(`\\lim_{x \\to ${a}-} f(x) = ${left}`)}`, `${m(`x \\ge ${a}`)}에서 ${m(`f(x) = ${polyTex([1, 0, s])}`)}이므로 ${m(`\\lim_{x \\to ${a}+} f(x) = ${right}`)}, 합은 ${m(String(value))}`],
            },
          };
        },
      ]),
  },
  'basic-calc-derivative': {
    unit: 'calculus',
    points: 2,
    make: (r) =>
      forms(r, [
        () => {
          const [p, q, s, t] = [r.nonzero(-3, 3), r.int(-5, 5), r.int(-6, 6), r.int(-9, 9)];
          const a = r.int(-3, 3);
          const value = 3 * p * a * a + 2 * q * a + s;
          return {
            prompt: {
              en: `For ${m(`f(x) = ${polyTex([p, q, s, t])}`)}, find ${m(`f'(${a})`)}.`,
              ko: `함수 ${m(`f(x) = ${polyTex([p, q, s, t])}`)}에 대하여 ${m(`f'(${a})`)}의 값은?`,
            },
            value,
            solution: same(`${m(`f'(x) = ${polyTex([3 * p, 2 * q, s])}`)}${diffMark(polyCalc([p, q, s, t]))}`, `${m(`f'(${a}) = ${value}`)}`),
          };
        },
        () => {
          const [p, q, s, a] = [r.nonzero(-4, 4), r.int(-6, 6), r.int(-9, 9), r.nonzero(-3, 3)];
          const value = 2 * p * a + q;
          const lim = `\\lim_{x \\to ${a}} \\frac{f(x) - f(${a})}{${minus('x', a)}}`;
          return {
            prompt: {
              en: `For ${m(`f(x) = ${polyTex([p, q, s])}`)}, find ${m(lim)}.`,
              ko: `함수 ${m(`f(x) = ${polyTex([p, q, s])}`)}에 대하여 ${m(lim)}의 값은?`,
            },
            value,
            solution: {
              en: [`The limit is the definition of ${m(`f'(${a})`)}.`, `${m(`f'(x) = ${polyTex([2 * p, q])}`)}, so ${m(`f'(${a}) = ${value}`)}.${diffMark(polyCalc([p, q, s]))}`],
              ko: [`미분계수의 정의에 의하여 주어진 극한값은 ${m(`f'(${a})`)}`, `${m(`f'(x) = ${polyTex([2 * p, q])}`)}이므로 ${m(`f'(${a}) = ${value}`)}${diffMark(polyCalc([p, q, s]))}`],
            },
          };
        },
        () => {
          const [p, q, s, a] = [r.nonzero(-4, 4), r.nonzero(-3, 3), r.int(-5, 5), r.int(-2, 2)];
          const value = 2 * a * (q * a + s) + q * (a * a + p);
          const f = `(x^{2} ${plus(p)})(${polyTex([q, s])})`;
          const fMark = diffMark(`(x^2 ${plus(p)})(${polyCalc([q, s])})`);
          return {
            prompt: { en: `For ${m(`f(x) = ${f}`)}, find ${m(`f'(${a})`)}.`, ko: `함수 ${m(`f(x) = ${f}`)}에 대하여 ${m(`f'(${a})`)}의 값은?` },
            value,
            solution: {
              en: [`Product rule: ${m(`f'(x) = 2x(${polyTex([q, s])}) ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}(x^{2} ${plus(p)})`)}.${fMark}`, `${m(`f'(${a}) = ${2 * a * (q * a + s)} ${plus(q * (a * a + p))} = ${value}`)}.`],
              ko: [`곱의 미분법에 의하여 ${m(`f'(x) = 2x(${polyTex([q, s])}) ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}(x^{2} ${plus(p)})`)}${fMark}`, `${m(`f'(${a}) = ${2 * a * (q * a + s)} ${plus(q * (a * a + p))} = ${value}`)}`],
            },
          };
        },
        () => {
          // f(x) = x³ + ax² + c with f'(t) given: find a
          const [a, c, t] = [r.nonzero(-5, 5), r.int(-9, 9), r.pick([1, 2, -1] as const)];
          const v = 3 * t * t + 2 * a * t;
          return {
            prompt: {
              en: `For a constant ${m('a')}, ${m(`f(x) = x^{3} + ax^{2}${tail(c)}`)} has ${m(`f'(${t}) = ${v}`)}. Find ${m('a')}.`,
              ko: `상수 ${m('a')}에 대하여 함수 ${m(`f(x) = x^{3} + ax^{2}${tail(c)}`)}가 ${m(`f'(${t}) = ${v}`)}를 만족시킬 때, ${m('a')}의 값은?`,
            },
            value: a,
            solution: same(`${m("f'(x) = 3x^{2} + 2ax")}${diffMark(`x^3 + a*x^2${tail(c)}`)}`, `${m(`f'(${t}) = ${3 * t * t} ${t < 0 ? '-' : '+'} ${Math.abs(2 * t)}a = ${v}`)}, ${m(`a = ${a}`)}`),
          };
        },
      ]),
  },
  'basic-calc-definite': {
    unit: 'calculus',
    points: 2,
    make: (r) => {
      const [c, d, e, k] = [r.nonzero(-2, 3), r.int(-3, 3), r.int(-5, 5), r.int(1, 3)];
      const integrand = polyTex([3 * c, 2 * d, e]);
      const F = polyTex([c, d, e, 0]);
      const value = c * k ** 3 + d * k * k + e * k;
      return forms(r, [
        () => ({
          prompt: { en: `Find ${m(`\\int_{0}^{${k}} \\left(${integrand}\\right)dx`)}.`, ko: `${m(`\\int_{0}^{${k}} \\left(${integrand}\\right)dx`)}의 값은?` },
          value,
          solution: {
            en: [`An antiderivative is ${m(F)}.`, `At ${m(`x = ${k}`)} minus at ${m('x = 0')}: ${m(String(value))}.`],
            ko: [`부정적분은 ${m(F)}`, `${m(`x = ${k}`)}일 때의 값에서 ${m('x = 0')}일 때의 값을 빼면 ${m(String(value))}`],
          },
        }),
        () => {
          const f0 = r.int(-9, 9);
          return {
            prompt: {
              en: `A function ${m('f(x)')} has ${m(`f'(x) = ${integrand}`)} and ${m(`f(0) = ${f0}`)}. Find ${m(`f(${k})`)}.`,
              ko: `함수 ${m('f(x)')}에 대하여 ${m(`f'(x) = ${integrand}`)}, ${m(`f(0) = ${f0}`)}일 때, ${m(`f(${k})`)}의 값은?`,
            },
            value: value + f0,
            solution: {
              en: [`${m(`f(x) = ${F} + C`)}, and ${m(`f(0) = C = ${f0}`)}.`, `${m(`f(${k}) = ${value} ${plus(f0)} = ${value + f0}`)}.`],
              ko: [`${m(`f(x) = ${F} + C`)}이고 ${m(`f(0) = C = ${f0}`)}`, `${m(`f(${k}) = ${value} ${plus(f0)} = ${value + f0}`)}`],
            },
          };
        },
        () => {
          // odd powers cancel on [−k, k]
          const [a, b, g, h] = [r.nonzero(-3, 3), r.nonzero(-2, 2), r.int(-6, 6), r.nonzero(-5, 5)];
          const body = polyTex([a, 3 * b, g, h]);
          const sum = 2 * (b * k ** 3 + h * k);
          return {
            prompt: { en: `Find ${m(`\\int_{-${k}}^{${k}} \\left(${body}\\right)dx`)}.`, ko: `${m(`\\int_{-${k}}^{${k}} \\left(${body}\\right)dx`)}의 값은?` },
            value: sum,
            solution: {
              en: [`On ${m(`[-${k}, ${k}]`)} the odd powers integrate to 0: ${m(`2\\int_{0}^{${k}} \\left(${polyTex([3 * b, 0, h])}\\right)dx`)}.`, `${m(`2 \\times (${b * k ** 3} ${plus(h * k)}) = ${sum}`)}.`],
              ko: [`구간 ${m(`[-${k}, ${k}]`)}에서 홀수 차수 항의 정적분은 0이므로 ${m(`2\\int_{0}^{${k}} \\left(${polyTex([3 * b, 0, h])}\\right)dx`)}`, `${m(`2 \\times (${b * k ** 3} ${plus(h * k)}) = ${sum}`)}`],
            },
          };
        },
        () => {
          const top = k + r.int(1, 2);
          const whole = c * top ** 3 + d * top * top + e * top;
          const both = `\\int_{0}^{1} \\left(${integrand}\\right)dx + \\int_{1}^{${top}} \\left(${integrand}\\right)dx`;
          return {
            prompt: { en: `Find ${m(both)}.`, ko: `${m(both)}의 값은?` },
            value: whole,
            solution: {
              en: [`The two intervals join: ${m(`\\int_{0}^{${top}} \\left(${integrand}\\right)dx`)}.`, `${m(`\\left[${F}\\right]_{0}^{${top}} = ${whole}`)}.`],
              ko: [`두 적분 구간을 합치면 ${m(`\\int_{0}^{${top}} \\left(${integrand}\\right)dx`)}`, `${m(`\\left[${F}\\right]_{0}^{${top}} = ${whole}`)}`],
            },
          };
        },
      ]);
    },
  },
};

// ======================================================================
// Advanced: two ideas, asked in several ways
// ======================================================================
export const ADVANCED_ALG_CALC: Record<string, ExamTemplate> = {
  // ---------------- 수학Ⅰ
  'adv-alg-log-system': {
    unit: 'algebra',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          const i = r.int(1, 8);
          let j = r.int(0, 8);
          if (j === i) j = (j + 3) % 9;
          const value = 2 ** i + 2 ** j;
          return {
            prompt: {
              en: `Positive numbers ${m('x, y')} satisfy ${m(`\\log_{2} x + \\log_{2} y = ${i + j}`)} and ${m(`\\log_{2} x - \\log_{2} y = ${i - j}`)}. Find ${m('x + y')}.`,
              ko: `두 양수 ${m('x, y')}가 ${m(`\\log_{2} x + \\log_{2} y = ${i + j}`)}, ${m(`\\log_{2} x - \\log_{2} y = ${i - j}`)}를 만족시킬 때, ${m('x + y')}의 값은?`,
            },
            value,
            solution: {
              en: [`Adding: ${m(`2\\log_{2} x = ${2 * i}`)}, so ${m(`x = 2^{${i}} = ${2 ** i}`)}.`, `Then ${m(`\\log_{2} y = ${j}`)}, ${m(`y = ${2 ** j}`)}, and ${m(`x + y = ${value}`)}.`],
              ko: [`두 식을 더하면 ${m(`2\\log_{2} x = ${2 * i}`)}이므로 ${m(`x = 2^{${i}} = ${2 ** i}`)}`, `${m(`\\log_{2} y = ${j}`)}에서 ${m(`y = ${2 ** j}`)}이므로 ${m(`x + y = ${value}`)}`],
            },
          };
        },
        () => {
          // log₂(x − a) + log₂(x + c) = k: one root keeps both logs defined
          const u = r.pick([1, 2, 4, 8] as const);
          const k = Math.log2(u) + r.int(0, 3);
          const v = 2 ** k / u;
          const a = r.int(-3, 5);
          const x0 = a + u;
          const c = v - x0;
          const x1 = a - c - x0;
          const eq = `\\log_{2}(${minus('x', a)}) + \\log_{2}(${minus('x', -c)}) = ${k}`;
          return {
            prompt: { en: `Solve ${m(eq)}.`, ko: `방정식 ${m(eq)}의 해는?` },
            value: x0,
            solution: {
              en: [
                `The logs need ${m(`x > ${a}`)} and ${m(`x > ${-c}`)}; then ${m(`(${minus('x', a)})(${minus('x', -c)}) = ${2 ** k}`)}.`,
                `${m(`${polyTex([1, c - a, -a * c - 2 ** k])} = (${minus('x', x0)})(${minus('x', x1)}) = 0`)}, and only ${m(`x = ${x0}`)} keeps both logs defined.`,
              ],
              ko: [
                `진수 조건에서 ${m(`x > ${a}`)}, ${m(`x > ${-c}`)}이고 ${m(`(${minus('x', a)})(${minus('x', -c)}) = ${2 ** k}`)}`,
                `${m(`${polyTex([1, c - a, -a * c - 2 ** k])} = (${minus('x', x0)})(${minus('x', x1)}) = 0`)}에서 진수 조건을 만족시키는 해는 ${m(`x = ${x0}`)}`,
              ],
            },
          };
        },
        () => {
          // p^a = q^b = N = (pq)^n, so 1/a + 1/b = 1/n
          const [p, q] = r.pick([[2, 3], [2, 5], [3, 5], [2, 7], [3, 4]] as const);
          const n = r.int(1, p * q > 12 ? 2 : 3);
          const v = r.int(1, 4);
          const k = n * v;
          const N = (p * q) ** n;
          const ask = `\\frac{${k}}{a} + \\frac{${k}}{b}`;
          return {
            prompt: {
              en: `Real numbers ${m('a, b')} satisfy ${m(`${p}^{a} = ${q}^{b} = ${N}`)}. Find ${m(ask)}.`,
              ko: `두 실수 ${m('a, b')}가 ${m(`${p}^{a} = ${q}^{b} = ${N}`)}을 만족시킬 때, ${m(ask)}의 값은?`,
            },
            value: v,
            solution: {
              en: [`${m(`a = \\log_{${p}} ${N}`)} and ${m(`b = \\log_{${q}} ${N}`)}, so ${m(`\\frac{1}{a} + \\frac{1}{b} = \\log_{${N}} ${p} + \\log_{${N}} ${q} = \\log_{${N}} ${p * q} = ${frac(1, n)}`)}.`, `${m(`${ask} = ${k} \\times ${frac(1, n)} = ${v}`)}.`],
              ko: [`${m(`a = \\log_{${p}} ${N}`)}, ${m(`b = \\log_{${q}} ${N}`)}이므로 ${m(`\\frac{1}{a} + \\frac{1}{b} = \\log_{${N}} ${p} + \\log_{${N}} ${q} = \\log_{${N}} ${p * q} = ${frac(1, n)}`)}`, `${m(`${ask} = ${k} \\times ${frac(1, n)} = ${v}`)}`],
            },
          };
        },
      ]),
  },
  'adv-alg-geometric': {
    unit: 'algebra',
    points: 3,
    make: (r) => {
      const [a, q] = [r.int(1, 3), r.pick([2, 3] as const)];
      const seq = m('\\{a_{n}\\}');
      return withPlot(forms(r, [
        () => {
          const value = a * q ** 5;
          return {
            prompt: {
              en: `A geometric sequence of positive numbers has ${m(`a_{2} = ${a * q}`)} and ${m(`a_{4} = ${a * q ** 3}`)}. Find ${m('a_{6}')}.`,
              ko: `모든 항이 양수인 등비수열 ${seq}에 대하여 ${m(`a_{2} = ${a * q}`)}, ${m(`a_{4} = ${a * q ** 3}`)}일 때, ${m('a_{6}')}의 값은?`,
            },
            value,
            solution: {
              en: [`${m(`\\frac{a_{4}}{a_{2}} = r^{2} = ${q * q}`)}, so ${m(`r = ${q}`)}.`, `${m(`a_{6} = a_{4} r^{2} = ${a * q ** 3} \\times ${q * q} = ${value}`)}.`],
              ko: [`${m(`\\frac{a_{4}}{a_{2}} = r^{2} = ${q * q}`)}이므로 공비 ${m(`r = ${q}`)}`, `${m(`a_{6} = a_{4} r^{2} = ${a * q ** 3} \\times ${q * q} = ${value}`)}`],
            },
          };
        },
        () => {
          const n = r.int(3, q === 2 ? 8 : 5);
          const value = (a * (q ** n - 1)) / (q - 1);
          return {
            prompt: {
              en: `A geometric sequence has first term ${m(String(a))} and common ratio ${m(String(q))}. Find the sum of its first ${m(String(n))} terms.`,
              ko: `첫째항이 ${m(String(a))}이고 공비가 ${m(String(q))}인 등비수열의 첫째항부터 제${m(String(n))}항까지의 합은?`,
            },
            value,
            solution: same(`${m(`S_{n} = \\frac{a_{1}(r^{n} - 1)}{r - 1}`)}`, `${m(`S_{${n}} = \\frac{${a}(${q}^{${n}} - 1)}{${q - 1}} = ${value}`)}`),
          };
        },
        () => {
          const [s, t] = [a * (1 + q), a * q * q * (1 + q)];
          const value = a * q ** 4;
          return {
            prompt: {
              en: `A geometric sequence of positive numbers has ${m(`a_{1} + a_{2} = ${s}`)} and ${m(`a_{3} + a_{4} = ${t}`)}. Find ${m('a_{5}')}.`,
              ko: `모든 항이 양수인 등비수열 ${seq}에 대하여 ${m(`a_{1} + a_{2} = ${s}`)}, ${m(`a_{3} + a_{4} = ${t}`)}일 때, ${m('a_{5}')}의 값은?`,
            },
            value,
            solution: {
              en: [`${m(`a_{3} + a_{4} = r^{2}(a_{1} + a_{2})`)}, so ${m(`r^{2} = \\frac{${t}}{${s}} = ${q * q}`)} and ${m(`r = ${q}`)}.`, `${m(`a_{1}(1 + ${q}) = ${s}`)} gives ${m(`a_{1} = ${a}`)}, and ${m(`a_{5} = ${a} \\times ${q}^{4} = ${value}`)}.`],
              ko: [`${m(`a_{3} + a_{4} = r^{2}(a_{1} + a_{2})`)}이므로 ${m(`r^{2} = \\frac{${t}}{${s}} = ${q * q}`)}, ${m(`r = ${q}`)}`, `${m(`a_{1}(1 + ${q}) = ${s}`)}에서 ${m(`a_{1} = ${a}`)}이므로 ${m(`a_{5} = ${a} \\times ${q}^{4} = ${value}`)}`],
            },
          };
        },
      ]), seqPlot(`${a}*${q}^(n-1)`, 8));
    },
  },
  'adv-alg-sigma': {
    unit: 'algebra',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          const [n, c] = [r.int(4, 10), r.nonzero(-5, 5)];
          const sq = (n * (n + 1) * (2 * n + 1)) / 6;
          const value = sq + c * n;
          const body = `k^{2} ${plus(c)}`;
          return {
            plot: seqPlot(`n^2+${br(c)}`, n),
            prompt: { en: `Find ${m(`\\sum_{k=1}^{${n}} \\left(${body}\\right)`)}.`, ko: `${m(`\\sum_{k=1}^{${n}} \\left(${body}\\right)`)}의 값은?` },
            value,
            solution: {
              en: [`${m(`\\sum_{k=1}^{${n}} k^{2} = \\frac{${n} \\times ${n + 1} \\times ${2 * n + 1}}{6} = ${sq}`)}.`, `Add ${m(`${n} \\times (${c})`)}: ${m(String(value))}.`],
              ko: [`${m(`\\sum_{k=1}^{${n}} k^{2} = \\frac{${n} \\times ${n + 1} \\times ${2 * n + 1}}{6} = ${sq}`)}`, `여기에 ${m(`${n} \\times (${c})`)}를 더하면 ${m(String(value))}`],
            },
          };
        },
        () => {
          const [n, c] = [r.int(4, 8), r.nonzero(-3, 3)];
          const [sq, lin] = [(n * (n + 1) * (2 * n + 1)) / 6, (n * (n + 1)) / 2];
          const value = sq + c * lin;
          const body = `k(${minus('k', -c)})`;
          return {
            plot: seqPlot(`n*(n+${br(c)})`, n),
            prompt: { en: `Find ${m(`\\sum_{k=1}^{${n}} ${body}`)}.`, ko: `${m(`\\sum_{k=1}^{${n}} ${body}`)}의 값은?` },
            value,
            solution: {
              en: [`${m(`${body} = k^{2} ${c < 0 ? '-' : '+'} ${coef(Math.abs(c), 'k')}`)}, and ${m(`\\sum_{k=1}^{${n}} k^{2} = ${sq}`)}, ${m(`\\sum_{k=1}^{${n}} k = ${lin}`)}.`, `${m(`${sq} ${plus(c * lin)} = ${value}`)}.`],
              ko: [`${m(`${body} = k^{2} ${c < 0 ? '-' : '+'} ${coef(Math.abs(c), 'k')}`)}이고 ${m(`\\sum_{k=1}^{${n}} k^{2} = ${sq}`)}, ${m(`\\sum_{k=1}^{${n}} k = ${lin}`)}`, `${m(`${sq} ${plus(c * lin)} = ${value}`)}`],
            },
          };
        },
        () => {
          // S_n = qn² + pn, so a_m = S_m − S_(m−1) = q(2m − 1) + p
          const [q, p, mm] = [r.int(1, 3), r.nonzero(-5, 5), r.int(3, 12)];
          const S = polyTex([q, p, 0], 'n');
          const value = q * (2 * mm - 1) + p;
          const at = (n: number) => q * n * n + p * n;
          return {
            plot: seqPlot(`${q}*(2n-1)+${br(p)}`, mm),
            prompt: {
              en: `For every natural number ${m('n')}, ${m(`\\sum_{k=1}^{n} a_{k} = ${S}`)}. Find ${m(`a_{${mm}}`)}.`,
              ko: `수열 ${m('\\{a_{n}\\}')}이 모든 자연수 ${m('n')}에 대하여 ${m(`\\sum_{k=1}^{n} a_{k} = ${S}`)}를 만족시킬 때, ${m(`a_{${mm}}`)}의 값은?`,
            },
            value,
            solution: same(`${m(`a_{${mm}} = \\sum_{k=1}^{${mm}} a_{k} - \\sum_{k=1}^{${mm - 1}} a_{k}`)}`, `${m(`${at(mm)} - ${at(mm - 1) < 0 ? `(${at(mm - 1)})` : at(mm - 1)} = ${value}`)}`),
          };
        },
      ]),
  },
  'adv-alg-trig-max': {
    unit: 'algebra',
    points: 3,
    make: (r) => {
      const greatest = r.int(0, 1) === 1;
      const word = { en: greatest ? 'maximum' : 'minimum', ko: greatest ? '최댓값' : '최솟값' };
      return forms(r, [
        () => {
          const [a, b, R] = r.pick(TRIPLES);
          const c = r.nonzero(-6, 6);
          const value = (greatest ? R : -R) + c;
          const f = `${a}\\sin x + ${b}\\cos x ${plus(c)}`;
          return {
            prompt: { en: `Find the ${word.en} value of ${m(`f(x) = ${f}`)}.`, ko: `함수 ${m(`f(x) = ${f}`)}의 ${word.ko}은?` },
            value,
            solution: {
              en: [`${m(`${a}\\sin x + ${b}\\cos x = ${R}\\sin(x + \\alpha)`)} with ${m(`\\sqrt{${a * a} + ${b * b}} = ${R}`)}.`, `It runs from ${m(String(-R))} to ${m(String(R))}, so the ${word.en} is ${m(`${greatest ? R : -R} ${plus(c)} = ${value}`)}.`],
              ko: [`${m(`${a}\\sin x + ${b}\\cos x = ${R}\\sin(x + \\alpha)`)} (${m(`\\sqrt{${a * a} + ${b * b}} = ${R}`)})`, `${m(`-${R} \\le ${R}\\sin(x + \\alpha) \\le ${R}`)}이므로 ${word.ko}은 ${m(`${greatest ? R : -R} ${plus(c)} = ${value}`)}`],
            },
          };
        },
        () => {
          // sin²x + a cos x + b with t = cos x in [−1, 1]: −t² + at + 1 + b
          const a = r.pick([-6, -4, -2, 2, 4, 6] as const);
          const b = r.nonzero(-6, 6);
          const useSin = r.int(0, 1) === 1;
          const [sq, lin] = useSin ? (['\\cos', '\\sin'] as const) : (['\\sin', '\\cos'] as const);
          const f = `${sq}^{2}x ${a < 0 ? '-' : '+'} ${Math.abs(a)}${lin} x ${plus(b)}`;
          const t = greatest ? Math.sign(a) : -Math.sign(a);
          const value = -1 + a * t + 1 + b;
          const g = polyTex([-1, a, 1 + b], 't');
          return {
            prompt: { en: `Find the ${word.en} value of ${m(`f(x) = ${f}`)}.`, ko: `함수 ${m(`f(x) = ${f}`)}의 ${word.ko}은?` },
            value,
            solution: {
              en: [`Let ${m(`t = ${lin} x`)}, ${m('-1 \\le t \\le 1')}: ${m(`${sq}^{2}x = 1 - t^{2}`)}, so ${m(`f = ${g} = -\\left(${minus('t', a / 2)}\\right)^{2} ${plus(a * a / 4 + 1 + b)}`)}.`, `The vertex ${m(`t = ${a / 2}`)} is outside the open interval, so the ${word.en} is at ${m(`t = ${t}`)}: ${m(String(value))}.`],
              ko: [`${m(`t = ${lin} x`)}로 놓으면 ${m('-1 \\le t \\le 1')}이고 ${m(`${sq}^{2}x = 1 - t^{2}`)}이므로 ${m(`f = ${g} = -\\left(${minus('t', a / 2)}\\right)^{2} ${plus(a * a / 4 + 1 + b)}`)}`, `꼭짓점 ${m(`t = ${a / 2}`)}가 열린구간 밖에 있으므로 ${m(`t = ${t}`)}일 때 ${word.ko} ${m(String(value))}`],
            },
          };
        },
      ]);
    },
  },

  // ---------------- 수학Ⅱ
  'adv-calc-local-max': {
    unit: 'calculus',
    points: 3,
    make: (r) => {
      const [a, c] = [r.int(1, 3), r.int(-6, 6)];
      const f = polyTex([1, 0, -3 * a * a, c]);
      const fp = `3x^{2} - ${3 * a * a} = 3(x + ${a})(x - ${a})`;
      const fMark = diffMark(polyCalc([1, 0, -3 * a * a, c]));
      return forms(r, [
        () => {
          const value = 2 * a ** 3 + c;
          return {
            prompt: { en: `Find the local maximum value of ${m(`f(x) = ${f}`)}.`, ko: `함수 ${m(`f(x) = ${f}`)}의 극댓값은?` },
            value,
            solution: {
              en: [`${m(`f'(x) = ${fp}`)}.${fMark}`, `${m("f'")} changes from + to − at ${m(`x = -${a}`)}: ${m(`f(-${a}) = ${value}`)}.`],
              ko: [`${m(`f'(x) = ${fp}`)}${fMark}`, `${m(`x = -${a}`)}의 좌우에서 ${m("f'(x)")}의 부호가 양에서 음으로 바뀌므로 극댓값은 ${m(`f(-${a}) = ${value}`)}`],
            },
          };
        },
        () => {
          const value = -2 * a ** 3 + c;
          return {
            prompt: { en: `Find the local minimum value of ${m(`f(x) = ${f}`)}.`, ko: `함수 ${m(`f(x) = ${f}`)}의 극솟값은?` },
            value,
            solution: {
              en: [`${m(`f'(x) = ${fp}`)}.${fMark}`, `${m("f'")} changes from − to + at ${m(`x = ${a}`)}: ${m(`f(${a}) = ${value}`)}.`],
              ko: [`${m(`f'(x) = ${fp}`)}${fMark}`, `${m(`x = ${a}`)}의 좌우에서 ${m("f'(x)")}의 부호가 음에서 양으로 바뀌므로 극솟값은 ${m(`f(${a}) = ${value}`)}`],
            },
          };
        },
        () => {
          const M = 2 * a ** 3 + c;
          const g = `x^{3} - ${3 * a * a}x + k`;
          return {
            prompt: {
              en: `For a constant ${m('k')}, ${m(`f(x) = ${g}`)} has local maximum value ${m(String(M))}. Find ${m('k')}.`,
              ko: `상수 ${m('k')}에 대하여 함수 ${m(`f(x) = ${g}`)}의 극댓값이 ${m(String(M))}일 때, ${m('k')}의 값은?`,
            },
            value: c,
            solution: {
              en: [`${m(`f'(x) = ${fp}`)}, so the local maximum is at ${m(`x = -${a}`)}.${diffMark(`x^3 - ${3 * a * a}x + k`)}`, `${m(`f(-${a}) = ${2 * a ** 3} + k = ${M}`)}, ${m(`k = ${c}`)}.`],
              ko: [`${m(`f'(x) = ${fp}`)}이므로 ${m(`x = -${a}`)}에서 극대${diffMark(`x^3 - ${3 * a * a}x + k`)}`, `${m(`f(-${a}) = ${2 * a ** 3} + k = ${M}`)}에서 ${m(`k = ${c}`)}`],
            },
          };
        },
        () => {
          // 2x³ + px² + qx + 1 with extrema at α, β: f' = 6(x − α)(x − β)
          const al = r.int(-3, 2);
          const be = al + r.int(1, 3);
          const [p, q] = [-3 * (al + be), 6 * al * be];
          return {
            prompt: {
              en: `For constants ${m('p, q')}, ${m('f(x) = 2x^{3} + px^{2} + qx + 1')} has extrema at ${m(`x = ${al}`)} and ${m(`x = ${be}`)}. Find ${m('p + q')}.`,
              ko: `두 상수 ${m('p, q')}에 대하여 함수 ${m('f(x) = 2x^{3} + px^{2} + qx + 1')}이 ${m(`x = ${al}`)}, ${m(`x = ${be}`)}에서 극값을 가질 때, ${m('p + q')}의 값은?`,
            },
            value: p + q,
            solution: {
              en: [`${m("f'(x) = 6x^{2} + 2px + q")} has roots ${m(String(al))} and ${m(String(be))}: ${m(`6x^{2} + 2px + q = 6(${minus('x', al)})(${minus('x', be)}) = ${polyTex([6, -6 * (al + be), 6 * al * be])}`)}.${diffMark('2x^3 + p*x^2 + q*x + 1')}`, `${m(`p = ${p}`)}, ${m(`q = ${q}`)}, ${m(`p + q = ${p + q}`)}.`],
              ko: [`${m("f'(x) = 6x^{2} + 2px + q")}의 두 근이 ${m(String(al))}, ${m(String(be))}이므로 ${m(`6x^{2} + 2px + q = 6(${minus('x', al)})(${minus('x', be)}) = ${polyTex([6, -6 * (al + be), 6 * al * be])}`)}${diffMark('2x^3 + p*x^2 + q*x + 1')}`, `${m(`p = ${p}`)}, ${m(`q = ${q}`)}이므로 ${m(`p + q = ${p + q}`)}`],
            },
          };
        },
      ]);
    },
  },
  'adv-calc-tangent': {
    unit: 'calculus',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          const [a, b, c] = [r.nonzero(-4, 4), r.int(-5, 5), r.int(-9, 9)];
          const fa = a * a + b * a + c;
          const slope = 2 * a + b;
          const value = c - a * a;
          return {
            prompt: {
              en: `The tangent to ${m(`y = ${polyTex([1, b, c])}`)} at ${m(`x = ${a}`)} meets the y-axis at ${m('(0, k)')}. Find ${m('k')}.`,
              ko: `곡선 ${m(`y = ${polyTex([1, b, c])}`)} 위의 ${m(`x = ${a}`)}인 점에서의 접선의 ${m('y')}절편을 ${m('k')}라 할 때, ${m('k')}의 값은?`,
            },
            value,
            solution: {
              en: [`The point is ${m(`(${a}, ${fa})`)} and the slope is ${m(`y' = 2x${tail(b)} = ${slope}`)}.`, `Tangent: ${m(`${tangentTex(slope, a, fa)}`)}; at ${m('x = 0')}, ${m(`k = ${value}`)}.`],
              ko: [`접점은 ${m(`(${a}, ${fa})`)}, 기울기는 ${m(`y' = 2x${tail(b)} = ${slope}`)}`, `접선 ${m(`${tangentTex(slope, a, fa)}`)}에 ${m('x = 0')}을 대입하면 ${m(`k = ${value}`)}`],
            },
          };
        },
        () => {
          // the tangent with a given slope s touches at x₀ = (s − b)/2
          const [x0, b, c] = [r.nonzero(-4, 4), r.int(-5, 5), r.int(-9, 9)];
          const s = 2 * x0 + b;
          const f0 = x0 * x0 + b * x0 + c;
          const value = c - x0 * x0;
          return {
            prompt: {
              en: `A tangent to ${m(`y = ${polyTex([1, b, c])}`)} has slope ${m(String(s))}. Find its y-intercept.`,
              ko: `곡선 ${m(`y = ${polyTex([1, b, c])}`)}에 접하고 기울기가 ${m(String(s))}인 직선의 ${m('y')}절편은?`,
            },
            value,
            solution: {
              en: [`${m(`y' = 2x${tail(b)} = ${s}`)} at ${m(`x = ${x0}`)}, the point ${m(`(${x0}, ${f0})`)}.`, `${m(`${tangentTex(s, x0, f0)}`)}, so the y-intercept is ${m(String(value))}.`],
              ko: [`${m(`y' = 2x${tail(b)} = ${s}`)}에서 ${m(`x = ${x0}`)}이므로 접점은 ${m(`(${x0}, ${f0})`)}`, `접선 ${m(`${tangentTex(s, x0, f0)}`)}의 ${m('y')}절편은 ${m(String(value))}`],
            },
          };
        },
        () => {
          // y = x³ + bx + c at x = a: the y-intercept is c − 2a³
          const [a, b, c] = [r.pick([-2, -1, 1, 2] as const), r.int(-5, 5), r.int(-9, 9)];
          const fa = a ** 3 + b * a + c;
          const slope = 3 * a * a + b;
          const value = c - 2 * a ** 3;
          return {
            prompt: {
              en: `The tangent to ${m(`y = ${polyTex([1, 0, b, c])}`)} at ${m(`x = ${a}`)} meets the y-axis at ${m('(0, k)')}. Find ${m('k')}.`,
              ko: `곡선 ${m(`y = ${polyTex([1, 0, b, c])}`)} 위의 ${m(`x = ${a}`)}인 점에서의 접선의 ${m('y')}절편을 ${m('k')}라 할 때, ${m('k')}의 값은?`,
            },
            value,
            solution: {
              en: [`The point is ${m(`(${a}, ${fa})`)} and the slope is ${m(`y' = ${polyTex([3, 0, b])} = ${slope}`)}.`, `Tangent: ${m(`${tangentTex(slope, a, fa)}`)}; at ${m('x = 0')}, ${m(`k = ${value}`)}.`],
              ko: [`접점은 ${m(`(${a}, ${fa})`)}, 기울기는 ${m(`y' = ${polyTex([3, 0, b])} = ${slope}`)}`, `접선 ${m(`${tangentTex(slope, a, fa)}`)}에 ${m('x = 0')}을 대입하면 ${m(`k = ${value}`)}`],
            },
          };
        },
      ]),
  },
  'adv-calc-area': {
    unit: 'calculus',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          const [a, k] = r.pick([[3, 2], [3, 4], [3, 6], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [1, 6], [2, 3], [2, 6], [4, 3]] as const);
          const value = (a * k ** 3) / 6;
          const f = polyTex([a, -a * k, 0]);
          return {
            prompt: { en: `Find the area enclosed by ${m(`y = ${f}`)} and the x-axis.`, ko: `곡선 ${m(`y = ${f}`)}와 ${m('x')}축으로 둘러싸인 부분의 넓이는?` },
            value,
            solution: {
              en: [`${m(`${f} = ${a === 1 ? '' : a}x(x - ${k})`)} meets the x-axis at ${m('0')} and ${m(String(k))}, and is negative between.`, `${m(`\\int_{0}^{${k}} \\left\\{-(${f})\\right\\}dx = \\frac{${a} \\times ${k}^{3}}{6} = ${value}`)}.`],
              ko: [`${m(`${f} = ${a === 1 ? '' : a}x(x - ${k})`)}이므로 ${m('x')}축과 ${m('x = 0')}, ${m(`x = ${k}`)}에서 만나고 그 사이에서 음수`, `${m(`\\int_{0}^{${k}} \\left\\{-(${f})\\right\\}dx = \\frac{${a} \\times ${k}^{3}}{6} = ${value}`)}`],
            },
          };
        },
        () => {
          // two parabolas through (0, e): the gap is −A x(x − k)
          const [A, k] = r.pick([[2, 3], [2, 6], [3, 2], [3, 4], [4, 3], [6, 1], [6, 2], [6, 3]] as const);
          const a1 = r.int(1, A - 1);
          const [p, e] = [r.int(-3, 3), r.int(-5, 5)];
          const q = p + A * k;
          const [f, g] = [polyTex([a1, p, e]), polyTex([-(A - a1), q, e])];
          const value = (A * k ** 3) / 6;
          return {
            prompt: {
              en: `Find the area enclosed by the curves ${m(`y = ${f}`)} and ${m(`y = ${g}`)}.`,
              ko: `두 곡선 ${m(`y = ${f}`)}, ${m(`y = ${g}`)}로 둘러싸인 부분의 넓이는?`,
            },
            value,
            solution: {
              en: [`The difference is ${m(`(${g}) - (${f}) = ${polyTex([-A, A * k, 0])} = -${A}x(x - ${k})`)}: they meet at ${m('x = 0')} and ${m(`x = ${k}`)}.`, `${m(`\\int_{0}^{${k}} \\left(${polyTex([-A, A * k, 0])}\\right)dx = \\frac{${A} \\times ${k}^{3}}{6} = ${value}`)}.`],
              ko: [`${m(`(${g}) - (${f}) = ${polyTex([-A, A * k, 0])} = -${A}x(x - ${k})`)}이므로 두 곡선은 ${m('x = 0')}, ${m(`x = ${k}`)}에서 만남`, `${m(`\\int_{0}^{${k}} \\left(${polyTex([-A, A * k, 0])}\\right)dx = \\frac{${A} \\times ${k}^{3}}{6} = ${value}`)}`],
            },
          };
        },
        () => {
          // a(x³ − k²x): two equal parts, each ak⁴/4
          const [a, k] = r.pick([[1, 2], [2, 2], [3, 2], [2, 3], [1, 4]] as const);
          const f = polyTex([a, 0, -a * k * k, 0]);
          const value = (a * k ** 4) / 2;
          return {
            prompt: { en: `Find the area enclosed by ${m(`y = ${f}`)} and the x-axis.`, ko: `곡선 ${m(`y = ${f}`)}와 ${m('x')}축으로 둘러싸인 부분의 넓이는?` },
            value,
            solution: {
              en: [`${m(`${f} = ${a === 1 ? '' : a}x(x + ${k})(x - ${k})`)}: the curve meets the x-axis at ${m(`-${k}, 0, ${k}`)} and is symmetric about the origin.`, `${m(`2\\int_{0}^{${k}} \\left\\{-(${f})\\right\\}dx = 2 \\times \\frac{${a} \\times ${k}^{4}}{4} = ${value}`)}.`],
              ko: [`${m(`${f} = ${a === 1 ? '' : a}x(x + ${k})(x - ${k})`)}이므로 ${m('x')}축과 ${m(`x = -${k}, 0, ${k}`)}에서 만나고 원점에 대하여 대칭`, `${m(`2\\int_{0}^{${k}} \\left\\{-(${f})\\right\\}dx = 2 \\times \\frac{${a} \\times ${k}^{4}}{4} = ${value}`)}`],
            },
          };
        },
      ]),
  },
};

// ======================================================================
// Exam: 평가원 problem types the other files did not have
// ======================================================================
export const EXAM_ALG_CALC: Record<string, ExamTemplate> = {
  // ---------------- 수학Ⅰ
  'exam-alg-nth-root': {
    unit: 'algebra',
    points: 3,
    make: (r) => {
      // (n − α)(n − β) is negative between α and β, 0 at them, positive outside
      for (;;) {
        const al = r.int(2, 5);
        const be = al + r.int(2, 6);
        const N = be + r.int(1, 4);
        const val = (n: number) => (n - al) * (n - be);
        const kind = r.int(0, 2);
        const ok = (n: number) => {
          const v = val(n);
          if (kind === 0) return (v > 0 && n % 2 === 0) || (v < 0 && n % 2 === 1);
          if (kind === 1) return v < 0 && n % 2 === 0;
          return v > 0 && n % 2 === 0;
        };
        const ns = Array.from({ length: N - 1 }, (_, i) => i + 2).filter(ok);
        if (ns.length === 0) continue;
        const poly = polyTex([1, -(al + be), al * be], 'n');
        const ask = [
          { en: 'has a negative real n-th root', ko: '음의 실수가 존재하도록' },
          { en: 'has no real n-th root', ko: '실수가 존재하지 않도록' },
          { en: 'has exactly two real n-th roots', ko: '실수의 개수가 2가 되도록' },
        ][kind]!;
        const rule = [
          { en: 'A negative real n-th root needs a positive number with n even, or a negative number with n odd.', ko: '음의 실수인 n제곱근은 (양수, n 짝수) 또는 (음수, n 홀수)일 때 존재' },
          { en: 'A number has no real n-th root only when it is negative and n is even.', ko: '실수인 n제곱근이 없는 것은 음수이고 n이 짝수일 때' },
          { en: 'There are two real n-th roots only when the number is positive and n is even.', ko: '실수인 n제곱근이 2개인 것은 양수이고 n이 짝수일 때' },
        ][kind]!;
        return {
          prompt: {
            en: `For how many natural numbers ${m('n')} with ${m(`2 \\le n \\le ${N}`)} does ${m(poly)} ${ask.en}?`,
            ko: `${m(`2 \\le n \\le ${N}`)}인 자연수 ${m('n')}에 대하여 ${m(poly)}의 ${m('n')}제곱근 중 ${ask.ko} 하는 ${m('n')}의 개수는?`,
          },
          value: ns.length,
          solution: {
            en: [`${m(`${poly} = (${minus('n', al)})(${minus('n', be)})`)} is negative for ${m(`${al} < n < ${be}`)}, 0 at ${m(`n = ${al}, ${be}`)} and positive otherwise.`, rule.en, `${m(`n = ${ns.join(', ')}`)}: ${m(String(ns.length))}.`],
            ko: [`${m(`${poly} = (${minus('n', al)})(${minus('n', be)})`)}는 ${m(`${al} < n < ${be}`)}에서 음수, ${m(`n = ${al}, ${be}`)}에서 0, 그 밖에서 양수`, rule.ko, `${m(`n = ${ns.join(', ')}`)}이므로 ${m(String(ns.length))}`],
          },
        };
      }
    },
  },
  'exam-alg-triangle-area': {
    unit: 'algebra',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          // cos A = ±x/h, sin A = y/h, area = ½·AB·AC·sin A
          for (;;) {
            const [x, y, h] = r.pick(TRIPLES);
            const ab = r.int(2, 12);
            const step = (2 * h) / gcdInt(ab * y, 2 * h);
            if (step > 13) continue;
            const ac = step * r.int(1, Math.floor(13 / step));
            if (ac < 2) continue;
            const sign = r.pick([1, -1] as const);
            const value = (ab * ac * y) / (2 * h);
            return {
              prompt: {
                en: `In triangle ABC, ${m(`\\overline{\\mathrm{AB}} = ${ab}`)}, ${m(`\\overline{\\mathrm{AC}} = ${ac}`)} and ${m(`\\cos A = ${frac(sign * x, h)}`)}. Find its area.`,
                ko: `삼각형 ABC에서 ${m(`\\overline{\\mathrm{AB}} = ${ab}`)}, ${m(`\\overline{\\mathrm{AC}} = ${ac}`)}, ${m(`\\cos A = ${frac(sign * x, h)}`)}일 때, 삼각형 ABC의 넓이는?`,
              },
              value,
              solution: {
                en: [`${m('0 < A < \\pi')}, so ${m(`\\sin A = \\sqrt{1 - \\frac{${x * x}}{${h * h}}} = \\frac{${y}}{${h}}`)}.`, `${m(`\\frac{1}{2} \\times ${ab} \\times ${ac} \\times \\frac{${y}}{${h}} = ${value}`)}.`],
                ko: [`${m('0 < A < \\pi')}이므로 ${m(`\\sin A = \\sqrt{1 - \\frac{${x * x}}{${h * h}}} = \\frac{${y}}{${h}}`)}`, `넓이는 ${m(`\\frac{1}{2} \\times ${ab} \\times ${ac} \\times \\frac{${y}}{${h}} = ${value}`)}`],
              },
            };
          }
        },
        () => {
          // the area gives the other side: S = ½·AB·AC·sin A
          const [angle, num, den] = r.pick([['\\frac{\\pi}{6}', 1, 2], ['\\frac{5}{6}\\pi', 1, 2], ['\\frac{\\pi}{2}', 1, 1]] as const);
          const ab = r.int(2, 12);
          let ac = r.int(2, 14);
          while ((ab * ac * num) % (2 * den) !== 0) ac += 1;
          const S = (ab * ac * num) / (2 * den);
          return {
            prompt: {
              en: `Triangle ABC has ${m(`\\overline{\\mathrm{AB}} = ${ab}`)}, ${m(`\\angle A = ${angle}`)} and area ${m(String(S))}. Find ${m('\\overline{\\mathrm{AC}}')}.`,
              ko: `넓이가 ${m(String(S))}인 삼각형 ABC에서 ${m(`\\overline{\\mathrm{AB}} = ${ab}`)}, ${m(`\\angle A = ${angle}`)}일 때, ${m('\\overline{\\mathrm{AC}}')}의 값은?`,
            },
            value: ac,
            solution: {
              en: [`${m(`${S} = \\frac{1}{2} \\times ${ab} \\times \\overline{\\mathrm{AC}} \\times \\sin ${angle}`)}, and ${m(`\\sin ${angle} = ${frac(num, den)}`)}.`, `${m(`\\overline{\\mathrm{AC}} = ${ac}`)}.`],
              ko: [`${m(`${S} = \\frac{1}{2} \\times ${ab} \\times \\overline{\\mathrm{AC}} \\times \\sin ${angle}`)}이고 ${m(`\\sin ${angle} = ${frac(num, den)}`)}`, `${m(`\\overline{\\mathrm{AC}} = ${ac}`)}`],
            },
          };
        },
        () => {
          // ∠A = π/3 or 2π/3: S = (√3/4)·AB·AC, so S² = 3(AB·AC/4)²
          const angle = r.pick(['\\frac{\\pi}{3}', '\\frac{2}{3}\\pi'] as const);
          let [ab, ac] = [r.int(2, 9), r.int(2, 9)];
          while ((ab * ac) % 4 !== 0 || ab * ac > 72) [ab, ac] = [r.int(2, 9), r.int(2, 9)];
          const value = 3 * (ab * ac / 4) ** 2;
          return {
            prompt: {
              en: `Triangle ABC has ${m(`\\overline{\\mathrm{AB}} = ${ab}`)}, ${m(`\\overline{\\mathrm{AC}} = ${ac}`)} and ${m(`\\angle A = ${angle}`)}. Its area is ${m('S')}; find ${m('S^{2}')}.`,
              ko: `삼각형 ABC에서 ${m(`\\overline{\\mathrm{AB}} = ${ab}`)}, ${m(`\\overline{\\mathrm{AC}} = ${ac}`)}, ${m(`\\angle A = ${angle}`)}이다. 삼각형 ABC의 넓이를 ${m('S')}라 할 때, ${m('S^{2}')}의 값은?`,
            },
            value,
            solution: {
              en: [`${m(`S = \\frac{1}{2} \\times ${ab} \\times ${ac} \\times \\sin ${angle} = \\frac{${ab * ac}\\sqrt{3}}{4}`)}.`, `${m(`S^{2} = \\frac{${ab * ac * ab * ac} \\times 3}{16} = ${value}`)}.`],
              ko: [`${m(`S = \\frac{1}{2} \\times ${ab} \\times ${ac} \\times \\sin ${angle} = \\frac{${ab * ac}\\sqrt{3}}{4}`)}`, `${m(`S^{2} = \\frac{${ab * ac * ab * ac} \\times 3}{16} = ${value}`)}`],
            },
          };
        },
      ]),
  },
  'exam-alg-exp-minmax': {
    unit: 'algebra',
    points: 3,
    make: (r) => {
      // f(x) = b^(x − p) + k on [s, t]: increasing for b > 1, decreasing for b < 1
      const B = r.pick([2, 3] as const);
      const up = r.int(0, 1) === 1;
      const s = r.int(-2, 2);
      const t = s + r.int(1, B === 2 ? 3 : 2);
      const e = r.int(0, 1);
      const p = up ? s - e : t + e;
      const [lo, hi] = [e, e + t - s];
      const [small, big] = [B ** lo, B ** hi];
      const k = r.nonzero(-9, 9);
      const base = up ? String(B) : `\\left(\\frac{1}{${B}}\\right)`;
      const f = `${base}^{${minus('x', p)}}`;
      const [maxAt, minAt] = up ? [t, s] : [s, t];
      const how = {
        en: `${m('f')} is ${up ? 'increasing' : 'decreasing'}, so the maximum is at ${m(`x = ${maxAt}`)} and the minimum at ${m(`x = ${minAt}`)}`,
        ko: `${m('f(x)')}는 ${up ? '증가' : '감소'}하는 함수이므로 ${m(`x = ${maxAt}`)}에서 최대, ${m(`x = ${minAt}`)}에서 최소`,
      };
      const range = { en: `on ${m(`${s} \\le x \\le ${t}`)}`, ko: `닫힌구간 ${m(`[${s}, ${t}]`)}에서` };
      return forms(r, [
        () => ({
          prompt: {
            en: `Find the sum of the maximum and minimum of ${m(`f(x) = ${f}${tail(k)}`)} ${range.en}.`,
            ko: `함수 ${m(`f(x) = ${f}${tail(k)}`)}의 ${range.ko} 최댓값과 최솟값의 합은?`,
          },
          value: big + small + 2 * k,
          solution: {
            en: [`${how.en}.`, `${m(`(${big} ${plus(k)}) + (${small} ${plus(k)}) = ${big + small + 2 * k}`)}.`],
            ko: [how.ko, `${m(`(${big} ${plus(k)}) + (${small} ${plus(k)}) = ${big + small + 2 * k}`)}`],
          },
        }),
        () => ({
          prompt: {
            en: `For a constant ${m('k')}, ${m(`f(x) = ${f} + k`)} has minimum value ${m(String(small + k))} ${range.en}. Find its maximum value.`,
            ko: `상수 ${m('k')}에 대하여 함수 ${m(`f(x) = ${f} + k`)}의 ${range.ko} 최솟값이 ${m(String(small + k))}일 때, 최댓값은?`,
          },
          value: big + k,
          solution: {
            en: [`${how.en}.`, `${m(`f(${minAt}) = ${small} + k = ${small + k}`)}, so ${m(`k = ${k}`)}, and ${m(`f(${maxAt}) = ${big} ${plus(k)} = ${big + k}`)}.`],
            ko: [how.ko, `${m(`f(${minAt}) = ${small} + k = ${small + k}`)}에서 ${m(`k = ${k}`)}이므로 최댓값은 ${m(`f(${maxAt}) = ${big} ${plus(k)} = ${big + k}`)}`],
          },
        }),
        () => ({
          prompt: {
            en: `For a constant ${m('k')}, ${m(`f(x) = ${f} + k`)} has maximum value ${m(String(big + k))} ${range.en}. Find ${m('k')}.`,
            ko: `상수 ${m('k')}에 대하여 함수 ${m(`f(x) = ${f} + k`)}의 ${range.ko} 최댓값이 ${m(String(big + k))}일 때, ${m('k')}의 값은?`,
          },
          value: k,
          solution: {
            en: [`${how.en}.`, `${m(`f(${maxAt}) = ${big} + k = ${big + k}`)}, so ${m(`k = ${k}`)}.`],
            ko: [how.ko, `${m(`f(${maxAt}) = ${big} + k = ${big + k}`)}에서 ${m(`k = ${k}`)}`],
          },
        }),
      ]);
    },
  },

  // ---------------- 수학Ⅱ
  'exam-calc-closed-max': {
    unit: 'calculus',
    points: 3,
    make: (r) => {
      // σ(x³ − 3a²x) + c on [s, t]: compare the ends and the critical points inside
      const [a, sg, c] = [r.int(1, 2), r.pick([1, -1] as const), r.int(-6, 6)];
      const s = r.int(-4, -1);
      const t = r.int(0, 4);
      const f = (x: number) => sg * (x ** 3 - 3 * a * a * x) + c;
      const tex = polyTex([sg, 0, -3 * sg * a * a, c]);
      const xs = [s, ...[-a, a].filter((x) => x > s && x < t), t];
      const vals = xs.map(f);
      const [M, mn] = [Math.max(...vals), Math.min(...vals)];
      const list = xs.map((x) => `f(${x}) = ${f(x)}`).join(', ');
      const fp = `${sg < 0 ? '-' : ''}3(x + ${a})(x - ${a})`;
      const range = { en: `on ${m(`${s} \\le x \\le ${t}`)}`, ko: `닫힌구간 ${m(`[${s}, ${t}]`)}에서` };
      const kind = r.int(0, 2);
      const ask = [
        { en: 'maximum value', ko: '최댓값은', value: M, end: { en: `the maximum is ${m(String(M))}`, ko: `최댓값은 ${m(String(M))}` } },
        { en: 'minimum value', ko: '최솟값은', value: mn, end: { en: `the minimum is ${m(String(mn))}`, ko: `최솟값은 ${m(String(mn))}` } },
        { en: 'sum of the maximum and minimum values', ko: '최댓값과 최솟값의 합은', value: M + mn, end: { en: `${m(`${M} ${plus(mn)} = ${M + mn}`)}`, ko: `${m(`${M} ${plus(mn)} = ${M + mn}`)}` } },
      ][kind]!;
      return {
        prompt: { en: `Find the ${ask.en} of ${m(`f(x) = ${tex}`)} ${range.en}.`, ko: `함수 ${m(`f(x) = ${tex}`)}의 ${range.ko} ${ask.ko}?` },
        value: ask.value,
        solution: {
          en: [`${m(`f'(x) = ${fp}`)}: compare the ends with the critical points inside the interval.${diffMark(polyCalc([sg, 0, -3 * sg * a * a, c]))}`, `${m(list)}.`, `So ${ask.end.en}.`],
          ko: [`${m(`f'(x) = ${fp}`)}이므로 구간 양 끝과 구간 안의 극점에서의 값을 비교${diffMark(polyCalc([sg, 0, -3 * sg * a * a, c]))}`, m(list), ask.end.ko],
        },
      };
    },
  },
  'exam-calc-product-rule': {
    unit: 'calculus',
    points: 3,
    make: (r) => {
      const x0 = r.pick([1, 2, -1] as const);
      const [u, w] = [r.int(-6, 6), r.nonzero(-5, 5)];
      const p = r.nonzero(-4, 4);
      // h(x) multiplies f(x): g'(x0) = h'(x0) f(x0) + h(x0) f'(x0)
      const H = r.pick([
        { tex: `x^{2} ${plus(p)}`, at: x0 * x0 + p, d: 2 * x0, dtex: '2x' },
        { tex: `${minus('x', -p)}`, at: x0 + p, d: 1, dtex: '1' },
        { tex: `x^{3} ${plus(p)}`, at: x0 ** 3 + p, d: 3 * x0 * x0, dtex: '3x^{2}' },
      ]);
      const value = H.d * u + H.at * w;
      const g = `g(x) = (${H.tex})f(x)`;
      const working = [`${m(`g'(x) = ${H.dtex === '1' ? '' : `${H.dtex}`}f(x) + (${H.tex})f'(x)`)}`, `${m(`g'(${x0}) = ${H.d} \\times ${u < 0 ? `(${u})` : u} + ${H.at < 0 ? `(${H.at})` : H.at} \\times ${w < 0 ? `(${w})` : w} = ${value}`)}`];
      const lim = `\\lim_{x \\to ${x0}} \\frac{f(x)${tail(-u)}}{${minus('x', x0)}} = ${w}`;
      return forms(r, [
        () => ({
          prompt: {
            en: `A polynomial ${m('f(x)')} has ${m(`f(${x0}) = ${u}`)} and ${m(`f'(${x0}) = ${w}`)}. For ${m(g)}, find ${m(`g'(${x0})`)}.`,
            ko: `다항함수 ${m('f(x)')}가 ${m(`f(${x0}) = ${u}`)}, ${m(`f'(${x0}) = ${w}`)}를 만족시킨다. 함수 ${m(g)}에 대하여 ${m(`g'(${x0})`)}의 값은?`,
          },
          value,
          solution: same(...working),
        }),
        () => ({
          prompt: {
            en: `A polynomial ${m('f(x)')} satisfies ${m(lim)}. For ${m(g)}, find ${m(`g'(${x0})`)}.`,
            ko: `다항함수 ${m('f(x)')}가 ${m(lim)}를 만족시킨다. 함수 ${m(g)}에 대하여 ${m(`g'(${x0})`)}의 값은?`,
          },
          value,
          solution: {
            en: [`The denominator goes to 0, so the numerator does too: ${m(`f(${x0}) = ${u}`)}, and then the limit is ${m(`f'(${x0}) = ${w}`)}.`, ...working.map((l) => `${l}.`)],
            ko: [`${m(`x \\to ${x0}`)}일 때 분모가 0으로 가므로 분자도 0으로 가야 하여 ${m(`f(${x0}) = ${u}`)}, 극한값은 ${m(`f'(${x0}) = ${w}`)}`, ...working],
          },
        }),
        () => ({
          prompt: {
            en: `A polynomial ${m('f(x)')} has ${m(`f(${x0}) = ${u}`)} and ${m(`f'(${x0}) = ${w}`)}. For ${m(g)}, find ${m(`\\lim_{h \\to 0} \\frac{g(${x0} + h) - g(${x0})}{h}`)}.`,
            ko: `다항함수 ${m('f(x)')}가 ${m(`f(${x0}) = ${u}`)}, ${m(`f'(${x0}) = ${w}`)}를 만족시킨다. 함수 ${m(g)}에 대하여 ${m(`\\lim_{h \\to 0} \\frac{g(${x0} + h) - g(${x0})}{h}`)}의 값은?`,
          },
          value,
          solution: {
            en: [`The limit is ${m(`g'(${x0})`)}.`, ...working.map((l) => `${l}.`)],
            ko: [`주어진 극한값은 ${m(`g'(${x0})`)}`, ...working],
          },
        }),
      ]);
    },
  },
  'exam-calc-integral-abs': {
    unit: 'calculus',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          // ∫₀ᵏ |c(x − a)| dx = c(a² + (k − a)²)/2
          const c = r.pick([2, 4, 6] as const);
          const a = r.int(1, 4);
          const k = a + r.int(1, 4);
          const value = (c * (a * a + (k - a) ** 2)) / 2;
          const body = polyTex([c, -c * a]);
          return {
            prompt: { en: `Find ${m(`\\int_{0}^{${k}} \\left|${body}\\right|dx`)}.`, ko: `${m(`\\int_{0}^{${k}} \\left|${body}\\right|dx`)}의 값은?` },
            value,
            solution: {
              en: [`${m(body)} is negative for ${m(`x < ${a}`)} and positive after: split at ${m(`x = ${a}`)}.`, `${m(`\\int_{0}^{${a}} (${polyTex([-c, c * a])})dx + \\int_{${a}}^{${k}} (${body})dx = ${(c * a * a) / 2} + ${(c * (k - a) ** 2) / 2} = ${value}`)}.`],
              ko: [`${m(body)}는 ${m(`x < ${a}`)}에서 음수, ${m(`x > ${a}`)}에서 양수이므로 ${m(`x = ${a}`)}에서 구간을 나눔`, `${m(`\\int_{0}^{${a}} (${polyTex([-c, c * a])})dx + \\int_{${a}}^{${k}} (${body})dx = ${(c * a * a) / 2} + ${(c * (k - a) ** 2) / 2} = ${value}`)}`],
            },
          };
        },
        () => {
          // f = 3x(x − 2j) = 3x² − 6jx, F = x³ − 3jx²: ∫₀ᵏ|f| = −2F(2j) + F(k)
          const j = r.int(1, 2);
          const k = 2 * j + r.int(1, 2);
          const F = (x: number) => x ** 3 - 3 * j * x * x;
          const [neg, pos] = [-F(2 * j), F(k) - F(2 * j)];
          const value = neg + pos;
          const body = polyTex([3, -6 * j, 0]);
          return {
            prompt: { en: `Find ${m(`\\int_{0}^{${k}} \\left|${body}\\right|dx`)}.`, ko: `${m(`\\int_{0}^{${k}} \\left|${body}\\right|dx`)}의 값은?` },
            value,
            solution: {
              en: [`${m(`${body} = 3x(x - ${2 * j})`)} is negative on ${m(`(0, ${2 * j})`)} and positive after.`, `${m(`-\\int_{0}^{${2 * j}} (${body})dx + \\int_{${2 * j}}^{${k}} (${body})dx = ${neg} + ${pos} = ${value}`)}.`],
              ko: [`${m(`${body} = 3x(x - ${2 * j})`)}는 ${m(`0 < x < ${2 * j}`)}에서 음수, ${m(`x > ${2 * j}`)}에서 양수`, `${m(`-\\int_{0}^{${2 * j}} (${body})dx + \\int_{${2 * j}}^{${k}} (${body})dx = ${neg} + ${pos} = ${value}`)}`],
            },
          };
        },
        () => {
          // ∫₋ₛᵗ c|x| dx = c(s² + t²)/2
          const c = r.pick([2, 4, 6] as const);
          const [s, t] = [r.int(1, 4), r.int(1, 5)];
          const value = (c * (s * s + t * t)) / 2;
          return {
            prompt: { en: `Find ${m(`\\int_{-${s}}^{${t}} ${c}|x|\\,dx`)}.`, ko: `${m(`\\int_{-${s}}^{${t}} ${c}|x|\\,dx`)}의 값은?` },
            value,
            solution: {
              en: [`Split at ${m('x = 0')}: ${m(`\\int_{-${s}}^{0} (-${c}x)dx + \\int_{0}^{${t}} ${c}x\\,dx`)}.`, `${m(`${(c * s * s) / 2} + ${(c * t * t) / 2} = ${value}`)}.`],
              ko: [`${m('x = 0')}에서 구간을 나누면 ${m(`\\int_{-${s}}^{0} (-${c}x)dx + \\int_{0}^{${t}} ${c}x\\,dx`)}`, `${m(`${(c * s * s) / 2} + ${(c * t * t) / 2} = ${value}`)}`],
            },
          };
        },
      ]),
  },
  'exam-calc-integral-extremum': {
    unit: 'calculus',
    points: 4,
    make: (r) => {
      // g(x) = ∫₀ˣ 3(t − α)(t − β) dt: local max at α, local min at β
      for (;;) {
        const al = r.int(-3, 2);
        const be = al + r.int(1, 4);
        if (be > 4) continue;
        const G = (x: number) => x ** 3 - (3 * (al + be) * x * x) / 2 + 3 * al * be * x;
        const [hiV, loV] = [G(al), G(be)];
        if (!Number.isInteger(hiV) || !Number.isInteger(loV)) continue;
        const f = polyTex([3, -3 * (al + be), 3 * al * be], 't');
        const Gtex = `x^{3} ${(al + be) === 0 ? '' : `${al + be > 0 ? '-' : '+'} ${frac(Math.abs(3 * (al + be)), 2)}x^{2}`} ${al * be === 0 ? '' : `${al * be > 0 ? '+' : '-'} ${Math.abs(3 * al * be)}x`}`.replace(/\s+/g, ' ').trim();
        const kind = r.int(0, 2);
        const ask = [
          { en: 'the local maximum value', ko: '극댓값은', value: hiV },
          { en: 'the local minimum value', ko: '극솟값은', value: loV },
          { en: 'the local maximum minus the local minimum', ko: '극댓값과 극솟값의 차는', value: hiV - loV },
        ][kind]!;
        const g = `g(x) = \\int_{0}^{x} \\left(${f}\\right)dt`;
        return {
          prompt: { en: `For ${m(g)}, find ${ask.en} of ${m('g(x)')}.`, ko: `함수 ${m(g)}의 ${ask.ko}?` },
          value: ask.value,
          solution: {
            en: [`${m(`g'(x) = ${polyTex([3, -3 * (al + be), 3 * al * be])} = 3${factor('x', al)}${factor('x', be)}`)}: local maximum at ${m(`x = ${al}`)}, local minimum at ${m(`x = ${be}`)}.`, `${m(`g(x) = ${Gtex}`)}, so ${m(`g(${al}) = ${hiV}`)} and ${m(`g(${be}) = ${loV}`)}.`, `The answer is ${m(String(ask.value))}.`],
            ko: [`${m(`g'(x) = ${polyTex([3, -3 * (al + be), 3 * al * be])} = 3${factor('x', al)}${factor('x', be)}`)}이므로 ${m(`x = ${al}`)}에서 극대, ${m(`x = ${be}`)}에서 극소`, `${m(`g(x) = ${Gtex}`)}이므로 ${m(`g(${al}) = ${hiV}`)}, ${m(`g(${be}) = ${loV}`)}`, `구하는 값은 ${m(String(ask.value))}`],
          },
        };
      }
    },
  },
};
