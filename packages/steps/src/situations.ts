/**
 * Problems in the other shapes the 평가원 papers use: a graph to read (a
 * piecewise function with its ● and ○, a curve and a chord, a sine curve,
 * a derivative's graph), a table (a probability distribution, a sign
 * chart), and a situation in words (decay and loudness, two points on a
 * line, counting arrangements). As in figures.ts, everything the answer
 * needs is also in the text; the figure or table shows it the way the
 * paper does. A table is a few | … | lines, which the app draws ruled.
 */
import { forms, frac, m, minus, plus, polyTex, same, type ExamTemplate } from './exam';
import { diffMark } from './links';
import { num, squeeze } from './figures';

/** "+ 3" after a term, or nothing for 0 */
const tail = (c: number) => (c === 0 ? '' : ` ${plus(c)}`);
/** px + q in the calculator's syntax, scaled down by s: 2*x - 3 */
const calcLine = (p: number, q: number, s = 1) => {
  const [a, b] = [Number(num(p / s)), Number(num(q / s))];
  return `${a}*x${b === 0 ? '' : b > 0 ? ` + ${b}` : ` - ${-b}`}`;
};
/** nπ/d in LaTeX: \frac{\pi}{4}, \frac{3}{4}\pi, \pi, 2\pi */
const piTex = (n: number, d: number) => {
  const g = gcd(n, d);
  const [p, q] = [n / g, d / g];
  if (q === 1) return p === 1 ? '\\pi' : `${p}\\pi`;
  return p === 1 ? `\\frac{\\pi}{${q}}` : `\\frac{${p}}{${q}}\\pi`;
};
function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const C = (n: number, k: number): number => (k < 0 || k > n ? 0 : Math.round(fact(n) / (fact(k) * fact(n - k))));
/**
 * A table, ruled like the paper's: one line per row, | cell | cell |, each
 * cell LaTeX, or plain words when written as \\text{…}.
 */
const table = (rows: string[][]) =>
  rows.map((row) => `| ${row.map((c) => (c.startsWith('\\text{') ? c.slice(6, -1) : m(c))).join(' | ')} |`).join('\n');
/** a number in a product, in brackets when negative */
const br = (v: number) => (v < 0 ? `(${v})` : String(v));

export const SITUATIONS: Record<string, ExamTemplate> = {
  // ---------------- graphs
  'fig-limit-graph': {
    unit: 'calculus',
    points: 2,
    make: (r) => {
      for (;;) {
        // three lines, joined at x = a and x = b with jumps: f(a) and f(b) on the right-hand piece
        const a = r.int(-2, 0);
        const b = a + r.int(2, 3);
        const [p, q, u, w, s, t] = [r.nonzero(-2, 2), r.int(-3, 3), r.int(-1, 1), r.int(-3, 3), r.nonzero(-2, 2), r.int(-3, 3)];
        const [La, Ma, Mb, Rb] = [p * a + q, u * a + w, u * b + w, s * b + t];
        if (La === Ma || Mb === Rb || (p === s && q === t)) continue;
        const f = (x: number) => (x < a ? p * x + q : x < b ? u * x + w : s * x + t);
        const cs = `\\begin{cases} ${polyTex([p, q])} & (x < ${a}) \\\\ ${polyTex([u, w])} & (${a} \\le x < ${b}) \\\\ ${polyTex([s, t])} & (x \\ge ${b}) \\end{cases}`;
        const lim = (side: '-' | '+', at: number) => `\\lim_{x \\to ${at}${side}} f(x)`;
        const [x0, x1] = [a - 2.5, b + 2.5];
        const sq = squeeze(f, x0, x1);
        const figure = {
          lines: [`y = {x < ${a}: ${calcLine(p, q, sq.s)}, x < ${b}: ${calcLine(u, w, sq.s)}, ${calcLine(s, t, sq.s)}}`],
          range: { xmin: Math.floor(x0), xmax: Math.ceil(x1), ...sq.range },
          axes: true,
        };
        const intro = {
          en: `The figure shows the graph of ${m(`f(x) = ${cs}`)}.`,
          ko: `함수 ${m(`f(x) = ${cs}`)}의 그래프가 그림과 같다.`,
        };
        const read = {
          left: { en: `Just left of ${m(`x = ${a}`)}, ${m(`f(x) = ${polyTex([p, q])}`)}: ${m(`${lim('-', a)} = ${La}`)}.`, ko: `${m(`x < ${a}`)}에서 ${m(`f(x) = ${polyTex([p, q])}`)}이므로 ${m(`${lim('-', a)} = ${La}`)}` },
          at: { en: `${m(`f(${a}) = ${Ma}`)}, on the middle piece.`, ko: `${m(`f(${a}) = ${Ma}`)}` },
          midEnd: { en: `Just left of ${m(`x = ${b}`)}, ${m(`f(x) = ${polyTex([u, w])}`)}: ${m(`${lim('-', b)} = ${Mb}`)}.`, ko: `${m(`${a} \\le x < ${b}`)}에서 ${m(`f(x) = ${polyTex([u, w])}`)}이므로 ${m(`${lim('-', b)} = ${Mb}`)}` },
          right: { en: `Just right of ${m(`x = ${b}`)}, ${m(`f(x) = ${polyTex([s, t])}`)}: ${m(`${lim('+', b)} = ${Rb}`)}.`, ko: `${m(`x > ${b}`)}에서 ${m(`f(x) = ${polyTex([s, t])}`)}이므로 ${m(`${lim('+', b)} = ${Rb}`)}` },
        };
        const ask = (expr: string, value: number, steps: (keyof typeof read)[], sum: string) => ({
          prompt: { en: `${intro.en} Find ${m(expr)}.`, ko: `${intro.ko} ${m(expr)}의 값은?` },
          value,
          solution: { en: [...steps.map((k) => read[k].en), `${m(`${sum} = ${value}`)}.`], ko: [...steps.map((k) => read[k].ko), m(`${sum} = ${value}`)] },
          figure,
        });
        return forms(r, [
          () => ask(`${lim('-', a)} + ${lim('+', b)}`, La + Rb, ['left', 'right'], `${La} ${plus(Rb)}`),
          () => ask(`f(${a}) + ${lim('-', b)}`, Ma + Mb, ['at', 'midEnd'], `${Ma} ${plus(Mb)}`),
          () => ask(`${lim('-', a)} \\times f(${b})`, La * Rb, ['left', 'right'], `${br(La)} \\times ${br(Rb)}`),
        ]);
      }
    },
  },
  'fig-chord-area': {
    unit: 'calculus',
    points: 3,
    make: (r) => {
      // y = kx² and the chord through x = α, β: the gap is k(x − α)(β − x), area k(β − α)³/6
      const [k, d] = r.pick([[3, 2], [6, 1], [6, 2], [2, 3], [3, 4], [6, 3], [4, 3]] as const);
      const al = r.int(-2, 1);
      const be = al + d;
      const [slope, cut] = [k * (al + be), -k * al * be];
      const value = (k * d ** 3) / 6;
      const curve = polyTex([k, 0, 0]);
      const line = polyTex([slope, cut]);
      const f = (x: number) => k * x * x;
      const sq = squeeze(f, al - 0.8, be + 0.8);
      const A = [al, k * al * al];
      const B = [be, k * be * be];
      const figure = {
        lines: [
          `let f(x) = ${num(k / sq.s)}*x^2`,
          `let g(x) = ${num(slope / sq.s)}*x + ${num(cut / sq.s)}`.replace('+ -', '- '),
          'y >= f(x) {y <= g(x)}',
          `let A = (${al}, ${num(A[1]! / sq.s)})`,
          `let B = (${be}, ${num(B[1]! / sq.s)})`,
        ],
        range: { xmin: Math.floor(al - 1.5), xmax: Math.ceil(be + 1.5), ...sq.range },
        axes: true,
      };
      const working = {
        en: [`${m(`(${line}) - ${curve} = ${polyTex([-k, slope, cut])} = -${k}(${minus('x', al)})(${minus('x', be)})`)}, positive between ${m(`x = ${al}`)} and ${m(`x = ${be}`)}.`, `${m(`\\int_{${al}}^{${be}} \\left(${polyTex([-k, slope, cut])}\\right)dx = \\frac{${k} \\times ${d}^{3}}{6} = ${value}`)}.`],
        ko: [`${m(`(${line}) - ${curve} = ${polyTex([-k, slope, cut])} = -${k}(${minus('x', al)})(${minus('x', be)})`)}이고 ${m(`${al} < x < ${be}`)}에서 양수`, `${m(`\\int_{${al}}^{${be}} \\left(${polyTex([-k, slope, cut])}\\right)dx = \\frac{${k} \\times ${d}^{3}}{6} = ${value}`)}`],
      };
      return forms(r, [
        () => ({
          prompt: {
            en: `The figure shows the curve ${m(`y = ${curve}`)} and the line ${m(`y = ${line}`)}, which meet at A and B. Find the area of the shaded region between them.`,
            ko: `그림과 같이 곡선 ${m(`y = ${curve}`)}와 직선 ${m(`y = ${line}`)}가 두 점 A, B에서 만난다. 곡선과 직선으로 둘러싸인 부분(색칠한 부분)의 넓이는?`,
          },
          value,
          solution: working,
          figure,
        }),
        () => ({
          prompt: {
            en: `The figure shows the curve ${m(`y = ${curve}`)} and the points ${m(`\\mathrm{A}(${A.join(', ')})`)} and ${m(`\\mathrm{B}(${B.join(', ')})`)} on it. Find the area of the shaded region between the curve and the segment AB.`,
            ko: `그림과 같이 곡선 ${m(`y = ${curve}`)} 위의 두 점 ${m(`\\mathrm{A}(${A.join(', ')})`)}, ${m(`\\mathrm{B}(${B.join(', ')})`)}에 대하여 곡선과 선분 AB로 둘러싸인 부분(색칠한 부분)의 넓이는?`,
          },
          value,
          solution: {
            en: [`The line AB has slope ${m(`\\frac{${B[1]! - A[1]!}}{${d}} = ${slope}`)}: ${m(`y = ${line}`)}.`, ...working.en],
            ko: [`직선 AB의 기울기는 ${m(`\\frac{${B[1]! - A[1]!}}{${d}} = ${slope}`)}이므로 ${m(`y = ${line}`)}`, ...working.ko],
          },
          figure,
        }),
      ]);
    },
  },
  'fig-trig-graph': {
    unit: 'algebra',
    points: 3,
    make: (r) => {
      // a sin bx + c (or a cos bx + c): greatest a + c, least c − a, half a period π/b between them
      const [a, b, c] = [r.int(1, 4), r.int(1, 3), r.nonzero(-3, 3)];
      const fn = r.pick(['sin', 'cos'] as const);
      const [xMax, xMin] = fn === 'sin' ? [piTex(1, 2 * b), piTex(3, 2 * b)] : ['0', piTex(1, b)];
      const [nMax, nMin] = fn === 'sin' ? [Math.PI / (2 * b), (3 * Math.PI) / (2 * b)] : [0, Math.PI / b];
      const ask = r.pick([
        { tex: 'a + b + c', value: a + b + c },
        { tex: 'a \\times b \\times c', value: a * b * c },
        { tex: 'a + b - c', value: a + b - c },
      ]);
      const f = `a\\${fn} bx + c`;
      return {
        prompt: {
          en: `For constants ${m('a > 0')}, ${m('b > 0')} and ${m('c')}, the graph of ${m(`y = ${f}`)} has its greatest value at ${m(`\\mathrm{A}\\left(${xMax}, ${a + c}\\right)`)} and its next least value at ${m(`\\mathrm{B}\\left(${xMin}, ${c - a}\\right)`)}, as in the figure. Find ${m(ask.tex)}.`,
          ko: `세 상수 ${m('a, b, c')}에 대하여 함수 ${m(`y = ${f}`)}의 그래프가 그림과 같이 점 ${m(`\\mathrm{A}\\left(${xMax}, ${a + c}\\right)`)}에서 최댓값을 갖고, 점 ${m(`\\mathrm{B}\\left(${xMin}, ${c - a}\\right)`)}에서 최솟값을 갖는다. ${m(ask.tex)}의 값은? (단, ${m('a > 0, b > 0')}이고, A와 B 사이에서 함수는 감소한다.)`,
        },
        value: ask.value,
        solution: {
          en: [`The greatest and least values are ${m('c + a')} and ${m('c - a')}: ${m(`c + a = ${a + c}`)}, ${m(`c - a = ${c - a}`)}, so ${m(`a = ${a}`)}, ${m(`c = ${c}`)}.`, `From a greatest value to the next least is half a period: ${m(`\\frac{\\pi}{b} = ${xMax === '0' ? xMin : `${xMin} - ${xMax} = ${piTex(1, b)}`}`)}, so ${m(`b = ${b}`)}.`, `${m(`${ask.tex} = ${ask.value}`)}.`],
          ko: [`최댓값은 ${m('c + a')}, 최솟값은 ${m('c - a')}이므로 ${m(`c + a = ${a + c}`)}, ${m(`c - a = ${c - a}`)}에서 ${m(`a = ${a}`)}, ${m(`c = ${c}`)}`, `최대인 점에서 바로 다음 최소인 점까지는 주기의 절반이므로 ${m(`\\frac{\\pi}{b} = ${xMax === '0' ? xMin : `${xMin} - ${xMax} = ${piTex(1, b)}`}`)}, ${m(`b = ${b}`)}`, m(`${ask.tex} = ${ask.value}`)],
        },
        figure: (() => {
          const [x0, x1] = [-0.6, Math.ceil(((3 * Math.PI) / b + 0.4) * 10) / 10];
          const curve = (x: number) => a * (fn === 'sin' ? Math.sin(b * x) : Math.cos(b * x)) + c;
          const sq = squeeze(curve, x0, x1);
          const k = (y: number) => num(y / sq.s);
          return {
            lines: [`y = ${k(a)}*${fn}(${b}*x)${c > 0 ? ` + ${k(c)}` : ` - ${k(-c)}`}`, `let A = (${num(nMax)}, ${k(a + c)})`, `let B = (${num(nMin)}, ${k(c - a)})`],
            range: { xmin: x0, xmax: x1, ...sq.range },
            axes: true,
          };
        })(),
      };
    },
  },
  'fig-derivative-graph': {
    unit: 'calculus',
    points: 4,
    make: (r) => {
      // f'(x) = 3(x − α)(x − β) with β − α even: f has whole-number coefficients
      const d = r.pick([2, 4] as const);
      const al = r.int(-3, 4 - d);
      const be = al + d;
      const k = r.int(-9, 9);
      const [A2, A1] = [(-3 * (al + be)) / 2, 3 * al * be];
      const F = (x: number) => x ** 3 + A2 * x * x + A1 * x + k;
      const fp = (x: number) => 3 * (x - al) * (x - be);
      const sq = squeeze(fp, al - 1, be + 1);
      const fTex = `${polyTex([1, A2, A1, 0])}${tail(k)}`;
      const figure = {
        lines: [`y = ${num(3 / sq.s)}*(${minus('x', al)})*(${minus('x', be)})`, `let A = (${al}, 0)`, `let B = (${be}, 0)`],
        range: { xmin: Math.floor(al - 1.5), xmax: Math.ceil(be + 1.5), ...sq.range },
        axes: true,
      };
      const intro = {
        en: `A cubic ${m('f(x)')} with leading coefficient 1 has derivative ${m("y = f'(x)")}, whose graph meets the x-axis at ${m(`\\mathrm{A}(${al}, 0)`)} and ${m(`\\mathrm{B}(${be}, 0)`)}, as in the figure.`,
        ko: `최고차항의 계수가 1인 삼차함수 ${m('f(x)')}의 도함수 ${m("y = f'(x)")}의 그래프가 그림과 같이 ${m('x')}축과 두 점 ${m(`\\mathrm{A}(${al}, 0)`)}, ${m(`\\mathrm{B}(${be}, 0)`)}에서 만난다.`,
      };
      const first = {
        en: `${m(`f'(x) = 3(${minus('x', al)})(${minus('x', be)})`)}: it changes from + to − at ${m(`x = ${al}`)} (local maximum) and from − to + at ${m(`x = ${be}`)} (local minimum).`,
        ko: `${m(`f'(x) = 3(${minus('x', al)})(${minus('x', be)})`)}이고, ${m(`x = ${al}`)}에서 양에서 음으로, ${m(`x = ${be}`)}에서 음에서 양으로 부호가 바뀌므로 ${m(`x = ${al}`)}에서 극대, ${m(`x = ${be}`)}에서 극소`,
      };
      const integrate = {
        en: `${m(`f(x) = ${polyTex([1, A2, A1, 0])} + f(0)`)}.`,
        ko: `${m(`f(x) = ${polyTex([1, A2, A1, 0])} + f(0)`)}`,
      };
      return forms(r, [
        () => {
          const value = F(al) - F(be);
          return {
            prompt: { en: `${intro.en} Find the local maximum of ${m('f(x)')} minus its local minimum.`, ko: `${intro.ko} 함수 ${m('f(x)')}의 극댓값과 극솟값의 차는?` },
            value,
            solution: {
              en: [first.en, `${m(`f(${al}) - f(${be}) = -\\int_{${al}}^{${be}} f'(x)\\,dx = \\frac{3 \\times ${d}^{3}}{6} = ${value}`)}.`],
              ko: [first.ko, m(`f(${al}) - f(${be}) = -\\int_{${al}}^{${be}} f'(x)\\,dx = \\frac{3 \\times ${d}^{3}}{6} = ${value}`)],
            },
            figure,
          };
        },
        () => {
          const value = F(al);
          return {
            prompt: { en: `${intro.en} If ${m(`f(0) = ${k}`)}, find the local maximum of ${m('f(x)')}.`, ko: `${intro.ko} ${m(`f(0) = ${k}`)}일 때, 함수 ${m('f(x)')}의 극댓값은?` },
            value,
            solution: { en: [first.en, integrate.en, `So ${m(`f(x) = ${fTex}`)} and ${m(`f(${al}) = ${value}`)}.`], ko: [first.ko, integrate.ko, `${m(`f(x) = ${fTex}`)}이므로 극댓값은 ${m(`f(${al}) = ${value}`)}`] },
            figure,
          };
        },
        () => {
          const value = F(be);
          return {
            prompt: { en: `${intro.en} If ${m(`f(0) = ${k}`)}, find the local minimum of ${m('f(x)')}.`, ko: `${intro.ko} ${m(`f(0) = ${k}`)}일 때, 함수 ${m('f(x)')}의 극솟값은?` },
            value,
            solution: { en: [first.en, integrate.en, `So ${m(`f(x) = ${fTex}`)} and ${m(`f(${be}) = ${value}`)}.`], ko: [first.ko, integrate.ko, `${m(`f(x) = ${fTex}`)}이므로 극솟값은 ${m(`f(${be}) = ${value}`)}`] },
            figure,
          };
        },
      ]);
    },
  },

  // ---------------- tables
  'exam-tab-distribution': {
    unit: 'stats',
    points: 3,
    make: (r) => {
      // probabilities in tenths: k₁ + k₂ + k₃ + k₄ = 10
      const start = r.int(0, 1);
      const xs = [0, 1, 2, 3].map((i) => start + i);
      const tenths = () => {
        for (;;) {
          const ks = [r.int(1, 4), r.int(1, 4), r.int(1, 4)];
          const last = 10 - ks.reduce((s, k) => s + k, 0);
          if (last >= 1) return [...ks, last];
        }
      };
      const sum = (ks: number[], f: (x: number) => number) => xs.reduce((s, x, i) => s + f(x) * ks[i]!, 0);
      const tab = (cells: string[], lang: 'en' | 'ko') =>
        table([['X', ...xs.map(String), lang === 'ko' ? '\\text{합계}' : '\\text{total}'], ['\\mathrm{P}(X = x)', ...cells, '1']]);
      const lead = { en: 'The table shows the probability distribution of a random variable X.', ko: `확률변수 ${m('X')}의 확률분포를 표로 나타낸 것이다.` };
      return forms(r, [
        () => {
          let ks = tenths();
          while (sum(ks, (x) => x) % 10 !== 0) ks = tenths();
          const j = r.int(0, 3);
          const cells = ks.map((k, i) => (i === j ? 'a' : frac(k, 10)));
          const E = sum(ks, (x) => x) / 10;
          return {
            prompt: { en: `${lead.en}\n${tab(cells, 'en')}\nFind ${m('\\mathrm{E}(X)')}.`, ko: `${lead.ko}\n${tab(cells, 'ko')}\n${m('\\mathrm{E}(X)')}의 값은?` },
            value: E,
            solution: {
              en: [`The probabilities add up to 1: ${m(`a = ${frac(ks[j]!, 10)}`)}.`, `${m(`\\mathrm{E}(X) = ${xs.map((x, i) => `${x} \\times ${frac(ks[i]!, 10)}`).join(' + ')} = ${E}`)}.`],
              ko: [`확률의 합이 1이므로 ${m(`a = ${frac(ks[j]!, 10)}`)}`, m(`\\mathrm{E}(X) = ${xs.map((x, i) => `${x} \\times ${frac(ks[i]!, 10)}`).join(' + ')} = ${E}`)],
            },
          };
        },
        () => {
          const ks = tenths();
          const j = r.int(0, 3);
          const cells = ks.map((k, i) => (i === j ? 'a' : frac(k, 10)));
          const [s1, s2] = [sum(ks, (x) => x), sum(ks, (x) => x * x)];
          const value = 10 * s2 - s1 * s1;
          return {
            prompt: { en: `${lead.en}\n${tab(cells, 'en')}\nFind ${m('\\mathrm{V}(10X)')}.`, ko: `${lead.ko}\n${tab(cells, 'ko')}\n${m('\\mathrm{V}(10X)')}의 값은?` },
            value,
            solution: {
              en: [`The probabilities add up to 1: ${m(`a = ${frac(ks[j]!, 10)}`)}.`, `${m(`\\mathrm{E}(X) = ${frac(s1, 10)}`)}, ${m(`\\mathrm{E}(X^{2}) = ${frac(s2, 10)}`)}, so ${m(`\\mathrm{V}(X) = ${frac(s2, 10)} - \\left(${frac(s1, 10)}\\right)^{2} = ${frac(10 * s2 - s1 * s1, 100)}`)}.`, `${m(`\\mathrm{V}(10X) = 100\\,\\mathrm{V}(X) = ${value}`)}.`],
              ko: [`확률의 합이 1이므로 ${m(`a = ${frac(ks[j]!, 10)}`)}`, `${m(`\\mathrm{E}(X) = ${frac(s1, 10)}`)}, ${m(`\\mathrm{E}(X^{2}) = ${frac(s2, 10)}`)}이므로 ${m(`\\mathrm{V}(X) = ${frac(s2, 10)} - \\left(${frac(s1, 10)}\\right)^{2} = ${frac(10 * s2 - s1 * s1, 100)}`)}`, m(`\\mathrm{V}(10X) = 100\\,\\mathrm{V}(X) = ${value}`)],
            },
          };
        },
        () => {
          // two unknowns, found from the total and E(X)
          const ks = tenths();
          const [i, j] = r.pick([[0, 3], [0, 2], [1, 3]] as const);
          const cells = ks.map((k, n) => (n === i ? 'a' : n === j ? 'b' : frac(k, 10)));
          const s1 = sum(ks, (x) => x);
          const rest = 10 - ks[i]! - ks[j]!;
          const restE = s1 - xs[i]! * ks[i]! - xs[j]! * ks[j]!;
          return {
            prompt: {
              en: `${lead.en}\n${tab(cells, 'en')}\nIf ${m(`\\mathrm{E}(X) = ${frac(s1, 10)}`)}, find ${m('100ab')}.`,
              ko: `${lead.ko}\n${tab(cells, 'ko')}\n${m(`\\mathrm{E}(X) = ${frac(s1, 10)}`)}일 때, ${m('100ab')}의 값은?`,
            },
            value: ks[i]! * ks[j]!,
            solution: {
              en: [`The total: ${m(`a + b = 1 - ${frac(rest, 10)} = ${frac(10 - rest, 10)}`)}.`, `The mean: ${m(`${xs[i] === 0 ? '' : `${xs[i] === 1 ? '' : xs[i]}a + `}${xs[j] === 1 ? '' : xs[j]}b = ${frac(s1, 10)} - ${frac(restE, 10)} = ${frac(s1 - restE, 10)}`)}.`, `So ${m(`a = ${frac(ks[i]!, 10)}`)}, ${m(`b = ${frac(ks[j]!, 10)}`)} and ${m(`100ab = ${ks[i]! * ks[j]!}`)}.`],
              ko: [`확률의 합이 1이므로 ${m(`a + b = 1 - ${frac(rest, 10)} = ${frac(10 - rest, 10)}`)}`, `평균에서 ${m(`${xs[i] === 0 ? '' : `${xs[i] === 1 ? '' : xs[i]}a + `}${xs[j] === 1 ? '' : xs[j]}b = ${frac(s1, 10)} - ${frac(restE, 10)} = ${frac(s1 - restE, 10)}`)}`, `${m(`a = ${frac(ks[i]!, 10)}`)}, ${m(`b = ${frac(ks[j]!, 10)}`)}이므로 ${m(`100ab = ${ks[i]! * ks[j]!}`)}`],
            },
          };
        },
      ]);
    },
  },
  'exam-tab-sign-chart': {
    unit: 'calculus',
    points: 3,
    make: (r) => {
      // f(x) = x³ + ax² + bx + c with f' = 3(x − α)(x − β), α + β even
      const d = r.pick([2, 4] as const);
      const al = r.int(-3, 3 - d);
      const be = al + d;
      const [a, b] = [(-3 * (al + be)) / 2, 3 * al * be];
      const g = (x: number) => x ** 3 + a * x * x + b * x;
      const M = r.int(-8, 12);
      const c = M - g(al);
      const mn = g(be) + c;
      const chart = (lang: 'en' | 'ko') =>
        table([
            ['x', '\\cdots', String(al), '\\cdots', String(be), '\\cdots'],
            ["f'(x)", '+', '0', '-', '0', '+'],
            ['f(x)', '\\nearrow', String(M), '\\searrow', lang === 'ko' ? '\\text{극소}' : '\\text{min}', '\\nearrow'],
          ]);
      const lead = {
        en: `For constants ${m('a, b, c')}, the table shows where ${m('f(x) = x^{3} + ax^{2} + bx + c')} increases and decreases.`,
        ko: `세 상수 ${m('a, b, c')}에 대하여 함수 ${m('f(x) = x^{3} + ax^{2} + bx + c')}의 증가와 감소를 표로 나타내면 다음과 같다.`,
      };
      const coeffs = {
        en: `${m(`f'(x) = 3x^{2} + 2ax + b`)} is 0 at ${m(`x = ${al}`)} and ${m(`x = ${be}`)}: ${m(`3(${minus('x', al)})(${minus('x', be)}) = ${polyTex([3, 2 * a, b])}`)}, so ${m(`a = ${a}`)}, ${m(`b = ${b}`)}.${diffMark('x^3 + a*x^2 + b*x + c')}`,
        ko: `${m(`f'(x) = 3x^{2} + 2ax + b`)}가 ${m(`x = ${al}`)}, ${m(`x = ${be}`)}에서 0이므로 ${m(`3(${minus('x', al)})(${minus('x', be)}) = ${polyTex([3, 2 * a, b])}`)}, ${m(`a = ${a}`)}, ${m(`b = ${b}`)}${diffMark('x^3 + a*x^2 + b*x + c')}`,
      };
      const cLine = {
        en: `${m(`f(${al}) = ${g(al)} + c = ${M}`)}, so ${m(`c = ${c}`)}.`,
        ko: `${m(`f(${al}) = ${g(al)} + c = ${M}`)}에서 ${m(`c = ${c}`)}`,
      };
      const ask = (q: { en: string; ko: string }, value: number, last: { en: string; ko: string }) => ({
        prompt: { en: `${lead.en}\n${chart('en')}\n${q.en}`, ko: `${lead.ko}\n${chart('ko')}\n${q.ko}` },
        value,
        solution: { en: [coeffs.en, cLine.en, last.en], ko: [coeffs.ko, cLine.ko, last.ko] },
      });
      return forms(r, [
        () => ask({ en: `Find the local minimum of ${m('f(x)')}.`, ko: `함수 ${m('f(x)')}의 극솟값은?` }, mn, { en: `${m(`f(${be}) = ${mn}`)}.`, ko: `극솟값은 ${m(`f(${be}) = ${mn}`)}` }),
        () => ask({ en: `Find ${m('a + b + c')}.`, ko: `${m('a + b + c')}의 값은?` }, a + b + c, { en: `${m(`a + b + c = ${a} ${plus(b)} ${plus(c)} = ${a + b + c}`)}.`, ko: m(`a + b + c = ${a} ${plus(b)} ${plus(c)} = ${a + b + c}`) }),
        () => ask({ en: `Find ${m('f(1)')}.`, ko: `${m('f(1)')}의 값은?` }, g(1) + c, { en: `${m(`f(1) = 1 ${plus(a)} ${plus(b)} ${plus(c)} = ${g(1) + c}`)}.`, ko: m(`f(1) = 1 ${plus(a)} ${plus(b)} ${plus(c)} = ${g(1) + c}`) }),
      ]);
    },
  },

  // ---------------- situations in words
  'exam-word-exp-log': {
    unit: 'algebra',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          // M(t) = A·2^(−t/h): after jh hours, A/2^j
          const [h, j, c] = [r.pick([2, 3, 5, 6, 8] as const), r.int(1, 5), r.int(1, 9)];
          const A = c * 2 ** j;
          const t = j * h;
          const law = `M(t) = ${A} \\times 2^{-\\frac{t}{${h}}}`;
          return {
            prompt: {
              en: `A substance decays so that ${m('t')} hours after the start the amount left is ${m(law)}. Find the amount left after ${m(String(t))} hours.`,
              ko: `어떤 물질의 양이 처음으로부터 ${m('t')}시간 후 ${m(law)}라 한다. ${m(String(t))}시간 후 남아 있는 물질의 양은?`,
            },
            value: c,
            solution: same(`${m(`M(${t}) = ${A} \\times 2^{-\\frac{${t}}{${h}}} = ${A} \\times 2^{-${j}} = ${c}`)}`),
          };
        },
        () => {
          const [h, j] = [r.pick([2, 3, 5, 6, 8] as const), r.int(2, 6)];
          const A = r.pick([100, 200, 320, 640] as const);
          const law = `M(t) = ${A} \\times 2^{-\\frac{t}{${h}}}`;
          return {
            prompt: {
              en: `A substance decays so that ${m('t')} hours after the start the amount left is ${m(law)}. After how many hours is ${m(`\\frac{1}{${2 ** j}}`)} of it left?`,
              ko: `어떤 물질의 양이 처음으로부터 ${m('t')}시간 후 ${m(law)}라 한다. 남아 있는 양이 처음 양의 ${m(`\\frac{1}{${2 ** j}}`)}이 되는 것은 몇 시간 후인가?`,
            },
            value: j * h,
            solution: {
              en: [`${m(`2^{-\\frac{t}{${h}}} = \\frac{1}{${2 ** j}} = 2^{-${j}}`)}, so ${m(`\\frac{t}{${h}} = ${j}`)}.`, `${m(`t = ${j * h}`)}.`],
              ko: [`${m(`2^{-\\frac{t}{${h}}} = \\frac{1}{${2 ** j}} = 2^{-${j}}`)}이므로 ${m(`\\frac{t}{${h}} = ${j}`)}`, m(`t = ${j * h}`)],
            },
          };
        },
        () => {
          // L = 10 log(I/I₀): k-fold powers of 10 add 10k
          const k = r.int(2, 6);
          return {
            prompt: {
              en: `A sound of intensity ${m('I')} has loudness ${m('L = 10\\log\\frac{I}{I_{0}}')} decibels (${m('I_{0}')} a constant, common logarithm). By how many decibels does the loudness rise when the intensity is multiplied by ${m(`10^{${k}}`)}?`,
              ko: `세기가 ${m('I')}인 소리의 크기 ${m('L')}(데시벨)은 ${m('L = 10\\log\\frac{I}{I_{0}}')}이다. 소리의 세기가 ${m(`10^{${k}}`)}배가 되면 소리의 크기는 몇 데시벨 커지는가? (단, ${m('I_{0}')}은 상수이다.)`,
            },
            value: 10 * k,
            solution: same(`${m(`10\\log\\frac{10^{${k}}I}{I_{0}} - 10\\log\\frac{I}{I_{0}} = 10\\log 10^{${k}} = ${10 * k}`)}`),
          };
        },
        () => {
          const [L1, dL] = [r.int(4, 8) * 10, r.pick([10, 20] as const)];
          const ratio = 10 ** (dL / 10);
          return {
            prompt: {
              en: `A sound of intensity ${m('I')} has loudness ${m('L = 10\\log\\frac{I}{I_{0}}')} decibels (${m('I_{0}')} a constant, common logarithm). Sound A is ${m(String(L1))} dB and sound B is ${m(String(L1 + dL))} dB. B's intensity is how many times A's?`,
              ko: `세기가 ${m('I')}인 소리의 크기 ${m('L')}(데시벨)은 ${m('L = 10\\log\\frac{I}{I_{0}}')}이다. 소리 A의 크기가 ${m(String(L1))}데시벨, 소리 B의 크기가 ${m(String(L1 + dL))}데시벨일 때, 소리 B의 세기는 소리 A의 세기의 몇 배인가? (단, ${m('I_{0}')}은 상수이다.)`,
            },
            value: ratio,
            solution: {
              en: [`${m(`10\\log\\frac{I_{B}}{I_{0}} - 10\\log\\frac{I_{A}}{I_{0}} = 10\\log\\frac{I_{B}}{I_{A}} = ${dL}`)}.`, `${m(`\\log\\frac{I_{B}}{I_{A}} = ${dL / 10}`)}, so ${m(`\\frac{I_{B}}{I_{A}} = ${ratio}`)}.`],
              ko: [m(`10\\log\\frac{I_{B}}{I_{0}} - 10\\log\\frac{I_{A}}{I_{0}} = 10\\log\\frac{I_{B}}{I_{A}} = ${dL}`), `${m(`\\log\\frac{I_{B}}{I_{A}} = ${dL / 10}`)}이므로 ${m(`\\frac{I_{B}}{I_{A}} = ${ratio}`)}`],
            },
          };
        },
      ]),
  },
  'exam-word-motion': {
    unit: 'calculus',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          // x_P = t³ − pt², x_Q = qt meet again when t² − pt − q = 0, at t = s
          const s = r.int(2, 6);
          const p = r.int(0, s - 1);
          const q = s * (s - p);
          const vP = polyTex([3, -2 * p, 0], 't');
          return {
            prompt: {
              en: `Points P and Q leave the origin of a number line at ${m('t = 0')} with velocities ${m(`v_{1}(t) = ${vP}`)} and ${m(`v_{2}(t) = ${q}`)}. At what time ${m('t > 0')} do they meet again?`,
              ko: `시각 ${m('t = 0')}일 때 원점을 동시에 출발하여 수직선 위를 움직이는 두 점 P, Q의 시각 ${m('t \\ (t \\ge 0)')}에서의 속도가 각각 ${m(`v_{1}(t) = ${vP}`)}, ${m(`v_{2}(t) = ${q}`)}이다. 출발한 후 두 점 P, Q가 다시 만나는 시각은?`,
            },
            value: s,
            solution: {
              en: [`Positions: ${m(`x_{P}(t) = ${polyTex([1, -p, 0, 0], 't')}`)}, ${m(`x_{Q}(t) = ${q}t`)}.`, `${m(`${polyTex([1, -p, 0, 0], 't')} = ${q}t`)} gives ${m(`t(${polyTex([1, -p, -q], 't')}) = t(t - ${s})(t ${plus(s - p)}) = 0`)}, so ${m(`t = ${s}`)}.`],
              ko: [`두 점의 위치는 ${m(`x_{P}(t) = ${polyTex([1, -p, 0, 0], 't')}`)}, ${m(`x_{Q}(t) = ${q}t`)}`, `${m(`${polyTex([1, -p, 0, 0], 't')} = ${q}t`)}에서 ${m(`t(${polyTex([1, -p, -q], 't')}) = t(t - ${s})(t ${plus(s - p)}) = 0`)}이므로 ${m(`t = ${s}`)}`],
            },
          };
        },
        () => {
          const [p, q, k] = [r.int(1, 4), r.int(1, 6), r.int(1, 4)];
          const xP = k ** 3 - p * k * k;
          const value = Math.abs(xP - q * k);
          const vP = polyTex([3, -2 * p, 0], 't');
          return {
            prompt: {
              en: `Points P and Q leave the origin of a number line at ${m('t = 0')} with velocities ${m(`v_{1}(t) = ${vP}`)} and ${m(`v_{2}(t) = ${q}`)}. Find the distance between them at ${m(`t = ${k}`)}.`,
              ko: `시각 ${m('t = 0')}일 때 원점을 동시에 출발하여 수직선 위를 움직이는 두 점 P, Q의 시각 ${m('t \\ (t \\ge 0)')}에서의 속도가 각각 ${m(`v_{1}(t) = ${vP}`)}, ${m(`v_{2}(t) = ${q}`)}이다. 시각 ${m(`t = ${k}`)}에서 두 점 P, Q 사이의 거리는?`,
            },
            value,
            solution: {
              en: [`${m(`x_{P}(${k}) = \\int_{0}^{${k}} (${vP})dt = ${xP}`)}, ${m(`x_{Q}(${k}) = ${q * k}`)}.`, `The distance is ${m(`|${xP} - ${q * k}| = ${value}`)}.`],
              ko: [`${m(`x_{P}(${k}) = \\int_{0}^{${k}} (${vP})dt = ${xP}`)}, ${m(`x_{Q}(${k}) = ${q * k}`)}`, `두 점 사이의 거리는 ${m(`|${xP} - ${q * k}| = ${value}`)}`],
            },
          };
        },
        () => {
          // v = 3t² − 6jt turns at t = 2j, where x = x₀ − 4j³
          const [j, x0] = [r.int(1, 2), r.int(-5, 9)];
          const v = polyTex([3, -6 * j, 0], 't');
          const value = x0 - 4 * j ** 3;
          return {
            prompt: {
              en: `A point P starts at ${m(`x = ${x0}`)} on a number line, with velocity ${m(`v(t) = ${v}`)} at time ${m('t \\ge 0')}. Where is P when it turns around?`,
              ko: `수직선 위의 점 ${m(`x = ${x0}`)}에서 출발하여 움직이는 점 P의 시각 ${m('t \\ (t \\ge 0)')}에서의 속도가 ${m(`v(t) = ${v}`)}이다. 점 P가 운동 방향을 바꾸는 순간 점 P의 위치는?`,
            },
            value,
            solution: {
              en: [`${m(`v(t) = 3t(t - ${2 * j})`)} changes sign at ${m(`t = ${2 * j}`)}.`, `${m(`x(${2 * j}) = ${x0} + \\int_{0}^{${2 * j}} (${v})dt = ${x0} ${plus(-4 * j ** 3)} = ${value}`)}.`],
              ko: [`${m(`v(t) = 3t(t - ${2 * j})`)}의 부호가 ${m(`t = ${2 * j}`)}에서 바뀌므로 이때 운동 방향을 바꾼다`, m(`x(${2 * j}) = ${x0} + \\int_{0}^{${2 * j}} (${v})dt = ${x0} ${plus(-4 * j ** 3)} = ${value}`)],
            },
          };
        },
      ]),
  },
  'exam-word-count': {
    unit: 'stats',
    points: 3,
    make: (r) =>
      forms(r, [
        () => {
          const n = r.int(4, 6);
          const value = 2 * fact(n - 1);
          return {
            prompt: {
              en: `${m(String(n))} students, A and B among them, stand in a row. In how many ways can they stand with A and B next to each other?`,
              ko: `A, B를 포함한 학생 ${m(String(n))}명이 일렬로 설 때, A와 B가 서로 이웃하도록 서는 경우의 수는?`,
            },
            value,
            solution: {
              en: [`Tie A and B together: ${m(`${n - 1}`)} units in a row, ${m(`${n - 1}! = ${fact(n - 1)}`)} ways.`, `A and B swap within the pair: ${m(`${fact(n - 1)} \\times 2 = ${value}`)}.`],
              ko: [`A와 B를 한 묶음으로 보면 ${m(String(n - 1))}개를 일렬로 세우는 경우의 수는 ${m(`${n - 1}! = ${fact(n - 1)}`)}`, `묶음 안에서 A, B가 자리를 바꾸는 경우가 2가지이므로 ${m(`${fact(n - 1)} \\times 2 = ${value}`)}`],
            },
          };
        },
        () => {
          const n = r.int(4, 6);
          const value = fact(n) - 2 * fact(n - 1);
          return {
            prompt: {
              en: `${m(String(n))} students, A and B among them, stand in a row. In how many ways can they stand with A and B not next to each other?`,
              ko: `A, B를 포함한 학생 ${m(String(n))}명이 일렬로 설 때, A와 B가 서로 이웃하지 않도록 서는 경우의 수는?`,
            },
            value,
            solution: {
              en: [`All rows: ${m(`${n}! = ${fact(n)}`)}; with A and B together: ${m(`2 \\times ${n - 1}! = ${2 * fact(n - 1)}`)}.`, `${m(`${fact(n)} - ${2 * fact(n - 1)} = ${value}`)}.`],
              ko: [`전체 경우의 수는 ${m(`${n}! = ${fact(n)}`)}, A와 B가 이웃하는 경우의 수는 ${m(`2 \\times ${n - 1}! = ${2 * fact(n - 1)}`)}`, m(`${fact(n)} - ${2 * fact(n - 1)} = ${value}`)],
            },
          };
        },
        () => {
          const n = r.int(4, 7);
          const value = fact(n - 1);
          return {
            prompt: {
              en: `In how many ways can ${m(String(n))} people sit around a round table? (Seatings that differ by a rotation are the same.)`,
              ko: `${m(String(n))}명이 원 모양의 탁자에 일정한 간격으로 둘러앉는 경우의 수는? (단, 회전하여 일치하는 것은 같은 것으로 본다.)`,
            },
            value,
            solution: {
              en: [`Fix one person's seat and arrange the rest: ${m(`(${n} - 1)! = ${value}`)}.`],
              ko: [`한 사람의 자리를 고정하고 나머지를 배열하면 ${m(`(${n} - 1)! = ${value}`)}`],
            },
          };
        },
        () => {
          const [boys, girls] = [r.int(3, 6), r.int(3, 6)];
          const [a, b] = [r.int(1, 3), r.int(1, 2)];
          const value = C(boys, a) * C(girls, b);
          return {
            prompt: {
              en: `From ${m(String(boys))} boys and ${m(String(girls))} girls, ${m(String(a))} boys and ${m(String(b))} girls are chosen. In how many ways?`,
              ko: `남학생 ${m(String(boys))}명과 여학생 ${m(String(girls))}명 중에서 남학생 ${m(String(a))}명과 여학생 ${m(String(b))}명을 뽑는 경우의 수는?`,
            },
            value,
            solution: same(`${m(`{}_{${boys}}\\mathrm{C}_{${a}} \\times {}_{${girls}}\\mathrm{C}_{${b}} = ${C(boys, a)} \\times ${C(girls, b)} = ${value}`)}`),
          };
        },
      ]),
  },
};
