/**
 * Problems by unit for the basic and advanced levels: 대수 (algebra),
 * 미적분Ⅰ (calculus), 미적분Ⅱ (calc2), 확률과 통계 (stats) and 기하
 * (geometry). Like the exam problems they have one number for an answer
 * and the working in both languages, but each asks for one idea (basic)
 * or two put together (advanced). GEOMETRY_EXAM adds 기하 to the
 * 평가원-style problems.
 */
import { forms, frac, gcdInt, m, minus, plus, polyTex, same, type ExamTemplate } from './exam';


const C = (n: number, k: number): number => {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
};
const P = (n: number, k: number): number => {
  let r = 1;
  for (let i = 0; i < k; i++) r *= n - i;
  return r;
};
/** a probability n/d asked as q/p, p and q coprime: the answer is p + q */
const coprime = (n: number, d: number) => {
  const g = gcdInt(n, d) || 1;
  return { q: n / g, p: d / g };
};
const pq = {
  en: 'Write it as $$\\frac{q}{p}$$ with coprime natural numbers p and q, and give p + q.',
  ko: '(단, p와 q는 서로소인 자연수이다.)',
};
/** c·x as a coefficient in front of a letter: 3x, -x, x */
const coef = (c: number, v: string) => (c === 1 ? v : c === -1 ? `-${v}` : `${c}${v}`);
/** a coefficient in front of a function: 3e^x, -e^x, e^x */
const lead = (c: number) => (c === 1 ? '' : c === -1 ? '-' : String(c));
/** right triangles with whole sides: legs a, b and hypotenuse c */
const TRIPLES = [
  [3, 4, 5],
  [4, 3, 5],
  [6, 8, 10],
  [8, 6, 10],
  [5, 12, 13],
  [12, 5, 13],
] as const;
const vec = (a: readonly number[]) => `(${a.join(', ')})`;

// ======================================================================
// Basic: one idea each
// ======================================================================
export const BASIC_UNITS: Record<string, ExamTemplate> = {
  // ---------------- 수학Ⅰ
  'basic-alg-power': {
    unit: 'algebra',
    points: 2,
    make: (r) => {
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
  },
  'basic-alg-log': {
    unit: 'algebra',
    points: 2,
    make: (r) => {
      const b = r.pick([2, 3, 5] as const);
      const k = r.int(2, b === 2 ? 6 : 3);
      const p = r.pick(b === 2 ? [3, 5, 6, 7, 10] : b === 3 ? [2, 4, 5, 6] : [2, 3, 4, 6]);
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
  },
  'basic-alg-arithmetic': {
    unit: 'algebra',
    points: 2,
    make: (r) => {
      const [a, d, n] = [r.int(-9, 9), r.nonzero(-5, 5), r.int(5, 15)];
      const value = a + (n - 1) * d;
      return {
        prompt: {
          en: `An arithmetic sequence has ${m(`a_{1} = ${a}`)} and common difference ${m(String(d))}. Find ${m(`a_{${n}}`)}.`,
          ko: `첫째항이 ${m(String(a))}이고 공차가 ${m(String(d))}인 등차수열 ${m('\\{a_{n}\\}')}에 대하여 ${m(`a_{${n}}`)}의 값은?`,
        },
        value,
        solution: {
          en: [`${m(`a_{n} = a_{1} + (n - 1)d`)}, so ${m(`a_{${n}} = ${a} + ${n - 1} \\times (${d}) = ${value}`)}.`],
          ko: [`${m(`a_{n} = a_{1} + (n - 1)d`)}이므로 ${m(`a_{${n}} = ${a} + ${n - 1} \\times (${d}) = ${value}`)}`],
        },
      };
    },
  },
  'basic-alg-trig': {
    unit: 'algebra',
    points: 2,
    make: (r) => {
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
        solution: {
          en: [`${m(`${first[0]} = ${half(first[1])}`)} and ${m(`${second[0]} = ${half(second[1])}`)}.`, `${m(`${a} \\times \\left(${half(first[1])}\\right) ${b < 0 ? '-' : '+'} ${Math.abs(b)} \\times \\left(${half(second[1])}\\right) = ${value}`)}.`],
          ko: [`${m(`${first[0]} = ${half(first[1])}`)}, ${m(`${second[0]} = ${half(second[1])}`)}`, `${m(`${a} \\times \\left(${half(first[1])}\\right) ${b < 0 ? '-' : '+'} ${Math.abs(b)} \\times \\left(${half(second[1])}\\right) = ${value}`)}`],
        },
      };
    },
  },

  // ---------------- 수학Ⅱ
  'basic-calc-limit': {
    unit: 'calculus',
    points: 2,
    make: (r) => {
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
  },
  'basic-calc-derivative': {
    unit: 'calculus',
    points: 2,
    make: (r) => {
      const [p, q, s, t] = [r.nonzero(-3, 3), r.int(-5, 5), r.int(-6, 6), r.int(-9, 9)];
      const a = r.int(-3, 3);
      const value = 3 * p * a * a + 2 * q * a + s;
      return {
        prompt: {
          en: `For ${m(`f(x) = ${polyTex([p, q, s, t])}`)}, find ${m(`f'(${a})`)}.`,
          ko: `함수 ${m(`f(x) = ${polyTex([p, q, s, t])}`)}에 대하여 ${m(`f'(${a})`)}의 값은?`,
        },
        value,
        solution: {
          en: [`${m(`f'(x) = ${polyTex([3 * p, 2 * q, s])}`)}.`, `${m(`f'(${a}) = ${value}`)}.`],
          ko: [`${m(`f'(x) = ${polyTex([3 * p, 2 * q, s])}`)}`, `${m(`f'(${a}) = ${value}`)}`],
        },
      };
    },
  },
  'basic-calc-definite': {
    unit: 'calculus',
    points: 2,
    make: (r) => {
      const [c, d, e, k] = [r.nonzero(-2, 3), r.int(-3, 3), r.int(-5, 5), r.int(1, 3)];
      const integrand = polyTex([3 * c, 2 * d, e]);
      const value = c * k ** 3 + d * k * k + e * k;
      return {
        prompt: { en: `Find ${m(`\\int_{0}^{${k}} \\left(${integrand}\\right)dx`)}.`, ko: `${m(`\\int_{0}^{${k}} \\left(${integrand}\\right)dx`)}의 값은?` },
        value,
        solution: {
          en: [`An antiderivative is ${m(polyTex([c, d, e, 0]))}.`, `At ${m(`x = ${k}`)} minus at ${m('x = 0')}: ${m(String(value))}.`],
          ko: [`부정적분은 ${m(polyTex([c, d, e, 0]))}`, `${m(`x = ${k}`)}일 때의 값에서 ${m('x = 0')}일 때의 값을 빼면 ${m(String(value))}`],
        },
      };
    },
  },

  // ---------------- 미적분
  'basic-c2-seq-limit': {
    unit: 'calc2',
    points: 2,
    make: (r) => {
      const [c, v, b, d] = [r.int(1, 5), r.nonzero(-6, 6), r.int(-9, 9), r.int(1, 9)];
      const top = polyTex([c * v, b], 'n');
      const bottom = polyTex([c, d], 'n');
      return {
        prompt: { en: `Find ${m(`\\lim_{n \\to \\infty} \\frac{${top}}{${bottom}}`)}.`, ko: `${m(`\\lim_{n \\to \\infty} \\frac{${top}}{${bottom}}`)}의 값은?` },
        value: v,
        solution: {
          en: [`Divide top and bottom by ${m('n')}: ${m(`\\frac{${c * v} ${plus(b)}/n}{${c} ${plus(d)}/n} \\to \\frac{${c * v}}{${c}} = ${v}`)}.`],
          ko: [`분모, 분자를 ${m('n')}으로 나누면 ${m(`\\frac{${c * v} ${plus(b)}/n}{${c} ${plus(d)}/n} \\to \\frac{${c * v}}{${c}} = ${v}`)}`],
        },
      };
    },
  },
  'basic-c2-trig-limit': {
    unit: 'calc2',
    points: 2,
    make: (r) => {
      const [b, v] = [r.int(1, 4), r.int(1, 5)];
      const a = b * v;
      const fn = r.pick(['sin', 'tan'] as const);
      const lim = `\\lim_{x \\to 0} \\frac{\\${fn} ${a}x}{${b === 1 ? '' : b}x}`;
      return {
        prompt: { en: `Find ${m(lim)}.`, ko: `${m(lim)}의 값은?` },
        value: v,
        solution: {
          en: [`${m(`\\frac{\\${fn} ${a}x}{${a}x} \\to 1`)}, so the limit is ${m(`\\frac{${a}}{${b}} = ${v}`)}.`],
          ko: [`${m(`\\frac{\\${fn} ${a}x}{${a}x} \\to 1`)}이므로 극한값은 ${m(`\\frac{${a}}{${b}} = ${v}`)}`],
        },
      };
    },
  },
  'basic-c2-exp-derivative': {
    unit: 'calc2',
    points: 2,
    make: (r) => {
      const [k, a, c] = [r.int(1, 5), r.nonzero(-3, 3), r.int(-6, 6)];
      if (r.int(0, 1)) {
        // f(x) = k e^(ax) + c x  →  f'(0) = ka + c
        const value = k * a + c;
        const f = `${k === 1 ? '' : k}e^{${coef(a, 'x')}} ${c === 0 ? '' : c < 0 ? `- ${coef(-c, 'x')}` : `+ ${coef(c, 'x')}`}`.trim();
        return {
          prompt: { en: `For ${m(`f(x) = ${f}`)}, find ${m("f'(0)")}.`, ko: `함수 ${m(`f(x) = ${f}`)}에 대하여 ${m("f'(0)")}의 값은?` },
          value,
          solution: {
            en: [`${m(`f'(x) = ${lead(k * a)}e^{${coef(a, 'x')}} ${c === 0 ? '' : plus(c)}`)}.`, `${m(`f'(0) = ${k * a} ${plus(c)} = ${value}`)}.`],
            ko: [`${m(`f'(x) = ${lead(k * a)}e^{${coef(a, 'x')}} ${c === 0 ? '' : plus(c)}`)}`, `${m(`f'(0) = ${k * a} ${plus(c)} = ${value}`)}`],
          },
        };
      }
      // f(x) = k ln(ax + 1)... with a > 0 so it is defined at 0
      const b = Math.abs(a);
      const value = k * b;
      const f = `${k === 1 ? '' : k}\\ln(${coef(b, 'x')} + 1)`;
      return {
        prompt: { en: `For ${m(`f(x) = ${f}`)}, find ${m("f'(0)")}.`, ko: `함수 ${m(`f(x) = ${f}`)}에 대하여 ${m("f'(0)")}의 값은?` },
        value,
        solution: {
          en: [`${m(`f'(x) = \\frac{${k * b}}{${coef(b, 'x')} + 1}`)}.`, `${m(`f'(0) = ${value}`)}.`],
          ko: [`${m(`f'(x) = \\frac{${k * b}}{${coef(b, 'x')} + 1}`)}`, `${m(`f'(0) = ${value}`)}`],
        },
      };
    },
  },

  // ---------------- 확률과 통계
  'basic-st-perm': {
    unit: 'stats',
    points: 2,
    make: (r) => {
      const [n, k] = [r.int(4, 8), r.int(2, 3)];
      const seq = Array.from({ length: k }, (_, j) => n - j).join(' \\times ');
      const Pn = `{}_{${n}}\\mathrm{P}_{${k}}`;
      const Cn = `{}_{${n}}\\mathrm{C}_{${k}}`;
      return forms(r, [
        () => ({
          prompt: { en: `Find ${m(Pn)}.`, ko: `${m(Pn)}의 값은?` },
          value: P(n, k),
          solution: same(`${m(`${Pn} = ${seq} = ${P(n, k)}`)}`),
        }),
        () => ({
          prompt: { en: `Find ${m(Cn)}.`, ko: `${m(Cn)}의 값은?` },
          value: C(n, k),
          solution: same(`${m(`${Cn} = \\frac{${seq}}{${k}!} = ${C(n, k)}`)}`),
        }),
        () => ({
          prompt: {
            en: `In how many ways can ${m(String(k))} of ${m(String(n))} different books be chosen and set in a row on a shelf?`,
            ko: `서로 다른 ${m(String(n))}권의 책 중에서 ${m(String(k))}권을 택하여 책꽂이에 일렬로 꽂는 경우의 수는?`,
          },
          value: P(n, k),
          solution: {
            en: [`Choosing in order: ${m(`${Pn} = ${seq} = ${P(n, k)}`)}.`],
            ko: [`순서를 생각하여 택하므로 ${m(`${Pn} = ${seq} = ${P(n, k)}`)}`],
          },
        }),
        () => {
          const d = r.int(1, 3);
          const N = 2 * k + d;
          return {
            prompt: {
              en: `A natural number ${m('n')} has ${m(`{}_{n}\\mathrm{C}_{${k}} = {}_{n}\\mathrm{C}_{${k + d}}`)}. Find ${m('n')}.`,
              ko: `자연수 ${m('n')}에 대하여 ${m(`{}_{n}\\mathrm{C}_{${k}} = {}_{n}\\mathrm{C}_{${k + d}}`)}일 때, ${m('n')}의 값은?`,
            },
            value: N,
            solution: {
              en: [`${m('{}_{n}\\mathrm{C}_{r} = {}_{n}\\mathrm{C}_{n - r}')} and ${m(`${k} \\ne ${k + d}`)}, so ${m(`n - ${k} = ${k + d}`)}.`, `${m(`n = ${N}`)}.`],
              ko: [`${m('{}_{n}\\mathrm{C}_{r} = {}_{n}\\mathrm{C}_{n - r}')}이고 ${m(`${k} \\ne ${k + d}`)}이므로 ${m(`n - ${k} = ${k + d}`)}`, `${m(`n = ${N}`)}`],
            },
          };
        },
      ]);
    },
  },
  'basic-st-linear': {
    unit: 'stats',
    points: 2,
    make: (r) => {
      const [a, b] = [r.nonzero(-4, 4), r.int(-6, 6)];
      const [E, V, s] = [r.int(1, 9), r.int(1, 6), r.int(1, 5)];
      const Y = `${coef(a, 'X')} ${b === 0 ? '' : plus(b)}`.trim();
      const given = (t: string) => ({ en: `A random variable has ${m(t)}.`, ko: `확률변수 ${m('X')}에 대하여 ${m(t)}일 때,` });
      return forms(r, [
        () => {
          const value = a * E + b;
          const g = given(`\\mathrm{E}(X) = ${E}`);
          return {
            prompt: { en: `${g.en} Find ${m(`\\mathrm{E}(${Y})`)}.`, ko: `${g.ko} ${m(`\\mathrm{E}(${Y})`)}의 값은?` },
            value,
            solution: same(`${m(`\\mathrm{E}(aX + b) = a\\mathrm{E}(X) + b = ${value}`)}`),
          };
        },
        () => {
          const value = a * a * V;
          const g = given(`\\mathrm{V}(X) = ${V}`);
          return {
            prompt: { en: `${g.en} Find ${m(`\\mathrm{V}(${Y})`)}.`, ko: `${g.ko} ${m(`\\mathrm{V}(${Y})`)}의 값은?` },
            value,
            solution: same(`${m(`\\mathrm{V}(aX + b) = a^{2}\\mathrm{V}(X) = ${a * a} \\times ${V} = ${value}`)}`),
          };
        },
        () => {
          const value = Math.abs(a) * s;
          const g = given(`\\sigma(X) = ${s}`);
          return {
            prompt: { en: `${g.en} Find ${m(`\\sigma(${Y})`)}.`, ko: `${g.ko} ${m(`\\sigma(${Y})`)}의 값은?` },
            value,
            solution: same(`${m(`\\sigma(aX + b) = |a|\\sigma(X) = ${Math.abs(a)} \\times ${s} = ${value}`)}`),
          };
        },
        () => {
          const value = V + E * E;
          return {
            prompt: {
              en: `A random variable has ${m(`\\mathrm{E}(X) = ${E}`)} and ${m(`\\mathrm{V}(X) = ${V}`)}. Find ${m('\\mathrm{E}(X^{2})')}.`,
              ko: `확률변수 ${m('X')}에 대하여 ${m(`\\mathrm{E}(X) = ${E}`)}, ${m(`\\mathrm{V}(X) = ${V}`)}일 때, ${m('\\mathrm{E}(X^{2})')}의 값은?`,
            },
            value,
            solution: same(`${m(`\\mathrm{E}(X^{2}) = \\mathrm{V}(X) + \\{\\mathrm{E}(X)\\}^{2} = ${V} + ${E * E} = ${value}`)}`),
          };
        },
      ]);
    },
  },
  'basic-st-coins': {
    unit: 'stats',
    points: 2,
    make: (r) => {
      const n = r.int(3, 5);
      return forms(r, [
        () => {
          const k = r.int(1, n - 1);
          const { q, p } = coprime(C(n, k), 2 ** n);
          const work = `{}_{${n}}\\mathrm{C}_{${k}} \\left(\\frac{1}{2}\\right)^{${n}} = \\frac{${C(n, k)}}{${2 ** n}} = ${frac(C(n, k), 2 ** n)}`;
          return {
            prompt: {
              en: `A coin is tossed ${n} times. The probability of exactly ${k} heads is ${m('\\frac{q}{p}')}. ${pq.en}`,
              ko: `한 개의 동전을 ${n}번 던질 때, 앞면이 정확히 ${k}번 나올 확률은 ${m('\\frac{q}{p}')}이다. ${m('p + q')}의 값은? ${pq.ko}`,
            },
            value: p + q,
            solution: { en: [`${m(work)}, so ${m(`p + q = ${p + q}`)}.`], ko: [`${m(work)}이므로 ${m(`p + q = ${p + q}`)}`] },
          };
        },
        () => {
          const [q, p] = [2 ** n - 1, 2 ** n];
          return {
            prompt: {
              en: `A coin is tossed ${n} times. The probability of at least one head is ${m('\\frac{q}{p}')}. ${pq.en}`,
              ko: `한 개의 동전을 ${n}번 던질 때, 앞면이 적어도 한 번 나올 확률은 ${m('\\frac{q}{p}')}이다. ${m('p + q')}의 값은? ${pq.ko}`,
            },
            value: p + q,
            solution: {
              en: [`The complement is no heads at all: ${m(`1 - \\left(\\frac{1}{2}\\right)^{${n}} = \\frac{${q}}{${p}}`)}, so ${m(`p + q = ${p + q}`)}.`],
              ko: [`여사건은 앞면이 한 번도 나오지 않는 경우이므로 ${m(`1 - \\left(\\frac{1}{2}\\right)^{${n}} = \\frac{${q}}{${p}}`)}, ${m(`p + q = ${p + q}`)}`],
            },
          };
        },
        () => {
          const sum = r.pick([3, 4, 5, 6, 8, 9, 10, 11] as const);
          const ways = 6 - Math.abs(sum - 7);
          const { q, p } = coprime(ways, 36);
          return {
            prompt: {
              en: `Two dice are thrown. The probability that the numbers add up to ${m(String(sum))} is ${m('\\frac{q}{p}')}. ${pq.en}`,
              ko: `한 개의 주사위를 두 번 던질 때, 나오는 두 눈의 수의 합이 ${m(String(sum))}일 확률은 ${m('\\frac{q}{p}')}이다. ${m('p + q')}의 값은? ${pq.ko}`,
            },
            value: p + q,
            solution: {
              en: [`Pairs with sum ${sum}: ${m(String(ways))} of the ${m('36')}.`, `${m(`\\frac{${ways}}{36} = ${frac(ways, 36)}`)}, so ${m(`p + q = ${p + q}`)}.`],
              ko: [`두 눈의 수의 합이 ${sum}인 경우는 ${m('36')}가지 중 ${m(String(ways))}가지`, `${m(`\\frac{${ways}}{36} = ${frac(ways, 36)}`)}이므로 ${m(`p + q = ${p + q}`)}`],
            },
          };
        },
      ]);
    },
  },

  // ---------------- 기하
  'basic-geo-dot': {
    unit: 'geometry',
    points: 2,
    make: (r) => {
      const a = [r.nonzero(-5, 5), r.int(-5, 5)];
      const b = [r.int(-5, 5), r.nonzero(-5, 5)];
      const dot = a[0]! * b[0]! + a[1]! * b[1]!;
      const vecs = { en: `For ${m(`\\vec{a} = ${vec(a)}`)} and ${m(`\\vec{b} = ${vec(b)}`)}`, ko: `두 벡터 ${m(`\\vec{a} = ${vec(a)}`)}, ${m(`\\vec{b} = ${vec(b)}`)}에 대하여` };
      return forms(r, [
        () => ({
          prompt: { en: `${vecs.en}, find ${m('\\vec{a} \\cdot \\vec{b}')}.`, ko: `${vecs.ko} ${m('\\vec{a} \\cdot \\vec{b}')}의 값은?` },
          value: dot,
          solution: same(`${m(`\\vec{a} \\cdot \\vec{b} = (${a[0]})(${b[0]}) + (${a[1]})(${b[1]}) = ${dot}`)}`),
        }),
        () => {
          const aa = a[0]! ** 2 + a[1]! ** 2;
          const value = aa + dot;
          return {
            prompt: { en: `${vecs.en}, find ${m('\\vec{a} \\cdot (\\vec{a} + \\vec{b})')}.`, ko: `${vecs.ko} ${m('\\vec{a} \\cdot (\\vec{a} + \\vec{b})')}의 값은?` },
            value,
            solution: same(`${m(`\\vec{a} \\cdot (\\vec{a} + \\vec{b}) = |\\vec{a}|^{2} + \\vec{a} \\cdot \\vec{b} = ${aa} ${plus(dot)} = ${value}`)}`),
          };
        },
        () => {
          const p = 2 * r.int(1, 3);
          const q = r.int(1, 5);
          const [angle, cos, sign] = r.pick([['\\frac{\\pi}{3}', '\\frac{1}{2}', 1], ['\\frac{2}{3}\\pi', '-\\frac{1}{2}', -1]] as const);
          const value = (sign * p * q) / 2;
          return {
            prompt: {
              en: `Vectors with ${m(`|\\vec{a}| = ${p}`)} and ${m(`|\\vec{b}| = ${q}`)} make the angle ${m(angle)}. Find ${m('\\vec{a} \\cdot \\vec{b}')}.`,
              ko: `두 벡터 ${m('\\vec{a}, \\vec{b}')}에 대하여 ${m(`|\\vec{a}| = ${p}`)}, ${m(`|\\vec{b}| = ${q}`)}이고 두 벡터가 이루는 각의 크기가 ${m(angle)}일 때, ${m('\\vec{a} \\cdot \\vec{b}')}의 값은?`,
            },
            value,
            solution: same(`${m(`\\vec{a} \\cdot \\vec{b} = |\\vec{a}||\\vec{b}|\\cos ${angle} = ${p} \\times ${q} \\times \\left(${cos}\\right) = ${value}`)}`),
          };
        },
        () => {
          // the unknown sits where b's entry is nonzero
          const k = a[1]!;
          return {
            prompt: {
              en: `For ${m(`\\vec{a} = (${a[0]}, k)`)} and ${m(`\\vec{b} = ${vec(b)}`)}, ${m(`\\vec{a} \\cdot \\vec{b} = ${dot}`)}. Find ${m('k')}.`,
              ko: `두 벡터 ${m(`\\vec{a} = (${a[0]}, k)`)}, ${m(`\\vec{b} = ${vec(b)}`)}에 대하여 ${m(`\\vec{a} \\cdot \\vec{b} = ${dot}`)}일 때, ${m('k')}의 값은?`,
            },
            value: k,
            solution: same(`${m(`${a[0]! * b[0]! === 0 ? '' : `${a[0]! * b[0]!} `}${a[0]! * b[0]! === 0 ? coef(b[1]!, 'k') : `${plus(b[1]!)}k`.replace(/([+-] )1k$/, '$1k')} = ${dot}`)}`, `${m(`k = ${k}`)}`),
          };
        },
      ]);
    },
  },
  'basic-geo-length': {
    unit: 'geometry',
    points: 2,
    make: (r) => {
      const [x, y, len] = r.pick(TRIPLES);
      const sx = r.pick([1, -1]) * x;
      const sy = r.pick([1, -1]) * y;
      const a = [r.int(-5, 5), r.int(-5, 5)];
      // b is chosen so that the asked combination comes out (sx, sy)
      const ask = (label: string, b: number[]) => ({
        prompt: {
          en: `For ${m(`\\vec{a} = ${vec(a)}`)} and ${m(`\\vec{b} = ${vec(b)}`)}, find ${m(`|${label}|`)}.`,
          ko: `두 벡터 ${m(`\\vec{a} = ${vec(a)}`)}, ${m(`\\vec{b} = ${vec(b)}`)}에 대하여 ${m(`|${label}|`)}의 값은?`,
        },
        value: len,
        solution: same(`${m(`${label} = (${sx}, ${sy})`)}`, `${m(`|${label}| = \\sqrt{${sx * sx} + ${sy * sy}} = ${len}`)}`),
      });
      return forms(r, [
        () => ask('\\vec{a} + \\vec{b}', [sx - a[0]!, sy - a[1]!]),
        () => ask('\\vec{a} - \\vec{b}', [a[0]! - sx, a[1]! - sy]),
        () => ask('2\\vec{a} + \\vec{b}', [sx - 2 * a[0]!, sy - 2 * a[1]!]),
        () => ({
          prompt: {
            en: `The vector ${m(`\\vec{a} = (${sx}, k)`)} has ${m(`|\\vec{a}| = ${len}`)} and ${m('k > 0')}. Find ${m('k')}.`,
            ko: `벡터 ${m(`\\vec{a} = (${sx}, k)`)}에 대하여 ${m(`|\\vec{a}| = ${len}`)}일 때, 양수 ${m('k')}의 값은?`,
          },
          value: y,
          solution: same(`${m(`${sx * sx} + k^{2} = ${len * len}`)}, ${m(`k^{2} = ${y * y}`)}`, `${m(`k = ${y}`)}`),
        }),
      ]);
    },
  },
  'basic-geo-conic': {
    unit: 'geometry',
    points: 2,
    make: (r) => {
      const p = r.nonzero(-6, 6);
      const [b, c, a] = r.pick([[4, 3, 5], [3, 4, 5], [8, 6, 10], [6, 8, 10], [12, 5, 13], [5, 12, 13]] as const);
      return forms(r, [
        () => ({
          prompt: {
            en: `The parabola ${m(`y^{2} = ${4 * p}x`)} has focus ${m('(a, 0)')}. Find ${m('a')}.`,
            ko: `포물선 ${m(`y^{2} = ${4 * p}x`)}의 초점의 좌표가 ${m('(a, 0)')}일 때, ${m('a')}의 값은?`,
          },
          value: p,
          solution: {
            en: [`${m('y^{2} = 4px')} has focus ${m('(p, 0)')}; here ${m(`4p = ${4 * p}`)}, so ${m(`p = ${p}`)}.`],
            ko: [`포물선 ${m('y^{2} = 4px')}의 초점은 ${m('(p, 0)')}이고 ${m(`4p = ${4 * p}`)}이므로 ${m(`p = ${p}`)}`],
          },
        }),
        () => ({
          prompt: {
            en: `The parabola ${m(`x^{2} = ${4 * p}y`)} has the directrix ${m('y = k')}. Find ${m('k')}.`,
            ko: `포물선 ${m(`x^{2} = ${4 * p}y`)}의 준선의 방정식이 ${m('y = k')}일 때, ${m('k')}의 값은?`,
          },
          value: -p,
          solution: {
            en: [`${m('x^{2} = 4py')} has the directrix ${m('y = -p')}; here ${m(`p = ${p}`)}, so ${m(`k = ${-p}`)}.`],
            ko: [`포물선 ${m('x^{2} = 4py')}의 준선은 ${m('y = -p')}이고 ${m(`p = ${p}`)}이므로 ${m(`k = ${-p}`)}`],
          },
        }),
        () => ({
          prompt: {
            en: `The ellipse ${m(`\\frac{x^{2}}{${a * a}} + \\frac{y^{2}}{${b * b}} = 1`)} has foci ${m('(c, 0)')} and ${m('(-c, 0)')} with ${m('c > 0')}. Find ${m('c')}.`,
            ko: `타원 ${m(`\\frac{x^{2}}{${a * a}} + \\frac{y^{2}}{${b * b}} = 1`)}의 두 초점의 좌표가 ${m('(c, 0)')}, ${m('(-c, 0)')}일 때, 양수 ${m('c')}의 값은?`,
          },
          value: c,
          solution: {
            en: [`${m(`c^{2} = ${a * a} - ${b * b} = ${c * c}`)}, so ${m(`c = ${c}`)}.`],
            ko: [`${m(`c^{2} = ${a * a} - ${b * b} = ${c * c}`)}이므로 ${m(`c = ${c}`)}`],
          },
        }),
        () => {
          const [h, t] = [r.int(1, 4), r.int(2, 4)];
          return {
            prompt: {
              en: `One asymptote of the hyperbola ${m(`\\frac{x^{2}}{${h * h}} - \\frac{y^{2}}{${(h * t) ** 2}} = 1`)} is ${m('y = kx')} with ${m('k > 0')}. Find ${m('k')}.`,
              ko: `쌍곡선 ${m(`\\frac{x^{2}}{${h * h}} - \\frac{y^{2}}{${(h * t) ** 2}} = 1`)}의 점근선 중 기울기가 양수인 직선이 ${m('y = kx')}일 때, ${m('k')}의 값은?`,
            },
            value: t,
            solution: {
              en: [`The asymptotes of ${m('\\frac{x^{2}}{a^{2}} - \\frac{y^{2}}{b^{2}} = 1')} are ${m('y = \\pm\\frac{b}{a}x')}.`, `${m(`k = \\frac{${h * t}}{${h}} = ${t}`)}.`],
              ko: [`쌍곡선 ${m('\\frac{x^{2}}{a^{2}} - \\frac{y^{2}}{b^{2}} = 1')}의 점근선은 ${m('y = \\pm\\frac{b}{a}x')}`, `${m(`k = \\frac{${h * t}}{${h}} = ${t}`)}`],
            },
          };
        },
      ]);
    },
  },
  'basic-geo-space': {
    unit: 'geometry',
    points: 2,
    make: (r) => {
      const A = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)];
      return forms(r, [
        () => {
          const [dx, dy, dz, d] = r.pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [2, 1, 2, 3], [6, 2, 3, 7]] as const);
          const s = [r.pick([1, -1]), r.pick([1, -1]), r.pick([1, -1])];
          const B = [A[0]! + s[0]! * dx, A[1]! + s[1]! * dy, A[2]! + s[2]! * dz];
          return {
            prompt: {
              en: `Find the distance between ${m(`\\mathrm{A}${vec(A)}`)} and ${m(`\\mathrm{B}${vec(B)}`)}.`,
              ko: `좌표공간의 두 점 ${m(`\\mathrm{A}${vec(A)}`)}, ${m(`\\mathrm{B}${vec(B)}`)} 사이의 거리는?`,
            },
            value: d,
            solution: same(`${m(`\\overline{\\mathrm{AB}} = \\sqrt{${dx}^{2} + ${dy}^{2} + ${dz}^{2}} = \\sqrt{${d * d}} = ${d}`)}`),
          };
        },
        () => {
          const M = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)];
          const B = M.map((v, k) => 2 * v - A[k]!);
          const value = M[0]! + M[1]! + M[2]!;
          return {
            prompt: {
              en: `The midpoint of ${m(`\\mathrm{A}${vec(A)}`)} and ${m(`\\mathrm{B}${vec(B)}`)} is ${m('(a, b, c)')}. Find ${m('a + b + c')}.`,
              ko: `좌표공간의 두 점 ${m(`\\mathrm{A}${vec(A)}`)}, ${m(`\\mathrm{B}${vec(B)}`)}에 대하여 선분 ${m('\\mathrm{AB}')}의 중점의 좌표가 ${m('(a, b, c)')}일 때, ${m('a + b + c')}의 값은?`,
            },
            value,
            solution: same(`${m(`\\left(\\frac{${A[0]} + (${B[0]})}{2}, \\frac{${A[1]} + (${B[1]})}{2}, \\frac{${A[2]} + (${B[2]})}{2}\\right) = ${vec(M)}`)}`, `${m(`a + b + c = ${value}`)}`),
          };
        },
        () => {
          const [y, z, len] = r.pick(TRIPLES);
          const P = [A[0]!, r.pick([1, -1]) * y, r.pick([1, -1]) * z];
          const value = 2 * len;
          return {
            prompt: {
              en: `${m('\\mathrm{B}')} is the reflection of ${m(`\\mathrm{A}${vec(P)}`)} in the x-axis. Find ${m('\\overline{\\mathrm{AB}}')}.`,
              ko: `좌표공간의 점 ${m(`\\mathrm{A}${vec(P)}`)}를 ${m('x')}축에 대하여 대칭이동한 점을 ${m('\\mathrm{B}')}라 할 때, 선분 ${m('\\mathrm{AB}')}의 길이는?`,
            },
            value,
            solution: same(`${m(`\\mathrm{B}(${P[0]}, ${-P[1]!}, ${-P[2]!})`)}`, `${m(`\\overline{\\mathrm{AB}} = \\sqrt{0^{2} + ${2 * y}^{2} + ${2 * z}^{2}} = ${value}`)}`),
          };
        },
      ]);
    },
  },
};

// ======================================================================
// Advanced: two ideas each
// ======================================================================
export const ADVANCED_UNITS: Record<string, ExamTemplate> = {
  // ---------------- 수학Ⅰ
  'adv-alg-log-system': {
    unit: 'algebra',
    points: 3,
    make: (r) => {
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
  },
  'adv-alg-geometric': {
    unit: 'algebra',
    points: 3,
    make: (r) => {
      const [a, q] = [r.int(1, 3), r.pick([2, 3] as const)];
      const value = a * q ** 5;
      return {
        prompt: {
          en: `A geometric sequence of positive numbers has ${m(`a_{2} = ${a * q}`)} and ${m(`a_{4} = ${a * q ** 3}`)}. Find ${m('a_{6}')}.`,
          ko: `모든 항이 양수인 등비수열 ${m('\\{a_{n}\\}')}에 대하여 ${m(`a_{2} = ${a * q}`)}, ${m(`a_{4} = ${a * q ** 3}`)}일 때, ${m('a_{6}')}의 값은?`,
        },
        value,
        solution: {
          en: [`${m(`\\frac{a_{4}}{a_{2}} = r^{2} = ${q * q}`)}, so ${m(`r = ${q}`)}.`, `${m(`a_{6} = a_{4} r^{2} = ${a * q ** 3} \\times ${q * q} = ${value}`)}.`],
          ko: [`${m(`\\frac{a_{4}}{a_{2}} = r^{2} = ${q * q}`)}이므로 공비 ${m(`r = ${q}`)}`, `${m(`a_{6} = a_{4} r^{2} = ${a * q ** 3} \\times ${q * q} = ${value}`)}`],
        },
      };
    },
  },
  'adv-alg-sigma': {
    unit: 'algebra',
    points: 3,
    make: (r) => {
      const [n, c] = [r.int(4, 10), r.nonzero(-5, 5)];
      const sq = (n * (n + 1) * (2 * n + 1)) / 6;
      const value = sq + c * n;
      const body = `k^{2} ${c === 0 ? '' : plus(c)}`.trim();
      return {
        prompt: { en: `Find ${m(`\\sum_{k=1}^{${n}} \\left(${body}\\right)`)}.`, ko: `${m(`\\sum_{k=1}^{${n}} \\left(${body}\\right)`)}의 값은?` },
        value,
        solution: {
          en: [`${m(`\\sum_{k=1}^{${n}} k^{2} = \\frac{${n} \\times ${n + 1} \\times ${2 * n + 1}}{6} = ${sq}`)}.`, `Add ${m(`${n} \\times (${c})`)}: ${m(String(value))}.`],
          ko: [`${m(`\\sum_{k=1}^{${n}} k^{2} = \\frac{${n} \\times ${n + 1} \\times ${2 * n + 1}}{6} = ${sq}`)}`, `여기에 ${m(`${n} \\times (${c})`)}를 더하면 ${m(String(value))}`],
        },
      };
    },
  },
  'adv-alg-trig-max': {
    unit: 'algebra',
    points: 3,
    make: (r) => {
      const [a, b, R] = r.pick(TRIPLES);
      const c = r.nonzero(-6, 6);
      const value = R + c;
      const f = `${a}\\sin x + ${b}\\cos x ${c === 0 ? '' : plus(c)}`.trim();
      return {
        prompt: { en: `Find the maximum value of ${m(`f(x) = ${f}`)}.`, ko: `함수 ${m(`f(x) = ${f}`)}의 최댓값은?` },
        value,
        solution: {
          en: [`${m(`${a}\\sin x + ${b}\\cos x = ${R}\\sin(x + \\alpha)`)} with ${m(`\\sqrt{${a * a} + ${b * b}} = ${R}`)}.`, `Its largest value is ${m(String(R))}, so the maximum is ${m(`${R} ${plus(c)} = ${value}`)}.`],
          ko: [`${m(`${a}\\sin x + ${b}\\cos x = ${R}\\sin(x + \\alpha)`)} (${m(`\\sqrt{${a * a} + ${b * b}} = ${R}`)})`, `최댓값은 ${m(`${R} ${plus(c)} = ${value}`)}`],
        },
      };
    },
  },

  // ---------------- 수학Ⅱ
  'adv-calc-local-max': {
    unit: 'calculus',
    points: 3,
    make: (r) => {
      const [a, c] = [r.int(1, 3), r.int(-6, 6)];
      const value = 2 * a ** 3 + c;
      const f = polyTex([1, 0, -3 * a * a, c]);
      return {
        prompt: { en: `Find the local maximum value of ${m(`f(x) = ${f}`)}.`, ko: `함수 ${m(`f(x) = ${f}`)}의 극댓값은?` },
        value,
        solution: {
          en: [`${m(`f'(x) = 3x^{2} - ${3 * a * a} = 3(x + ${a})(x - ${a})`)}.`, `${m("f'")} changes from + to − at ${m(`x = -${a}`)}: ${m(`f(-${a}) = ${value}`)}.`],
          ko: [`${m(`f'(x) = 3x^{2} - ${3 * a * a} = 3(x + ${a})(x - ${a})`)}`, `${m(`x = -${a}`)}의 좌우에서 ${m("f'(x)")}의 부호가 양에서 음으로 바뀌므로 극댓값은 ${m(`f(-${a}) = ${value}`)}`],
        },
      };
    },
  },
  'adv-calc-tangent': {
    unit: 'calculus',
    points: 3,
    make: (r) => {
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
          en: [`The point is ${m(`(${a}, ${fa})`)} and the slope is ${m(`y' = 2x ${plus(b)} = ${slope}`)}.`, `Tangent: ${m(`y = ${slope}(${minus('x', a)}) ${plus(fa)}`)}; at ${m('x = 0')}, ${m(`k = ${value}`)}.`],
          ko: [`접점은 ${m(`(${a}, ${fa})`)}, 기울기는 ${m(`y' = 2x ${plus(b)} = ${slope}`)}`, `접선 ${m(`y = ${slope}(${minus('x', a)}) ${plus(fa)}`)}에 ${m('x = 0')}을 대입하면 ${m(`k = ${value}`)}`],
        },
      };
    },
  },
  'adv-calc-area': {
    unit: 'calculus',
    points: 3,
    make: (r) => {
      const [a, k] = r.pick([[3, 2], [3, 4], [3, 6], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [1, 6], [2, 3], [2, 6], [4, 3]] as const);
      const value = (a * k ** 3) / 6;
      const f = polyTex([a, -a * k, 0]);
      return {
        prompt: {
          en: `Find the area enclosed by ${m(`y = ${f}`)} and the x-axis.`,
          ko: `곡선 ${m(`y = ${f}`)}와 ${m('x')}축으로 둘러싸인 부분의 넓이는?`,
        },
        value,
        solution: {
          en: [`${m(`${f} = ${a === 1 ? '' : a}x(x - ${k})`)} meets the x-axis at ${m('0')} and ${m(String(k))}, and is negative between.`, `${m(`\\int_{0}^{${k}} \\left\\{-(${f})\\right\\}dx = \\frac{${a} \\times ${k}^{3}}{6} = ${value}`)}.`],
          ko: [`${m(`${f} = ${a === 1 ? '' : a}x(x - ${k})`)}이므로 ${m('x')}축과 ${m('x = 0')}, ${m(`x = ${k}`)}에서 만나고 그 사이에서 음수`, `${m(`\\int_{0}^{${k}} \\left\\{-(${f})\\right\\}dx = \\frac{${a} \\times ${k}^{3}}{6} = ${value}`)}`],
        },
      };
    },
  },

  // ---------------- 미적분
  'adv-c2-chain': {
    unit: 'calc2',
    points: 3,
    make: (r) => {
      const [n, a] = [r.int(2, 4), r.int(0, 3)];
      const value = n * (1 + a) ** (n - 1) * 2;
      const inner = `x^{2} ${a === 0 ? '' : plus(a)}`.trim();
      return {
        prompt: { en: `For ${m(`f(x) = (${inner})^{${n}}`)}, find ${m("f'(1)")}.`, ko: `함수 ${m(`f(x) = (${inner})^{${n}}`)}에 대하여 ${m("f'(1)")}의 값은?` },
        value,
        solution: {
          en: [`By the chain rule ${m(`f'(x) = ${n}(${inner})^{${n - 1}} \\times 2x`)}.`, `${m(`f'(1) = ${n} \\times ${1 + a}^{${n - 1}} \\times 2 = ${value}`)}.`],
          ko: [`합성함수의 미분법에 의하여 ${m(`f'(x) = ${n}(${inner})^{${n - 1}} \\times 2x`)}`, `${m(`f'(1) = ${n} \\times ${1 + a}^{${n - 1}} \\times 2 = ${value}`)}`],
        },
      };
    },
  },
  'adv-c2-quotient': {
    unit: 'calc2',
    points: 3,
    make: (r) => {
      const [c, v, a] = [r.int(1, 3), r.nonzero(-5, 5), r.nonzero(-5, 5)];
      const b = a * c - v * c * c;
      const top = polyTex([a, b]);
      const value = v;
      return {
        prompt: { en: `For ${m(`f(x) = \\frac{${top}}{${minus('x', -c)}}`)}, find ${m("f'(0)")}.`, ko: `함수 ${m(`f(x) = \\frac{${top}}{${minus('x', -c)}}`)}에 대하여 ${m("f'(0)")}의 값은?` },
        value,
        solution: {
          en: [`${m(`f'(x) = \\frac{${a}(${minus('x', -c)}) - (${top})}{(${minus('x', -c)})^{2}}`)}.`, `${m(`f'(0) = \\frac{${a * c} - (${b})}{${c * c}} = ${value}`)}.`],
          ko: [`${m(`f'(x) = \\frac{${a}(${minus('x', -c)}) - (${top})}{(${minus('x', -c)})^{2}}`)}`, `${m(`f'(0) = \\frac{${a * c} - (${b})}{${c * c}} = ${value}`)}`],
        },
      };
    },
  },
  'adv-c2-telescoping': {
    unit: 'calc2',
    points: 3,
    make: (r) => {
      const [p, v] = [r.int(0, 3), r.int(1, 6)];
      const c = v * (p + 1);
      const term = `\\frac{${c}}{(n ${p === 0 ? '' : plus(p)})(n ${plus(p + 1)})}`.replace('(n )', 'n');
      return {
        prompt: { en: `Find ${m(`\\sum_{n=1}^{\\infty} ${term}`)}.`, ko: `${m(`\\sum_{n=1}^{\\infty} ${term}`)}의 값은?` },
        value: v,
        solution: {
          en: [`${m(`${term} = ${c}\\left(\\frac{1}{n ${p === 0 ? '' : plus(p)}} - \\frac{1}{n ${plus(p + 1)}}\\right)`)}, so the partial sums telescope.`, `The sum is ${m(`${c} \\times \\frac{1}{${p + 1}} = ${v}`)}.`],
          ko: [`${m(`${term} = ${c}\\left(\\frac{1}{n ${p === 0 ? '' : plus(p)}} - \\frac{1}{n ${plus(p + 1)}}\\right)`)}이므로 부분합에서 항이 차례로 지워진다`, `급수의 합은 ${m(`${c} \\times \\frac{1}{${p + 1}} = ${v}`)}`],
        },
      };
    },
  },

  // ---------------- 확률과 통계
  'adv-st-binomial': {
    unit: 'stats',
    points: 3,
    make: (r) => {
      const [d, step] = r.pick([[2, 4], [3, 9], [4, 16]] as const);
      const n = step * r.int(1, d === 4 ? 2 : 4);
      const E = n / d;
      const V = (n * (d - 1)) / (d * d);
      const B = m(`\\mathrm{B}\\left(${n}, \\frac{1}{${d}}\\right)`);
      const workE = `\\mathrm{E}(X) = ${n} \\times \\frac{1}{${d}} = ${E}`;
      const workV = `\\mathrm{V}(X) = ${n} \\times \\frac{1}{${d}} \\times \\frac{${d - 1}}{${d}} = ${V}`;
      return forms(r, [
        () => {
          const value = E + V;
          return {
            prompt: {
              en: `${m('X')} follows the binomial distribution ${B}. Find ${m('\\mathrm{E}(X) + \\mathrm{V}(X)')}.`,
              ko: `확률변수 ${m('X')}가 이항분포 ${B}를 따를 때, ${m('\\mathrm{E}(X) + \\mathrm{V}(X)')}의 값은?`,
            },
            value,
            solution: { en: [`${m(workE)}, ${m(workV)}.`, `Their sum is ${m(String(value))}.`], ko: [`${m(workE)}, ${m(workV)}`, `따라서 ${m(String(value))}`] },
          };
        },
        () => {
          const a = r.pick([2, 3] as const);
          const b = r.int(-5, 5);
          const value = a * a * V;
          return {
            prompt: {
              en: `${m('X')} follows the binomial distribution ${B}. Find ${m(`\\mathrm{V}(${a}X ${b === 0 ? '' : plus(b)})`)}.`,
              ko: `확률변수 ${m('X')}가 이항분포 ${B}를 따를 때, ${m(`\\mathrm{V}(${a}X ${b === 0 ? '' : plus(b)})`)}의 값은?`,
            },
            value,
            solution: same(`${m(workV)}`, `${m(`\\mathrm{V}(${a}X ${b === 0 ? '' : plus(b)}) = ${a * a} \\times ${V} = ${value}`)}`),
          };
        },
        () => ({
          prompt: {
            en: `${m('X')} follows a binomial distribution ${m('\\mathrm{B}(n, p)')} with ${m(`\\mathrm{E}(X) = ${E}`)} and ${m(`\\mathrm{V}(X) = ${V}`)}. Find ${m('n')}.`,
            ko: `확률변수 ${m('X')}가 이항분포 ${m('\\mathrm{B}(n, p)')}를 따르고 ${m(`\\mathrm{E}(X) = ${E}`)}, ${m(`\\mathrm{V}(X) = ${V}`)}일 때, ${m('n')}의 값은?`,
          },
          value: n,
          solution: {
            en: [`${m(`\\frac{\\mathrm{V}(X)}{\\mathrm{E}(X)} = 1 - p = ${frac(V, E)}`)}, so ${m(`p = \\frac{1}{${d}}`)}.`, `${m(`np = ${E}`)} gives ${m(`n = ${n}`)}.`],
            ko: [`${m(`\\frac{\\mathrm{V}(X)}{\\mathrm{E}(X)} = 1 - p = ${frac(V, E)}`)}이므로 ${m(`p = \\frac{1}{${d}}`)}`, `${m(`np = ${E}`)}에서 ${m(`n = ${n}`)}`],
          },
        }),
      ]);
    },
  },
  'adv-st-union': {
    unit: 'stats',
    points: 3,
    make: (r) => {
      // in twelfths: P(A), P(B), P(A∪B), and 0 < P(A∩B) = a + b − u < min(a, b)
      let a = 0;
      let b = 0;
      let u = 0;
      do {
        a = r.int(2, 8);
        b = r.int(2, 8);
        u = r.int(Math.max(a, b), 11);
      } while (a + b - u <= 0 || a + b - u >= Math.min(a, b));
      const both = a + b - u;
      const f = (n: number) => frac(n, 12);
      /** n/12, and its lowest terms when they differ */
      const twelfths = (n: number) => (frac(n, 12) === `\\frac{${n}}{12}` ? frac(n, 12) : `\\frac{${n}}{12} = ${frac(n, 12)}`);
      const ans = (n: number, d: number) => {
        const { q, p } = coprime(n, d);
        return { p, q, value: p + q };
      };
      const ev = { en: `Events ${m('A, B')} have`, ko: `두 사건 ${m('A, B')}에 대하여` };
      return forms(r, [
        () => {
          const { p, q, value } = ans(both, 12);
          return {
            prompt: {
              en: `${ev.en} ${m(`\\mathrm{P}(A) = ${f(a)}`)}, ${m(`\\mathrm{P}(B) = ${f(b)}`)} and ${m(`\\mathrm{P}(A \\cup B) = ${f(u)}`)}. ${m('\\mathrm{P}(A \\cap B)')} is ${m('\\frac{q}{p}')}. ${pq.en}`,
              ko: `${ev.ko} ${m(`\\mathrm{P}(A) = ${f(a)}`)}, ${m(`\\mathrm{P}(B) = ${f(b)}`)}, ${m(`\\mathrm{P}(A \\cup B) = ${f(u)}`)}일 때, ${m('\\mathrm{P}(A \\cap B) = \\frac{q}{p}')}이다. ${m('p + q')}의 값은? ${pq.ko}`,
            },
            value,
            solution: same(`${m(`\\mathrm{P}(A \\cap B) = \\mathrm{P}(A) + \\mathrm{P}(B) - \\mathrm{P}(A \\cup B) = ${twelfths(both)}`)}`, `${m(`p + q = ${value}`)}`),
          };
        },
        () => {
          const { p, q, value } = ans(u, 12);
          return {
            prompt: {
              en: `${ev.en} ${m(`\\mathrm{P}(A) = ${f(a)}`)}, ${m(`\\mathrm{P}(B) = ${f(b)}`)} and ${m(`\\mathrm{P}(A \\cap B) = ${f(both)}`)}. ${m('\\mathrm{P}(A \\cup B)')} is ${m('\\frac{q}{p}')}. ${pq.en}`,
              ko: `${ev.ko} ${m(`\\mathrm{P}(A) = ${f(a)}`)}, ${m(`\\mathrm{P}(B) = ${f(b)}`)}, ${m(`\\mathrm{P}(A \\cap B) = ${f(both)}`)}일 때, ${m('\\mathrm{P}(A \\cup B) = \\frac{q}{p}')}이다. ${m('p + q')}의 값은? ${pq.ko}`,
            },
            value,
            solution: same(`${m(`\\mathrm{P}(A \\cup B) = \\mathrm{P}(A) + \\mathrm{P}(B) - \\mathrm{P}(A \\cap B) = ${twelfths(u)}`)}`, `${m(`p + q = ${value}`)}`),
          };
        },
        () => {
          const { p, q, value } = ans(b - both, 12);
          return {
            prompt: {
              en: `${ev.en} ${m(`\\mathrm{P}(B) = ${f(b)}`)} and ${m(`\\mathrm{P}(A \\cap B) = ${f(both)}`)}. ${m('\\mathrm{P}(A^{C} \\cap B)')} is ${m('\\frac{q}{p}')}. ${pq.en}`,
              ko: `${ev.ko} ${m(`\\mathrm{P}(B) = ${f(b)}`)}, ${m(`\\mathrm{P}(A \\cap B) = ${f(both)}`)}일 때, ${m('\\mathrm{P}(A^{C} \\cap B) = \\frac{q}{p}')}이다. ${m('p + q')}의 값은? (단, ${m('A^{C}')}은 ${m('A')}의 여사건이고, p와 q는 서로소인 자연수이다.)`,
            },
            value,
            solution: same(`${m(`\\mathrm{P}(A^{C} \\cap B) = \\mathrm{P}(B) - \\mathrm{P}(A \\cap B) = ${twelfths(b - both)}`)}`, `${m(`p + q = ${value}`)}`),
          };
        },
        () => {
          const [i, j] = [r.int(1, 2), r.int(1, 3)];
          const un = 4 * i + 3 * j - i * j;
          const { p, q, value } = ans(un, 12);
          return {
            prompt: {
              en: `Independent events ${m('A, B')} have ${m(`\\mathrm{P}(A) = ${frac(i, 3)}`)} and ${m(`\\mathrm{P}(B) = ${frac(j, 4)}`)}. ${m('\\mathrm{P}(A \\cup B)')} is ${m('\\frac{q}{p}')}. ${pq.en}`,
              ko: `두 사건 ${m('A, B')}가 서로 독립이고 ${m(`\\mathrm{P}(A) = ${frac(i, 3)}`)}, ${m(`\\mathrm{P}(B) = ${frac(j, 4)}`)}일 때, ${m('\\mathrm{P}(A \\cup B) = \\frac{q}{p}')}이다. ${m('p + q')}의 값은? ${pq.ko}`,
            },
            value,
            solution: same(
              `${m(`\\mathrm{P}(A \\cap B) = \\mathrm{P}(A)\\mathrm{P}(B) = ${frac(i * j, 12)}`)}`,
              `${m(`\\mathrm{P}(A \\cup B) = ${frac(i, 3)} + ${frac(j, 4)} - ${frac(i * j, 12)} = ${twelfths(un)}`)}`,
              `${m(`p + q = ${value}`)}`,
            ),
          };
        },
      ]);
    },
  },
  'adv-st-repeated': {
    unit: 'stats',
    points: 3,
    make: (r) => {
      const n = r.int(2, 4);
      const H = (k: number) => `{}_{${n}}\\mathrm{H}_{${k}} = {}_{${n + k - 1}}\\mathrm{C}_{${k}} = ${C(n + k - 1, k)}`;
      const names = ['x', 'y', 'z', 'w'].slice(0, n);
      const sum = names.join(' + ');
      return forms(r, [
        () => {
          const k = r.int(3, 7);
          return {
            prompt: {
              en: `In how many ways can ${m(String(k))} identical balls be put into ${m(String(n))} different boxes (a box may stay empty)?`,
              ko: `서로 같은 공 ${m(String(k))}개를 서로 다른 상자 ${m(String(n))}개에 남김없이 나누어 넣는 경우의 수는? (단, 빈 상자가 있을 수 있다.)`,
            },
            value: C(n + k - 1, k),
            solution: { en: [`Repeated combinations: ${m(H(k))}.`], ko: [`중복조합의 수 ${m(H(k))}`] },
          };
        },
        () => {
          const k = r.int(3, 8);
          return {
            prompt: {
              en: `How many ordered sets of non-negative integers ${m(`(${names.join(', ')})`)} have ${m(`${sum} = ${k}`)}?`,
              ko: `방정식 ${m(`${sum} = ${k}`)}를 만족시키는 음이 아닌 정수 ${m(names.join(', '))}의 모든 순서쌍 ${m(`(${names.join(', ')})`)}의 개수는?`,
            },
            value: C(n + k - 1, k),
            solution: { en: [`${m(String(k))} ones shared among ${m(String(n))} unknowns: ${m(H(k))}.`], ko: [`${m(String(n))}개의 미지수 중에서 중복을 허락하여 ${m(String(k))}개를 택하는 경우의 수와 같으므로 ${m(H(k))}`] },
          };
        },
        () => {
          const k = n + r.int(2, 6);
          const rest = k - n;
          return {
            prompt: {
              en: `How many ordered sets of natural numbers ${m(`(${names.join(', ')})`)} have ${m(`${sum} = ${k}`)}?`,
              ko: `방정식 ${m(`${sum} = ${k}`)}를 만족시키는 자연수 ${m(names.join(', '))}의 모든 순서쌍 ${m(`(${names.join(', ')})`)}의 개수는?`,
            },
            value: C(n + rest - 1, rest),
            solution: {
              en: [`Put ${m(`${names[0]} = ${names[0]}' + 1`)} and so on: the new unknowns are non-negative with sum ${m(`${k} - ${n} = ${rest}`)}.`, `${m(H(rest))}.`],
              ko: [`${m(`${names[0]} = ${names[0]}' + 1`)}과 같이 놓으면 음이 아닌 정수인 새 미지수의 합이 ${m(`${k} - ${n} = ${rest}`)}`, `${m(H(rest))}`],
            },
          };
        },
        () => {
          const k = n + r.int(1, 5);
          const rest = k - n;
          return {
            prompt: {
              en: `In how many ways can ${m(String(k))} identical balls be put into ${m(String(n))} different boxes so that no box stays empty?`,
              ko: `서로 같은 공 ${m(String(k))}개를 서로 다른 상자 ${m(String(n))}개에 남김없이 나누어 넣을 때, 각 상자에 공이 적어도 한 개씩 들어가는 경우의 수는?`,
            },
            value: C(n + rest - 1, rest),
            solution: {
              en: [`One ball in each box first; the other ${m(String(rest))} go anywhere.`, `${m(H(rest))}.`],
              ko: [`먼저 각 상자에 공을 한 개씩 넣고 남은 ${m(String(rest))}개를 나누어 넣는다.`, `${m(H(rest))}`],
            },
          };
        },
      ]);
    },
  },

  // ---------------- 기하
  'adv-geo-vector-norms': {
    unit: 'geometry',
    points: 3,
    make: (r) => {
      const [p, q] = [r.int(1, 5), r.int(1, 5)];
      const t = r.int(-p * q + 1, p * q - 1);
      const R = p * p + q * q + 2 * t;
      const root = Math.sqrt(R);
      const shown = Number.isInteger(root) ? String(root) : `\\sqrt{${R}}`;
      const norms = { en: `Vectors with ${m(`|\\vec{a}| = ${p}`)}, ${m(`|\\vec{b}| = ${q}`)}`, ko: `두 벡터 ${m('\\vec{a}, \\vec{b}')}에 대하여 ${m(`|\\vec{a}| = ${p}`)}, ${m(`|\\vec{b}| = ${q}`)}` };
      return forms(r, [
        () => {
          const value = 2 * p * p + 2 * q * q - R;
          return {
            prompt: {
              en: `${norms.en} and ${m(`|\\vec{a} + \\vec{b}| = ${shown}`)}. Find ${m('|\\vec{a} - \\vec{b}|^{2}')}.`,
              ko: `${norms.ko}, ${m(`|\\vec{a} + \\vec{b}| = ${shown}`)}일 때, ${m('|\\vec{a} - \\vec{b}|^{2}')}의 값은?`,
            },
            value,
            solution: same(`${m('|\\vec{a} + \\vec{b}|^{2} + |\\vec{a} - \\vec{b}|^{2} = 2|\\vec{a}|^{2} + 2|\\vec{b}|^{2}')}`, `${m(`|\\vec{a} - \\vec{b}|^{2} = ${2 * p * p} + ${2 * q * q} - ${R} = ${value}`)}`),
          };
        },
        () => ({
          prompt: {
            en: `${norms.en} and ${m(`|\\vec{a} + \\vec{b}| = ${shown}`)}. Find ${m('\\vec{a} \\cdot \\vec{b}')}.`,
            ko: `${norms.ko}, ${m(`|\\vec{a} + \\vec{b}| = ${shown}`)}일 때, ${m('\\vec{a} \\cdot \\vec{b}')}의 값은?`,
          },
          value: t,
          solution: same(`${m('|\\vec{a} + \\vec{b}|^{2} = |\\vec{a}|^{2} + 2\\vec{a} \\cdot \\vec{b} + |\\vec{b}|^{2}')}`, `${m(`${R} = ${p * p} + 2\\vec{a} \\cdot \\vec{b} + ${q * q}`)}, ${m(`\\vec{a} \\cdot \\vec{b} = ${t}`)}`),
        }),
        () => {
          const value = 4 * p * p + q * q - 4 * t;
          return {
            prompt: {
              en: `${norms.en} and ${m(`\\vec{a} \\cdot \\vec{b} = ${t}`)}. Find ${m('|2\\vec{a} - \\vec{b}|^{2}')}.`,
              ko: `${norms.ko}, ${m(`\\vec{a} \\cdot \\vec{b} = ${t}`)}일 때, ${m('|2\\vec{a} - \\vec{b}|^{2}')}의 값은?`,
            },
            value,
            solution: same(`${m('|2\\vec{a} - \\vec{b}|^{2} = 4|\\vec{a}|^{2} - 4\\vec{a} \\cdot \\vec{b} + |\\vec{b}|^{2}')}`, `${m(`= ${4 * p * p} ${plus(-4 * t)} + ${q * q} = ${value}`)}`),
          };
        },
      ]);
    },
  },
  'adv-geo-hyperbola': {
    unit: 'geometry',
    points: 3,
    make: (r) => {
      const [a, b, c] = r.pick(TRIPLES);
      const eq = `\\frac{x^{2}}{${a * a}} - \\frac{y^{2}}{${b * b}} = 1`;
      return forms(r, [
        () => ({
          prompt: { en: `Find the distance between the foci of the hyperbola ${m(eq)}.`, ko: `쌍곡선 ${m(eq)}의 두 초점 사이의 거리는?` },
          value: 2 * c,
          solution: {
            en: [`For a hyperbola ${m(`c^{2} = a^{2} + b^{2} = ${a * a} + ${b * b} = ${c * c}`)}, so ${m(`c = ${c}`)}.`, `The foci are ${m(`(\\pm ${c}, 0)`)}, ${m(String(2 * c))} apart.`],
            ko: [`쌍곡선에서 ${m(`c^{2} = a^{2} + b^{2} = ${a * a} + ${b * b} = ${c * c}`)}이므로 ${m(`c = ${c}`)}`, `두 초점 ${m(`(\\pm ${c}, 0)`)} 사이의 거리는 ${m(String(2 * c))}`],
          },
        }),
        () => ({
          prompt: {
            en: `The hyperbola ${m(`\\frac{x^{2}}{${a * a}} - \\frac{y^{2}}{k} = 1`)} has foci ${m(`(${c}, 0)`)} and ${m(`(-${c}, 0)`)}. Find ${m('k')}.`,
            ko: `두 초점의 좌표가 ${m(`(${c}, 0)`)}, ${m(`(-${c}, 0)`)}인 쌍곡선 ${m(`\\frac{x^{2}}{${a * a}} - \\frac{y^{2}}{k} = 1`)}에 대하여 양수 ${m('k')}의 값은?`,
          },
          value: b * b,
          solution: same(`${m(`${c}^{2} = ${a * a} + k`)}`, `${m(`k = ${c * c} - ${a * a} = ${b * b}`)}`),
        }),
        () => {
          // an ellipse with the same foci: x²/A² + y²/B² = 1 with A² − B² = c²
          const B = r.int(1, 6);
          const A2 = B * B + c * c;
          return {
            prompt: {
              en: `The ellipse ${m(`\\frac{x^{2}}{${A2}} + \\frac{y^{2}}{${B * B}} = 1`)} and the hyperbola ${m(`\\frac{x^{2}}{${a * a}} - \\frac{y^{2}}{k} = 1`)} have the same foci. Find ${m('k')}.`,
              ko: `타원 ${m(`\\frac{x^{2}}{${A2}} + \\frac{y^{2}}{${B * B}} = 1`)}과 쌍곡선 ${m(`\\frac{x^{2}}{${a * a}} - \\frac{y^{2}}{k} = 1`)}의 두 초점이 일치할 때, 양수 ${m('k')}의 값은?`,
            },
            value: b * b,
            solution: {
              en: [`The ellipse's foci: ${m(`c^{2} = ${A2} - ${B * B} = ${c * c}`)}.`, `The hyperbola's: ${m(`c^{2} = ${a * a} + k`)}, so ${m(`k = ${c * c} - ${a * a} = ${b * b}`)}.`],
              ko: [`타원에서 ${m(`c^{2} = ${A2} - ${B * B} = ${c * c}`)}`, `쌍곡선에서 ${m(`c^{2} = ${a * a} + k`)}이므로 ${m(`k = ${c * c} - ${a * a} = ${b * b}`)}`],
            },
          };
        },
      ]);
    },
  },
  'adv-geo-sphere': {
    unit: 'geometry',
    points: 3,
    make: (r) => {
      const [h, k, l, R] = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4), r.int(1, 6)];
      const d = h * h + k * k + l * l - R * R;
      const lin = (c: number, v: string) => (c === 0 ? '' : ` ${c < 0 ? '-' : '+'} ${coef(Math.abs(c), v)}`);
      const eq = `x^{2} + y^{2} + z^{2}${lin(-2 * h, 'x')}${lin(-2 * k, 'y')}${lin(-2 * l, 'z')}${d === 0 ? '' : ` ${plus(d)}`} = 0`;
      const sq = (v: string, c: number) => (c === 0 ? `${v}^{2}` : `(${minus(v, c)})^{2}`);
      const square = `${sq('x', h)} + ${sq('y', k)} + ${sq('z', l)} = ${R * R}`;
      return forms(r, [
        () => ({
          prompt: { en: `Find the radius of the sphere ${m(eq)}.`, ko: `구 ${m(eq)}의 반지름의 길이는?` },
          value: R,
          solution: {
            en: [`Completing the squares: ${m(square)}.`, `The radius is ${m(String(R))}.`],
            ko: [`완전제곱식으로 고치면 ${m(square)}`, `반지름의 길이는 ${m(String(R))}`],
          },
        }),
        () => ({
          prompt: {
            en: `The sphere ${m(eq)} has centre ${m('(a, b, c)')}. Find ${m('a + b + c')}.`,
            ko: `구 ${m(eq)}의 중심의 좌표가 ${m('(a, b, c)')}일 때, ${m('a + b + c')}의 값은?`,
          },
          value: h + k + l,
          solution: {
            en: [`Completing the squares: ${m(square)}.`, `The centre is ${m(`(${h}, ${k}, ${l})`)}, so ${m(`a + b + c = ${h + k + l}`)}.`],
            ko: [`완전제곱식으로 고치면 ${m(square)}`, `중심은 ${m(`(${h}, ${k}, ${l})`)}이므로 ${m(`a + b + c = ${h + k + l}`)}`],
          },
        }),
        () => {
          const [up, rho, big] = r.pick(TRIPLES);
          const z0 = r.pick([1, -1]) * up;
          const ball = `(${minus('x', h)})^{2} + (${minus('y', k)})^{2} + (${minus('z', z0)})^{2} = ${big * big}`;
          return {
            prompt: {
              en: `The sphere ${m(ball)} meets the xy-plane in a circle. Find its radius.`,
              ko: `구 ${m(ball)}와 ${m('xy')}평면이 만나서 생기는 원의 반지름의 길이는?`,
            },
            value: rho,
            solution: {
              en: [`The centre is ${m(String(up))} from the xy-plane, and the sphere's radius is ${m(String(big))}.`, `${m(`\\sqrt{${big * big} - ${up * up}} = ${rho}`)}.`],
              ko: [`구의 중심과 ${m('xy')}평면 사이의 거리는 ${m(String(up))}, 구의 반지름의 길이는 ${m(String(big))}`, `원의 반지름의 길이는 ${m(`\\sqrt{${big * big} - ${up * up}} = ${rho}`)}`],
            },
          };
        },
      ]);
    },
  },
};

// ======================================================================
// 기하, 평가원 style
// ======================================================================
export const GEOMETRY_EXAM: Record<string, ExamTemplate> = {
  'exam-geo-parabola': {
    unit: 'geometry',
    points: 3,
    make: (r) => {
      const p = r.int(1, 5);
      const eq = `y^{2} = ${4 * p}x`;
      return forms(r, [
        () => {
          const x = r.int(1, 8);
          const d = x + p;
          const value = 4 * p * x;
          return {
            prompt: {
              en: `${m('\\mathrm{F}')} is the focus of the parabola ${m(eq)}, and ${m('\\mathrm{P}(a, b)')} is a point on it with ${m(`\\overline{\\mathrm{PF}} = ${d}`)}. Find ${m('b^{2}')}.`,
              ko: `포물선 ${m(eq)}의 초점을 ${m('\\mathrm{F}')}라 하자. 이 포물선 위의 점 ${m('\\mathrm{P}(a, b)')}에 대하여 ${m(`\\overline{\\mathrm{PF}} = ${d}`)}일 때, ${m('b^{2}')}의 값은?`,
            },
            value,
            solution: {
              en: [`The distance to the focus equals the distance to the directrix ${m(`x = -${p}`)}: ${m(`a + ${p} = ${d}`)}, so ${m(`a = ${x}`)}.`, `${m(`b^{2} = ${4 * p} \\times ${x} = ${value}`)}.`],
              ko: [`포물선의 정의에 의하여 점 ${m('\\mathrm{P}')}에서 준선 ${m(`x = -${p}`)}까지의 거리도 ${m(String(d))}이므로 ${m(`a + ${p} = ${d}`)}, ${m(`a = ${x}`)}`, `${m(`b^{2} = ${4 * p} \\times ${x} = ${value}`)}`],
            },
          };
        },
        () => {
          const t = r.int(1, 3);
          const y = 2 * p * t;
          const x = p * t * t;
          const value = x + p;
          return {
            prompt: {
              en: `${m('\\mathrm{F}')} is the focus of the parabola ${m(eq)}, and ${m(`\\mathrm{P}(a, ${y})`)} is a point on it. Find ${m('\\overline{\\mathrm{PF}}')}.`,
              ko: `포물선 ${m(eq)}의 초점을 ${m('\\mathrm{F}')}라 하자. 이 포물선 위의 점 ${m(`\\mathrm{P}(a, ${y})`)}에 대하여 선분 ${m('\\mathrm{PF}')}의 길이는?`,
            },
            value,
            solution: {
              en: [`${m(`${y}^{2} = ${4 * p}a`)} gives ${m(`a = ${x}`)}.`, `The distance to the focus equals the distance to the directrix ${m(`x = -${p}`)}: ${m(`${x} + ${p} = ${value}`)}.`],
              ko: [`${m(`${y}^{2} = ${4 * p}a`)}에서 ${m(`a = ${x}`)}`, `포물선의 정의에 의하여 ${m('\\overline{\\mathrm{PF}}')}는 점 ${m('\\mathrm{P}')}에서 준선 ${m(`x = -${p}`)}까지의 거리와 같으므로 ${m(`${x} + ${p} = ${value}`)}`],
            },
          };
        },
        () => ({
          prompt: {
            en: `The line through the focus of ${m(eq)} perpendicular to the x-axis meets the parabola at ${m('\\mathrm{A}')} and ${m('\\mathrm{B}')}. Find ${m('\\overline{\\mathrm{AB}}')}.`,
            ko: `포물선 ${m(eq)}의 초점을 지나고 ${m('x')}축에 수직인 직선이 이 포물선과 만나는 두 점을 ${m('\\mathrm{A}, \\mathrm{B}')}라 할 때, 선분 ${m('\\mathrm{AB}')}의 길이는?`,
          },
          value: 4 * p,
          solution: {
            en: [`The focus is ${m(`(${p}, 0)`)}; at ${m(`x = ${p}`)}, ${m(`y^{2} = ${4 * p * p}`)}, ${m(`y = \\pm ${2 * p}`)}.`, `${m(`\\overline{\\mathrm{AB}} = ${4 * p}`)}.`],
            ko: [`초점은 ${m(`(${p}, 0)`)}이고 ${m(`x = ${p}`)}일 때 ${m(`y^{2} = ${4 * p * p}`)}, ${m(`y = \\pm ${2 * p}`)}`, `${m(`\\overline{\\mathrm{AB}} = ${4 * p}`)}`],
          },
        }),
      ]);
    },
  },
  'exam-geo-ellipse-triangle': {
    unit: 'geometry',
    points: 3,
    make: (r) => {
      const [b, c, a] = r.pick([[4, 3, 5], [3, 4, 5], [8, 6, 10], [6, 8, 10], [12, 5, 13], [5, 12, 13], [15, 8, 17], [8, 15, 17]] as const);
      const eq = `\\frac{x^{2}}{${a * a}} + \\frac{y^{2}}{${b * b}} = 1`;
      const foci = { en: `${m("\\mathrm{F}, \\mathrm{F}'")} are the foci of the ellipse ${m(eq)}`, ko: `타원 ${m(eq)}의 두 초점을 ${m("\\mathrm{F}, \\mathrm{F}'")}이라 하자.` };
      const sum = { en: `On the ellipse ${m(`\\overline{\\mathrm{PF}} + \\overline{\\mathrm{PF'}} = 2 \\times ${a} = ${2 * a}`)}.`, ko: `타원의 정의에 의하여 ${m(`\\overline{\\mathrm{PF}} + \\overline{\\mathrm{PF'}} = 2 \\times ${a} = ${2 * a}`)}` };
      return forms(r, [
        () => {
          const value = 2 * a + 2 * c;
          return {
            prompt: {
              en: `${foci.en}, and ${m('\\mathrm{P}')} is a point on it, not on the x-axis. Find the perimeter of triangle ${m("\\mathrm{PFF'}")}.`,
              ko: `${foci.ko} 이 타원 위의 점 ${m('\\mathrm{P}')}에 대하여 삼각형 ${m("\\mathrm{PFF'}")}의 둘레의 길이는? (단, 점 ${m('\\mathrm{P}')}는 ${m('x')}축 위에 있지 않다.)`,
            },
            value,
            solution: {
              en: [sum.en, `${m(`c^{2} = ${a * a} - ${b * b}`)} gives ${m(`c = ${c}`)}, so ${m(`\\overline{\\mathrm{FF'}} = ${2 * c}`)} and the perimeter is ${m(String(value))}.`],
              ko: [sum.ko, `${m(`c^{2} = ${a * a} - ${b * b}`)}에서 ${m(`c = ${c}`)}이므로 ${m(`\\overline{\\mathrm{FF'}} = ${2 * c}`)}, 둘레의 길이는 ${m(String(value))}`],
            },
          };
        },
        () => {
          const near = r.int(a - c + 1, a + c - 1);
          const value = 2 * a - near;
          return {
            prompt: {
              en: `${foci.en}, and ${m('\\mathrm{P}')} is a point on it with ${m(`\\overline{\\mathrm{PF}} = ${near}`)}. Find ${m("\\overline{\\mathrm{PF}'}")}.`,
              ko: `${foci.ko} 이 타원 위의 점 ${m('\\mathrm{P}')}에 대하여 ${m(`\\overline{\\mathrm{PF}} = ${near}`)}일 때, ${m("\\overline{\\mathrm{PF}'}")}의 값은?`,
            },
            value,
            solution: { en: [sum.en, `${m(`\\overline{\\mathrm{PF'}} = ${2 * a} - ${near} = ${value}`)}.`], ko: [sum.ko, `${m(`\\overline{\\mathrm{PF'}} = ${2 * a} - ${near} = ${value}`)}`] },
          };
        },
        () => {
          const value = b * c;
          return {
            prompt: {
              en: `${foci.en}, and ${m('\\mathrm{P}')} is the point where the ellipse meets the positive y-axis. Find the area of triangle ${m("\\mathrm{PFF'}")}.`,
              ko: `${foci.ko} 이 타원이 ${m('y')}축의 양의 부분과 만나는 점을 ${m('\\mathrm{P}')}라 할 때, 삼각형 ${m("\\mathrm{PFF'}")}의 넓이는?`,
            },
            value,
            solution: {
              en: [`${m(`c^{2} = ${a * a} - ${b * b} = ${c * c}`)}, so ${m(`\\overline{\\mathrm{FF'}} = ${2 * c}`)}; ${m(`\\mathrm{P}(0, ${b})`)}.`, `Area ${m(`\\frac{1}{2} \\times ${2 * c} \\times ${b} = ${value}`)}.`],
              ko: [`${m(`c^{2} = ${a * a} - ${b * b} = ${c * c}`)}이므로 ${m(`\\overline{\\mathrm{FF'}} = ${2 * c}`)}, ${m(`\\mathrm{P}(0, ${b})`)}`, `넓이는 ${m(`\\frac{1}{2} \\times ${2 * c} \\times ${b} = ${value}`)}`],
            },
          };
        },
      ]);
    },
  },
  'exam-geo-hyperbola-point': {
    unit: 'geometry',
    points: 3,
    make: (r) => {
      const [a, b, c] = r.pick(TRIPLES);
      // P on the right branch: PF' − PF = 2a, and PF ≥ c − a
      const near = c - a + r.int(0, 8);
      const far = near + 2 * a;
      const eq = `\\frac{x^{2}}{${a * a}} - \\frac{y^{2}}{${b * b}} = 1`;
      const setup = {
        en: `${m('\\mathrm{F}(c, 0)')} and ${m("\\mathrm{F}'(-c, 0)")} (${m('c > 0')}) are the foci of ${m(eq)}. ${m('\\mathrm{P}')} is on the branch with ${m('x > 0')}`,
        ko: `두 초점이 ${m('\\mathrm{F}(c, 0)')}, ${m("\\mathrm{F}'(-c, 0)")} (${m('c > 0')})인 쌍곡선 ${m(eq)} 위의 점 ${m('\\mathrm{P}')}의 ${m('x')}좌표가 양수이고`,
      };
      const diff = { en: `${m(`\\overline{\\mathrm{PF'}} - \\overline{\\mathrm{PF}} = 2 \\times ${a} = ${2 * a}`)}`, ko: `쌍곡선의 정의에 의하여 ${m(`\\overline{\\mathrm{PF'}} - \\overline{\\mathrm{PF}} = 2 \\times ${a} = ${2 * a}`)}` };
      return forms(r, [
        () => ({
          prompt: { en: `${setup.en} and ${m(`\\overline{\\mathrm{PF'}} = ${far}`)}. Find ${m('\\overline{\\mathrm{PF}}')}.`, ko: `${setup.ko} ${m(`\\overline{\\mathrm{PF'}} = ${far}`)}일 때, ${m('\\overline{\\mathrm{PF}}')}의 값은?` },
          value: near,
          solution: { en: [`${diff.en}.`, `${m(`\\overline{\\mathrm{PF}} = ${far} - ${2 * a} = ${near}`)}.`], ko: [diff.ko, `${m(`\\overline{\\mathrm{PF}} = ${far} - ${2 * a} = ${near}`)}`] },
        }),
        () => ({
          prompt: { en: `${setup.en} and ${m(`\\overline{\\mathrm{PF}} = ${near}`)}. Find ${m("\\overline{\\mathrm{PF}'}")}.`, ko: `${setup.ko} ${m(`\\overline{\\mathrm{PF}} = ${near}`)}일 때, ${m("\\overline{\\mathrm{PF}'}")}의 값은?` },
          value: far,
          solution: { en: [`${diff.en}.`, `${m(`\\overline{\\mathrm{PF'}} = ${near} + ${2 * a} = ${far}`)}.`], ko: [diff.ko, `${m(`\\overline{\\mathrm{PF'}} = ${near} + ${2 * a} = ${far}`)}`] },
        }),
        () => ({
          prompt: {
            en: `${setup.en} and ${m(`\\overline{\\mathrm{PF}} + \\overline{\\mathrm{PF'}} = ${near + far}`)}. Find ${m("\\overline{\\mathrm{PF}'}")}.`,
            ko: `${setup.ko} ${m(`\\overline{\\mathrm{PF}} + \\overline{\\mathrm{PF'}} = ${near + far}`)}일 때, ${m("\\overline{\\mathrm{PF}'}")}의 값은?`,
          },
          value: far,
          solution: { en: [`${diff.en}.`, `Adding: ${m(`2\\overline{\\mathrm{PF'}} = ${near + far} + ${2 * a}`)}, ${m(`\\overline{\\mathrm{PF'}} = ${far}`)}.`], ko: [diff.ko, `두 식을 더하면 ${m(`2\\overline{\\mathrm{PF'}} = ${near + far} + ${2 * a}`)}, ${m(`\\overline{\\mathrm{PF'}} = ${far}`)}`] },
        }),
      ]);
    },
  },
  'exam-geo-perpendicular': {
    unit: 'geometry',
    points: 2,
    make: (r) => {
      const p = r.nonzero(-4, 4);
      const q = r.nonzero(-5, 5);
      return forms(r, [
        () => {
          const s = p * r.nonzero(-3, 3);
          const k = (-q * s) / p;
          return {
            prompt: {
              en: `Vectors ${m(`\\vec{a} = (k, ${s})`)} and ${m(`\\vec{b} = (${p}, ${q})`)} are perpendicular. Find ${m('k')}.`,
              ko: `두 벡터 ${m(`\\vec{a} = (k, ${s})`)}, ${m(`\\vec{b} = (${p}, ${q})`)}가 서로 수직일 때, ${m('k')}의 값은?`,
            },
            value: k,
            solution: {
              en: [`Perpendicular means ${m('\\vec{a} \\cdot \\vec{b} = 0')}: ${m(`${coef(p, 'k')} ${plus(q * s)} = 0`)}.`, `${m(`k = ${k}`)}.`],
              ko: [`두 벡터가 수직이므로 ${m('\\vec{a} \\cdot \\vec{b} = 0')}, ${m(`${coef(p, 'k')} ${plus(q * s)} = 0`)}`, `${m(`k = ${k}`)}`],
            },
          };
        },
        () => {
          const t = r.nonzero(-3, 3);
          const [k, s] = [p * t, q * t];
          return {
            prompt: {
              en: `Vectors ${m(`\\vec{a} = (k, ${s})`)} and ${m(`\\vec{b} = (${p}, ${q})`)} are parallel. Find ${m('k')}.`,
              ko: `두 벡터 ${m(`\\vec{a} = (k, ${s})`)}, ${m(`\\vec{b} = (${p}, ${q})`)}가 서로 평행할 때, ${m('k')}의 값은?`,
            },
            value: k,
            solution: {
              en: [`Parallel means ${m('\\vec{a} = t\\vec{b}')}: ${m(`${s} = ${q}t`)}, ${m(`t = ${t}`)}.`, `${m(`k = ${p} \\times (${t}) = ${k}`)}.`],
              ko: [`두 벡터가 평행하므로 ${m('\\vec{a} = t\\vec{b}')}인 실수 ${m('t')}가 있다. ${m(`${s} = ${q}t`)}에서 ${m(`t = ${t}`)}`, `${m(`k = ${p} \\times (${t}) = ${k}`)}`],
            },
          };
        },
        () => {
          // (a + k b) · b = 0 with a = −k b + u b⊥
          const k = r.nonzero(-3, 3);
          const u = r.nonzero(-2, 2);
          const a = [-k * p - u * q, -k * q + u * p];
          const bb = p * p + q * q;
          const ab = a[0]! * p + a[1]! * q;
          return {
            prompt: {
              en: `For ${m(`\\vec{a} = ${vec(a)}`)} and ${m(`\\vec{b} = (${p}, ${q})`)}, the vector ${m('\\vec{a} + k\\vec{b}')} is perpendicular to ${m('\\vec{b}')}. Find ${m('k')}.`,
              ko: `두 벡터 ${m(`\\vec{a} = ${vec(a)}`)}, ${m(`\\vec{b} = (${p}, ${q})`)}에 대하여 벡터 ${m('\\vec{a} + k\\vec{b}')}가 벡터 ${m('\\vec{b}')}와 수직일 때, 실수 ${m('k')}의 값은?`,
            },
            value: k,
            solution: same(`${m(`(\\vec{a} + k\\vec{b}) \\cdot \\vec{b} = \\vec{a} \\cdot \\vec{b} + k|\\vec{b}|^{2} = ${ab} + ${bb}k = 0`)}`, `${m(`k = ${k}`)}`),
          };
        },
      ]);
    },
  },
  'exam-geo-projection-points': {
    unit: 'geometry',
    points: 2,
    make: (r) => {
      const [a, b, c] = [r.nonzero(-6, 6), r.nonzero(-6, 6), r.nonzero(-6, 6)];
      const A = `\\mathrm{A}(${a}, ${b}, ${c})`;
      return forms(r, [
        () => {
          const value = a * a + c * c;
          return {
            prompt: {
              en: `${m('\\mathrm{B}')} and ${m('\\mathrm{C}')} are where ${m(A)} projects onto the xy-plane and the yz-plane. Find ${m('\\overline{\\mathrm{BC}}^{2}')}.`,
              ko: `좌표공간의 점 ${m(A)}에서 ${m('xy')}평면과 ${m('yz')}평면에 내린 수선의 발을 각각 ${m('\\mathrm{B}, \\mathrm{C}')}라 할 때, ${m('\\overline{\\mathrm{BC}}^{2}')}의 값은?`,
            },
            value,
            solution: same(`${m(`\\mathrm{B}(${a}, ${b}, 0)`)}, ${m(`\\mathrm{C}(0, ${b}, ${c})`)}`, `${m(`\\overline{\\mathrm{BC}}^{2} = ${a * a} + 0 + ${c * c} = ${value}`)}`),
          };
        },
        () => {
          const value = b * b + c * c;
          return {
            prompt: {
              en: `${m('\\mathrm{B}')} and ${m('\\mathrm{C}')} are where ${m(A)} projects onto the xy-plane and the zx-plane. Find ${m('\\overline{\\mathrm{BC}}^{2}')}.`,
              ko: `좌표공간의 점 ${m(A)}에서 ${m('xy')}평면과 ${m('zx')}평면에 내린 수선의 발을 각각 ${m('\\mathrm{B}, \\mathrm{C}')}라 할 때, ${m('\\overline{\\mathrm{BC}}^{2}')}의 값은?`,
            },
            value,
            solution: same(`${m(`\\mathrm{B}(${a}, ${b}, 0)`)}, ${m(`\\mathrm{C}(${a}, 0, ${c})`)}`, `${m(`\\overline{\\mathrm{BC}}^{2} = 0 + ${b * b} + ${c * c} = ${value}`)}`),
          };
        },
        () => {
          const [dx, dy, len] = r.pick(TRIPLES);
          const B = [a + r.pick([1, -1]) * dx, b + r.pick([1, -1]) * dy, r.int(-6, 6)];
          return {
            prompt: {
              en: `Find the length of the orthogonal projection of the segment from ${m(A)} to ${m(`\\mathrm{B}${vec(B)}`)} onto the xy-plane.`,
              ko: `좌표공간의 두 점 ${m(A)}, ${m(`\\mathrm{B}${vec(B)}`)}에 대하여 선분 ${m('\\mathrm{AB}')}의 ${m('xy')}평면 위로의 정사영의 길이는?`,
            },
            value: len,
            solution: same(`${m(`\\mathrm{A}'(${a}, ${b}, 0)`)}, ${m(`\\mathrm{B}'(${B[0]}, ${B[1]}, 0)`)}`, `${m(`\\overline{\\mathrm{A'B'}} = \\sqrt{${dx}^{2} + ${dy}^{2}} = ${len}`)}`),
          };
        },
      ]);
    },
  },
  'exam-geo-projection-area': {
    unit: 'geometry',
    points: 4,
    make: (r) => {
      const [legs] = r.pick([[[6, 8]], [[4, 6]], [[6, 10]], [[8, 12]]] as const);
      const k = r.int(1, 3);
      const [x, y] = [legs[0] * k, legs[1] * k];
      const area = (x * y) / 2;
      const angle = '\\frac{\\pi}{3}';
      return forms(r, [
        () => {
          const value = area / 2;
          return {
            prompt: {
              en: `A right triangle with legs ${m(String(x))} and ${m(String(y))} lies in a plane that makes the angle ${m(angle)} with the plane ${m('\\alpha')}. Find the area of its orthogonal projection onto ${m('\\alpha')}.`,
              ko: `두 변의 길이가 ${m(String(x))}, ${m(String(y))}이고 그 끼인각이 직각인 삼각형이 평면 ${m('\\alpha')}와 이루는 각의 크기가 ${m(angle)}인 평면 위에 있다. 이 삼각형의 평면 ${m('\\alpha')} 위로의 정사영의 넓이는?`,
            },
            value,
            solution: {
              en: [`The triangle's area is ${m(`\\frac{1}{2} \\times ${x} \\times ${y} = ${area}`)}.`, `The projection has area ${m(`${area} \\times \\cos ${angle} = ${area} \\times \\frac{1}{2} = ${value}`)}.`],
              ko: [`삼각형의 넓이는 ${m(`\\frac{1}{2} \\times ${x} \\times ${y} = ${area}`)}`, `정사영의 넓이는 ${m(`${area} \\times \\cos ${angle} = ${area} \\times \\frac{1}{2} = ${value}`)}`],
            },
          };
        },
        () => {
          const shadow = area / 2;
          return {
            prompt: {
              en: `A figure in a plane ${m('\\beta')} has an orthogonal projection of area ${m(String(shadow))} onto the plane ${m('\\alpha')}. The planes make the angle ${m(angle)}. Find the area of the figure.`,
              ko: `평면 ${m('\\beta')} 위의 도형의 평면 ${m('\\alpha')} 위로의 정사영의 넓이가 ${m(String(shadow))}이고, 두 평면 ${m('\\alpha, \\beta')}가 이루는 각의 크기가 ${m(angle)}일 때, 이 도형의 넓이는?`,
            },
            value: area,
            solution: same(`${m(`S \\cos ${angle} = ${shadow}`)}`, `${m(`S = ${shadow} \\div \\frac{1}{2} = ${area}`)}`),
          };
        },
        () => {
          const [p, q] = r.pick([[3, 1], [3, 2], [4, 1], [4, 3], [5, 2], [5, 3], [5, 4]] as const);
          const S = p * r.int(2, 6);
          const shadow = (S * q) / p;
          return {
            prompt: {
              en: `A figure of area ${m(String(S))} in a plane ${m('\\beta')} has an orthogonal projection of area ${m(String(shadow))} onto the plane ${m('\\alpha')}. The acute angle ${m('\\theta')} between the planes has ${m('\\cos\\theta = \\frac{q}{p}')}. ${pq.en}`,
              ko: `평면 ${m('\\beta')} 위의 넓이가 ${m(String(S))}인 도형의 평면 ${m('\\alpha')} 위로의 정사영의 넓이가 ${m(String(shadow))}이다. 두 평면 ${m('\\alpha, \\beta')}가 이루는 예각의 크기를 ${m('\\theta')}라 할 때, ${m('\\cos\\theta = \\frac{q}{p}')}이다. ${m('p + q')}의 값은? ${pq.ko}`,
            },
            value: p + q,
            solution: same(`${m(`\\cos\\theta = \\frac{${shadow}}{${S}} = \\frac{${q}}{${p}}`)}`, `${m(`p + q = ${p + q}`)}`),
          };
        },
      ]);
    },
  },
};
