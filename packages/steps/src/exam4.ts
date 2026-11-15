/**
 * Four-point exam problems for the units that had few: 대수, 미적분Ⅱ,
 * 확률과 통계 and 기하. Each puts two or three steps together the way the
 * harder short-answer problems do, and picks its numbers so the answer is
 * a whole number.
 */
import { forms, frac, gcdInt, m, minus, type ExamTemplate } from './exam';

const C = (n: number, k: number): number => {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
};
const coprime = (n: number, d: number) => {
  const g = gcdInt(n, d) || 1;
  return { q: n / g, p: d / g };
};
const pq = {
  en: 'Write it as $$\\frac{q}{p}$$ with coprime natural numbers p and q, and give p + q.',
  ko: '(단, p와 q는 서로소인 자연수이다.)',
};
const coef = (c: number, v: string) => (c === 1 ? v : c === -1 ? `-${v}` : `${c}${v}`);

export const FOUR_POINT: Record<string, ExamTemplate> = {
  // ---------------- 대수
  'exam-alg-recurrence-back': {
    unit: 'algebra',
    points: 4,
    make: (r) => {
      // a(n+1) = a(n)/2 when even, a(n) + k when odd; every a(1) with a(steps+1) = target
      for (;;) {
        const k = r.pick([1, 3, 5] as const);
        const steps = r.int(3, 4);
        const target = r.int(1, 6);
        const step = (a: number) => (a % 2 === 0 ? a / 2 : a + k);
        const starts: number[] = [];
        for (let a = 1; a <= 400; a++) {
          let x = a;
          for (let s = 0; s < steps; s++) x = step(x);
          if (x === target) starts.push(a);
        }
        const value = starts.reduce((s, a) => s + a, 0);
        if (starts.length < 2 || starts.length > 6 || value > 999) continue;
        const n = steps + 1;
        return {
          prompt: {
            en: `A sequence of natural numbers has ${m(`a_{n+1} = \\frac{a_{n}}{2}`)} when ${m('a_{n}')} is even and ${m(`a_{n+1} = a_{n} + ${k}`)} when it is odd. If ${m(`a_{${n}} = ${target}`)}, find the sum of all possible values of ${m('a_{1}')}.`,
            ko: `모든 항이 자연수인 수열 ${m('\\{a_{n}\\}')}이 모든 자연수 ${m('n')}에 대하여 ${m(`a_{n+1} = \\begin{cases} \\frac{a_{n}}{2} & (a_{n}\\text{이 짝수인 경우}) \\\\ a_{n} + ${k} & (a_{n}\\text{이 홀수인 경우}) \\end{cases}`)}를 만족시킨다. ${m(`a_{${n}} = ${target}`)}일 때, 가능한 모든 ${m('a_{1}')}의 값의 합은?`,
          },
          value,
          solution: {
            en: [`Work backwards: a term before ${m('x')} is ${m('2x')} (always) or ${m(`x - ${k}`)} (if that is odd and positive).`, `Going back ${steps} steps from ${m(String(target))} gives ${m(starts.join(', '))}.`, `Their sum is ${m(String(value))}.`],
            ko: [`거꾸로 생각하면 ${m('x')}의 앞 항은 ${m('2x')}이거나, ${m(`x - ${k}`)}가 홀수인 자연수일 때 ${m(`x - ${k}`)}`, `${m(String(target))}에서 ${steps}단계 거슬러 올라가면 ${m('a_{1}')}은 ${m(starts.join(', '))}`, `합은 ${m(String(value))}`],
          },
        };
      }
    },
  },
  'exam-alg-trig-sum': {
    unit: 'algebra',
    points: 4,
    make: (r) => {
      const b = r.int(2, 4);
      const [tex, sign] = r.pick([
        ['\\frac{1}{2}', 1],
        ['\\frac{\\sqrt{3}}{2}', 1],
        ['\\frac{1}{3}', 1],
        ['-\\frac{1}{2}', -1],
        ['-\\frac{\\sqrt{2}}{2}', -1],
        ['-\\frac{2}{3}', -1],
      ] as const);
      // in each period the two roots add up to π/b (s > 0) or 3π/b (s < 0), shifted by the period
      const value = 2 * b - sign;
      const per = sign > 0 ? '\\frac{\\pi}{' + b + '}' : '\\frac{3\\pi}{' + b + '}';
      return {
        prompt: {
          en: `The solutions of ${m(`\\sin ${b}x = ${tex}`)} with ${m('0 \\le x < 2\\pi')} add up to ${m('k\\pi')}. Find ${m('k')}.`,
          ko: `${m('0 \\le x < 2\\pi')}일 때, 방정식 ${m(`\\sin ${b}x = ${tex}`)}의 모든 해의 합이 ${m('k\\pi')}이다. ${m('k')}의 값은?`,
        },
        value,
        solution: {
          en: [`${m(`\\sin ${b}x`)} has period ${m(`\\frac{2\\pi}{${b}}`)}, so there are ${m(String(b))} periods with two solutions each.`, `In the first period the two solutions are symmetric about ${m(sign > 0 ? `x = \\frac{\\pi}{${2 * b}}` : `x = \\frac{3\\pi}{${2 * b}}`)}, adding to ${m(per)}; each later period adds ${m(`2 \\times \\frac{2\\pi}{${b}}`)} more per step.`, `Sum: ${m(`${b} \\times ${per} + \\frac{4\\pi}{${b}}(0 + 1 + \\cdots + ${b - 1}) = ${value}\\pi`)}.`],
          ko: [`${m(`\\sin ${b}x`)}의 주기는 ${m(`\\frac{2\\pi}{${b}}`)}이므로 한 주기마다 해가 2개씩, ${m(String(b))}주기`, `첫 주기의 두 해는 직선 ${m(sign > 0 ? `x = \\frac{\\pi}{${2 * b}}` : `x = \\frac{3\\pi}{${2 * b}}`)}에 대하여 대칭이므로 합은 ${m(per)}, 다음 주기마다 합이 ${m(`2 \\times \\frac{2\\pi}{${b}}`)}씩 늘어난다`, `모든 해의 합은 ${m(`${b} \\times ${per} + \\frac{4\\pi}{${b}}(0 + 1 + \\cdots + ${b - 1}) = ${value}\\pi`)}`],
        },
      };
    },
  },
  'exam-alg-arith-abs': {
    unit: 'algebra',
    points: 4,
    make: (r) => {
      // a(n) = d(n − mid): |a(p)| = |a(q)| with p + q = 2·mid, and a(s) given
      for (;;) {
        const mid = r.int(4, 8);
        const d = r.nonzero(-4, 4);
        const gap = r.int(1, 3);
        const [p, q] = [mid - gap, mid + gap];
        let s = r.int(1, 12);
        if (s === mid) s += 1;
        const N = r.int(mid + 2, 15);
        const a = (n: number) => d * (n - mid);
        const value = Array.from({ length: N }, (_, k) => Math.abs(a(k + 1))).reduce((x, y) => x + y, 0);
        if (value > 999) continue;
        return {
          prompt: {
            en: `An arithmetic sequence with nonzero common difference has ${m(`|a_{${p}}| = |a_{${q}}|`)} and ${m(`a_{${s}} = ${a(s)}`)}. Find ${m(`\\sum_{k=1}^{${N}} |a_{k}|`)}.`,
            ko: `공차가 0이 아닌 등차수열 ${m('\\{a_{n}\\}')}에 대하여 ${m(`|a_{${p}}| = |a_{${q}}|`)}, ${m(`a_{${s}} = ${a(s)}`)}일 때, ${m(`\\sum_{k=1}^{${N}} |a_{k}|`)}의 값은?`,
          },
          value,
          solution: {
            en: [`${m(`a_{${p}} \\ne a_{${q}}`)}, so ${m(`a_{${p}} = -a_{${q}}`)}: the middle term ${m(`a_{${mid}} = 0`)}.`, `${m(`a_{${s}} = ${coef(s - mid, 'd')} = ${a(s)}`)} gives ${m(`d = ${d}`)}, so ${m(`a_{n} = ${d}(${minus('n', mid)})`)}.`, `${m(`\\sum_{k=1}^{${N}} |a_{k}| = ${Math.abs(d)}\\left(\\sum_{j=1}^{${mid - 1}} j + \\sum_{j=1}^{${N - mid}} j\\right) = ${value}`)}.`],
            ko: [`공차가 0이 아니므로 ${m(`a_{${p}} = -a_{${q}}`)}, 즉 ${m(`a_{${mid}} = 0`)}`, `${m(`a_{${s}} = ${coef(s - mid, 'd')} = ${a(s)}`)}에서 ${m(`d = ${d}`)}, ${m(`a_{n} = ${d}(${minus('n', mid)})`)}`, `${m(`\\sum_{k=1}^{${N}} |a_{k}| = ${Math.abs(d)}\\left(\\sum_{j=1}^{${mid - 1}} j + \\sum_{j=1}^{${N - mid}} j\\right) = ${value}`)}`],
          },
        };
      }
    },
  },

  // ---------------- 미적분Ⅱ
  'exam-c2-inverse-integral': {
    unit: 'calc2',
    points: 4,
    make: (r) => {
      const [b, p] = [r.pick([2, 4] as const), r.int(1, 9)];
      const fb = b ** 3 + p * b;
      const value = (3 * b ** 4) / 4 + (p * b * b) / 2;
      return {
        prompt: {
          en: `${m('g')} is the inverse of ${m(`f(x) = x^{3} + ${coef(p, 'x')}`)}. Find ${m(`\\int_{0}^{${fb}} g(x)\\,dx`)}.`,
          ko: `함수 ${m(`f(x) = x^{3} + ${coef(p, 'x')}`)}의 역함수를 ${m('g(x)')}라 할 때, ${m(`\\int_{0}^{${fb}} g(x)\\,dx`)}의 값은?`,
        },
        value,
        solution: {
          en: [`${m(`f(0) = 0`)}, ${m(`f(${b}) = ${fb}`)}: the areas under ${m('f')} on ${m(`[0, ${b}]`)} and under ${m('g')} on ${m(`[0, ${fb}]`)} fill the rectangle ${m(`${b} \\times ${fb}`)}.`, `${m(`\\int_{0}^{${b}} f(x)\\,dx = \\frac{${b}^{4}}{4} + \\frac{${p} \\times ${b}^{2}}{2} = ${b ** 4 / 4 + (p * b * b) / 2}`)}.`, `${m(`\\int_{0}^{${fb}} g(x)\\,dx = ${b * fb} - ${b ** 4 / 4 + (p * b * b) / 2} = ${value}`)}.`],
          ko: [`${m('f(0) = 0')}, ${m(`f(${b}) = ${fb}`)}이므로 ${m(`\\int_{0}^{${b}} f(x)\\,dx + \\int_{0}^{${fb}} g(x)\\,dx = ${b} \\times ${fb}`)}`, `${m(`\\int_{0}^{${b}} f(x)\\,dx = \\frac{${b}^{4}}{4} + \\frac{${p} \\times ${b}^{2}}{2} = ${b ** 4 / 4 + (p * b * b) / 2}`)}`, `${m(`\\int_{0}^{${fb}} g(x)\\,dx = ${b * fb} - ${b ** 4 / 4 + (p * b * b) / 2} = ${value}`)}`],
        },
      };
    },
  },
  'exam-c2-exp-extrema': {
    unit: 'calc2',
    points: 4,
    make: (r) => {
      // f'(x) = (x² + (a+2)x + a + b)eˣ with roots s < t
      const s = r.int(-5, 1);
      const t = s + r.int(1, 5);
      const a = -(s + t) - 2;
      const b = s * t - a;
      const value = a * b;
      return {
        prompt: {
          en: `${m('f(x) = (x^{2} + ax + b)e^{x}')} has local extrema at ${m(`x = ${s}`)} and ${m(`x = ${t}`)}. Find ${m('ab')}.`,
          ko: `함수 ${m('f(x) = (x^{2} + ax + b)e^{x}')}가 ${m(`x = ${s}`)}, ${m(`x = ${t}`)}에서 극값을 가질 때, ${m('ab')}의 값은? (단, ${m('a, b')}는 상수이다.)`,
        },
        value,
        solution: {
          en: [`${m("f'(x) = \\{x^{2} + (a + 2)x + a + b\\}e^{x}")}, and ${m('e^{x} > 0')}.`, `The quadratic has roots ${m(`${s}, ${t}`)}: ${m(`a + 2 = ${-(s + t)}`)}, ${m(`a + b = ${s * t}`)}.`, `${m(`a = ${a}`)}, ${m(`b = ${b}`)}, ${m(`ab = ${value}`)}.`],
          ko: [`${m("f'(x) = \\{x^{2} + (a + 2)x + a + b\\}e^{x}")}이고 ${m('e^{x} > 0')}`, `이차식의 두 근이 ${m(`${s}, ${t}`)}이므로 ${m(`a + 2 = ${-(s + t)}`)}, ${m(`a + b = ${s * t}`)}`, `${m(`a = ${a}`)}, ${m(`b = ${b}`)}이므로 ${m(`ab = ${value}`)}`],
        },
      };
    },
  },
  'exam-c2-riemann': {
    unit: 'calc2',
    points: 4,
    make: (r) => {
      for (;;) {
        const [q, k] = [r.int(1, 2), r.int(1, 3)];
        const t = r.int(1, 4);
        const p = q * (k + 1) * t;
        const value = t * ((1 + q) ** (k + 1) - 1);
        if (value > 999) continue;
        const inner = `1 + \\frac{${q === 1 ? '' : q}k}{n}`;
        return {
          prompt: {
            en: `Find ${m(`\\lim_{n \\to \\infty} \\sum_{k=1}^{n} \\frac{${p}}{n}\\left(${inner}\\right)^{${k}}`)}.`,
            ko: `${m(`\\lim_{n \\to \\infty} \\sum_{k=1}^{n} \\frac{${p}}{n}\\left(${inner}\\right)^{${k}}`)}의 값은?`,
          },
          value,
          solution: {
            en: [`With ${m(`x = ${inner}`)} and ${m(`\\Delta x = \\frac{${q}}{n}`)}, the sum is ${m(`\\frac{${p}}{${q}}\\sum x^{${k}}\\Delta x`)}.`, `${m(`\\frac{${p}}{${q}}\\int_{1}^{${1 + q}} x^{${k}}\\,dx = \\frac{${p}}{${q}} \\times \\frac{${1 + q}^{${k + 1}} - 1}{${k + 1}} = ${value}`)}.`],
            ko: [`${m(`x = ${inner}`)}로 놓으면 ${m(`\\Delta x = \\frac{${q}}{n}`)}이므로 ${m(`\\frac{${p}}{${q}}\\sum x^{${k}}\\Delta x`)}`, `${m(`\\frac{${p}}{${q}}\\int_{1}^{${1 + q}} x^{${k}}\\,dx = \\frac{${p}}{${q}} \\times \\frac{${1 + q}^{${k + 1}} - 1}{${k + 1}} = ${value}`)}`],
          },
        };
      }
    },
  },

  // ---------------- 확률과 통계
  'exam-st-functions': {
    unit: 'stats',
    points: 4,
    make: (r) => {
      const n = r.int(4, 6);
      const Y = `\\{${Array.from({ length: n }, (_, k) => k + 1).join(', ')}\\}`;
      const sets = { en: `How many functions ${m(`f : \\{1, 2, 3, 4\\} \\to ${Y}`)} have`, ko: `두 집합 ${m('X = \\{1, 2, 3, 4\\}')}, ${m(`Y = ${Y}`)}에 대하여` };
      return forms(r, [
        () => {
          const c = r.int(2, n - 1);
          // f(1) ≤ f(2) = c ≤ f(3) ≤ f(4): c ways before, H(n − c + 1, 2) after
          const value = c * C(n - c + 2, 2);
          return {
            prompt: {
              en: `${sets.en} ${m('f(1) \\le f(2) \\le f(3) \\le f(4)')} and ${m(`f(2) = ${c}`)}?`,
              ko: `${sets.ko} ${m('f(1) \\le f(2) \\le f(3) \\le f(4)')}, ${m(`f(2) = ${c}`)}를 만족시키는 함수 ${m('f : X \\to Y')}의 개수는?`,
            },
            value,
            solution: {
              en: [`${m(`f(1) \\le ${c}`)}: ${m(String(c))} choices.`, `${m(`${c} \\le f(3) \\le f(4) \\le ${n}`)}: ${m(`{}_{${n - c + 1}}\\mathrm{H}_{2} = {}_{${n - c + 2}}\\mathrm{C}_{2} = ${C(n - c + 2, 2)}`)}.`, `${m(`${c} \\times ${C(n - c + 2, 2)} = ${value}`)}.`],
              ko: [`${m(`f(1) \\le ${c}`)}인 경우 ${m(String(c))}가지`, `${m(`${c} \\le f(3) \\le f(4) \\le ${n}`)}인 경우 ${m(`{}_{${n - c + 1}}\\mathrm{H}_{2} = {}_{${n - c + 2}}\\mathrm{C}_{2} = ${C(n - c + 2, 2)}`)}가지`, `${m(`${c} \\times ${C(n - c + 2, 2)} = ${value}`)}`],
            },
          };
        },
        () => {
          const c = r.int(2, n - 2);
          // f(1) < f(2) = c < f(3) < f(4): c − 1 ways before, C(n − c, 2) after
          const value = (c - 1) * C(n - c, 2);
          return {
            prompt: {
              en: `${sets.en} ${m('f(1) < f(2) < f(3) < f(4)')} and ${m(`f(2) = ${c}`)}?`,
              ko: `${sets.ko} ${m('f(1) < f(2) < f(3) < f(4)')}, ${m(`f(2) = ${c}`)}를 만족시키는 함수 ${m('f : X \\to Y')}의 개수는?`,
            },
            value,
            solution: {
              en: [`${m(`f(1) < ${c}`)}: ${m(String(c - 1))} choices.`, `${m('f(3) < f(4)')} from the ${m(String(n - c))} numbers above ${m(String(c))}: ${m(`{}_{${n - c}}\\mathrm{C}_{2} = ${C(n - c, 2)}`)}.`, `${m(`${c - 1} \\times ${C(n - c, 2)} = ${value}`)}.`],
              ko: [`${m(`f(1) < ${c}`)}인 경우 ${m(String(c - 1))}가지`, `${m(String(c))}보다 큰 ${m(String(n - c))}개의 수 중에서 ${m('f(3), f(4)')}를 정하는 경우 ${m(`{}_{${n - c}}\\mathrm{C}_{2} = ${C(n - c, 2)}`)}가지`, `${m(`${c - 1} \\times ${C(n - c, 2)} = ${value}`)}`],
            },
          };
        },
        () => {
          const c = r.int(2, n);
          // f(1) ≤ f(2) ≤ f(3) ≤ f(4) = c: three values from 1..c with repetition
          const value = C(c + 2, 3);
          return {
            prompt: {
              en: `${sets.en} ${m('f(1) \\le f(2) \\le f(3) \\le f(4)')} and ${m(`f(4) = ${c}`)}?`,
              ko: `${sets.ko} ${m('f(1) \\le f(2) \\le f(3) \\le f(4)')}, ${m(`f(4) = ${c}`)}를 만족시키는 함수 ${m('f : X \\to Y')}의 개수는?`,
            },
            value,
            solution: {
              en: [`${m(`f(1) \\le f(2) \\le f(3) \\le ${c}`)}: three of ${m(`1, 2, \\ldots, ${c}`)} with repetition, in order.`, `${m(`{}_{${c}}\\mathrm{H}_{3} = {}_{${c + 2}}\\mathrm{C}_{3} = ${value}`)}.`],
              ko: [`${m(`f(1) \\le f(2) \\le f(3) \\le ${c}`)}이므로 ${m(`1, 2, \\ldots, ${c}`)} 중에서 중복을 허락하여 ${m('3')}개를 택하면 된다.`, `${m(`{}_{${c}}\\mathrm{H}_{3} = {}_{${c + 2}}\\mathrm{C}_{3} = ${value}`)}`],
            },
          };
        },
      ]);
    },
  },
  'exam-st-sample-mean': {
    unit: 'stats',
    points: 4,
    make: (r) => {
      for (;;) {
        const a = r.int(2, 6);
        const n = r.pick([2, 4, 8] as const);
        if ((a * a) % (2 * n) !== 0) continue;
        const V = (a * a) / 2;
        const Vm = V / n;
        const pop = {
          en: `A population has ${m(`\\mathrm{P}(X = 0) = \\frac{1}{4}`)}, ${m(`\\mathrm{P}(X = ${a}) = \\frac{1}{2}`)}, ${m(`\\mathrm{P}(X = ${2 * a}) = \\frac{1}{4}`)}.`,
          ko: `모집단의 확률변수 ${m('X')}가 ${m(`\\mathrm{P}(X = 0) = \\frac{1}{4}`)}, ${m(`\\mathrm{P}(X = ${a}) = \\frac{1}{2}`)}, ${m(`\\mathrm{P}(X = ${2 * a}) = \\frac{1}{4}`)}이다.`,
        };
        const moments = { en: `${m(`\\mathrm{E}(X) = ${a}`)}, ${m(`\\mathrm{V}(X) = \\frac{1}{4}(${a})^{2} \\times 2 = ${V}`)}.`, ko: `${m(`\\mathrm{E}(X) = ${a}`)}, ${m(`\\mathrm{V}(X) = \\frac{1}{4}(${a})^{2} \\times 2 = ${V}`)}` };
        return forms(r, [
          () => {
            const value = Vm + a * a;
            return {
              prompt: {
                en: `${pop.en} ${m('\\overline{X}')} is the mean of a random sample of size ${m(String(n))}. Find ${m('\\mathrm{E}(\\overline{X}^{2})')}.`,
                ko: `${pop.ko} 이 모집단에서 크기가 ${m(String(n))}인 표본을 임의추출하여 구한 표본평균을 ${m('\\overline{X}')}라 할 때, ${m('\\mathrm{E}(\\overline{X}^{2})')}의 값은?`,
              },
              value,
              solution: {
                en: [moments.en, `${m(`\\mathrm{E}(\\overline{X}) = ${a}`)}, ${m(`\\mathrm{V}(\\overline{X}) = \\frac{${V}}{${n}} = ${Vm}`)}.`, `${m(`\\mathrm{E}(\\overline{X}^{2}) = \\mathrm{V}(\\overline{X}) + \\{\\mathrm{E}(\\overline{X})\\}^{2} = ${value}`)}.`],
                ko: [moments.ko, `${m(`\\mathrm{E}(\\overline{X}) = ${a}`)}, ${m(`\\mathrm{V}(\\overline{X}) = \\frac{${V}}{${n}} = ${Vm}`)}`, `${m(`\\mathrm{E}(\\overline{X}^{2}) = \\mathrm{V}(\\overline{X}) + \\{\\mathrm{E}(\\overline{X})\\}^{2} = ${value}`)}`],
              },
            };
          },
          () => {
            const value = a + Vm;
            return {
              prompt: {
                en: `${pop.en} ${m('\\overline{X}')} is the mean of a random sample of size ${m(String(n))}. Find ${m('\\mathrm{E}(\\overline{X}) + \\mathrm{V}(\\overline{X})')}.`,
                ko: `${pop.ko} 이 모집단에서 크기가 ${m(String(n))}인 표본을 임의추출하여 구한 표본평균을 ${m('\\overline{X}')}라 할 때, ${m('\\mathrm{E}(\\overline{X}) + \\mathrm{V}(\\overline{X})')}의 값은?`,
              },
              value,
              solution: {
                en: [moments.en, `${m(`\\mathrm{E}(\\overline{X}) = ${a}`)}, ${m(`\\mathrm{V}(\\overline{X}) = \\frac{${V}}{${n}} = ${Vm}`)}.`, `The sum is ${m(String(value))}.`],
                ko: [moments.ko, `${m(`\\mathrm{E}(\\overline{X}) = ${a}`)}, ${m(`\\mathrm{V}(\\overline{X}) = \\frac{${V}}{${n}} = ${Vm}`)}`, `따라서 ${m(String(value))}`],
              },
            };
          },
          () => ({
            prompt: {
              en: `${pop.en} ${m('\\overline{X}')} is the mean of a random sample of size ${m('n')}, and ${m(`\\mathrm{V}(\\overline{X}) = ${Vm}`)}. Find ${m('n')}.`,
              ko: `${pop.ko} 이 모집단에서 크기가 ${m('n')}인 표본을 임의추출하여 구한 표본평균 ${m('\\overline{X}')}에 대하여 ${m(`\\mathrm{V}(\\overline{X}) = ${Vm}`)}일 때, ${m('n')}의 값은?`,
            },
            value: n,
            solution: {
              en: [moments.en, `${m(`\\mathrm{V}(\\overline{X}) = \\frac{${V}}{n} = ${Vm}`)}, so ${m(`n = ${n}`)}.`],
              ko: [moments.ko, `${m(`\\mathrm{V}(\\overline{X}) = \\frac{${V}}{n} = ${Vm}`)}이므로 ${m(`n = ${n}`)}`],
            },
          }),
        ]);
      }
    },
  },
  'exam-st-more-white': {
    unit: 'stats',
    points: 4,
    make: (r) => {
      const [w, b] = [r.int(3, 6), r.int(2, 5)];
      const all = C(w + b, 3);
      const bag = {
        en: `A bag holds ${m(String(w))} white and ${m(String(b))} black balls. Three are drawn at once.`,
        ko: `흰 공 ${m(String(w))}개와 검은 공 ${m(String(b))}개가 들어 있는 주머니에서 임의로 ${m('3')}개의 공을 동시에 꺼낼 때,`,
      };
      const ask = (good: number, en: string, ko: string, workEn: string, workKo: string) => {
        const { q, p } = coprime(good, all);
        return {
          prompt: { en: `${bag.en} The probability that ${en} is ${m('\\frac{q}{p}')}. ${pq.en}`, ko: `${bag.ko} ${ko} 확률은 ${m('\\frac{q}{p}')}이다. ${m('p + q')}의 값은? ${pq.ko}` },
          value: p + q,
          solution: {
            en: [`${workEn}: ${m(String(good))} of ${m(`{}_{${w + b}}\\mathrm{C}_{3} = ${all}`)}.`, `${m(`\\frac{${good}}{${all}} = ${frac(good, all)}`)}, so ${m(`p + q = ${p + q}`)}.`],
            ko: [`${workKo}: 전체 ${m(`{}_{${w + b}}\\mathrm{C}_{3} = ${all}`)}가지 중 ${m(String(good))}가지`, `${m(`\\frac{${good}}{${all}} = ${frac(good, all)}`)}이므로 ${m(`p + q = ${p + q}`)}`],
          },
        };
      };
      return forms(r, [
        () =>
          ask(
            C(w, 2) * C(b, 1) + C(w, 3),
            'there are more white than black among them',
            '꺼낸 흰 공의 개수가 검은 공의 개수보다 많을',
            `2 or 3 white: ${m(`{}_{${w}}\\mathrm{C}_{2} \\times {}_{${b}}\\mathrm{C}_{1} + {}_{${w}}\\mathrm{C}_{3}`)}`,
            `흰 공이 2개 또는 3개인 경우 ${m(`{}_{${w}}\\mathrm{C}_{2} \\times {}_{${b}}\\mathrm{C}_{1} + {}_{${w}}\\mathrm{C}_{3}`)}`,
          ),
        () =>
          ask(
            C(w, 2) * C(b, 1),
            'exactly two of them are white',
            '흰 공이 정확히 2개 나올',
            `${m(`{}_{${w}}\\mathrm{C}_{2} \\times {}_{${b}}\\mathrm{C}_{1}`)}`,
            `${m(`{}_{${w}}\\mathrm{C}_{2} \\times {}_{${b}}\\mathrm{C}_{1}`)}`,
          ),
        () =>
          ask(
            all - C(w, 3),
            'at least one of them is black',
            '검은 공이 적어도 한 개 나올',
            `Everything but three white: ${m(`{}_{${w + b}}\\mathrm{C}_{3} - {}_{${w}}\\mathrm{C}_{3}`)}`,
            `여사건은 모두 흰 공인 경우이므로 ${m(`{}_{${w + b}}\\mathrm{C}_{3} - {}_{${w}}\\mathrm{C}_{3}`)}`,
          ),
      ]);
    },
  },

  // ---------------- 기하
  'exam-geo-ellipse-min': {
    unit: 'geometry',
    points: 4,
    make: (r) => {
      const [b, c, a] = r.pick([[4, 3, 5], [3, 4, 5], [8, 6, 10], [6, 8, 10], [12, 5, 13], [5, 12, 13]] as const);
      const setup = {
        en: `${m("\\mathrm{F}, \\mathrm{F}'")} are the foci of ${m(`\\frac{x^{2}}{${a * a}} + \\frac{y^{2}}{${b * b}} = 1`)}. For ${m('\\mathrm{P}')} on the ellipse, find`,
        ko: `타원 ${m(`\\frac{x^{2}}{${a * a}} + \\frac{y^{2}}{${b * b}} = 1`)}의 두 초점을 ${m("\\mathrm{F}, \\mathrm{F}'")}이라 하자. 이 타원 위의 점 ${m('\\mathrm{P}')}에 대하여`,
      };
      const sum = { en: `${m(`\\overline{\\mathrm{PF}} + \\overline{\\mathrm{PF}'} = ${2 * a}`)}`, ko: `${m(`\\overline{\\mathrm{PF}} + \\overline{\\mathrm{PF}'} = ${2 * a}`)}` };
      const squares = `\\overline{\\mathrm{PF}}^{2} + \\overline{\\mathrm{PF}'}^{2}`;
      const identity = `${squares} = ${4 * a * a} - 2\\,\\overline{\\mathrm{PF}} \\times \\overline{\\mathrm{PF}'}`;
      return forms(r, [
        () => {
          const value = 2 * a * a;
          return {
            prompt: { en: `${setup.en} the least value of ${m(squares)}.`, ko: `${setup.ko} ${m(squares)}의 최솟값은?` },
            value,
            solution: {
              en: [`${sum.en}, so ${m(identity)}.`, `The product is largest, ${m(`${a}^{2} = ${a * a}`)}, when ${m(`\\overline{\\mathrm{PF}} = \\overline{\\mathrm{PF}'} = ${a}`)} (P on the y-axis).`, `Least value ${m(`${4 * a * a} - ${2 * a * a} = ${value}`)}.`],
              ko: [`${sum.ko}이므로 ${m(identity)}`, `산술평균과 기하평균의 관계에 의하여 곱은 ${m(`\\overline{\\mathrm{PF}} = \\overline{\\mathrm{PF}'} = ${a}`)}일 때 최대 ${m(String(a * a))}`, `최솟값은 ${m(`${4 * a * a} - ${2 * a * a} = ${value}`)}`],
            },
          };
        },
        () => ({
          prompt: { en: `${setup.en} the greatest value of ${m("\\overline{\\mathrm{PF}} \\times \\overline{\\mathrm{PF}'}")}.`, ko: `${setup.ko} ${m("\\overline{\\mathrm{PF}} \\times \\overline{\\mathrm{PF}'}")}의 최댓값은?` },
          value: a * a,
          solution: {
            en: [`${sum.en}.`, `By the AM–GM inequality the product is at most ${m(`\\left(\\frac{${2 * a}}{2}\\right)^{2} = ${a * a}`)}, reached at ${m(`\\overline{\\mathrm{PF}} = \\overline{\\mathrm{PF}'} = ${a}`)}.`],
            ko: [sum.ko, `산술평균과 기하평균의 관계에 의하여 곱의 최댓값은 ${m(`\\left(\\frac{${2 * a}}{2}\\right)^{2} = ${a * a}`)} (${m(`\\overline{\\mathrm{PF}} = \\overline{\\mathrm{PF}'} = ${a}`)}일 때)`],
          },
        }),
        () => {
          const value = 2 * a * a + 2 * c * c;
          return {
            prompt: { en: `${setup.en} the greatest value of ${m(squares)}.`, ko: `${setup.ko} ${m(squares)}의 최댓값은?` },
            value,
            solution: {
              en: [`${sum.en}, so ${m(identity)}.`, `${m(`c^{2} = ${a * a} - ${b * b}`)} gives ${m(`c = ${c}`)}; the product is least at a vertex on the x-axis: ${m(`(${a} + ${c})(${a} - ${c}) = ${a * a - c * c}`)}.`, `Greatest value ${m(`${4 * a * a} - ${2 * (a * a - c * c)} = ${value}`)}.`],
              ko: [`${sum.ko}이므로 ${m(identity)}`, `${m(`c^{2} = ${a * a} - ${b * b}`)}에서 ${m(`c = ${c}`)}이고, 곱은 점 ${m('\\mathrm{P}')}가 장축의 끝점일 때 최소 ${m(`(${a} + ${c})(${a} - ${c}) = ${a * a - c * c}`)}`, `최댓값은 ${m(`${4 * a * a} - ${2 * (a * a - c * c)} = ${value}`)}`],
            },
          };
        },
      ]);
    },
  },
  'exam-geo-dot-max': {
    unit: 'geometry',
    points: 4,
    make: (r) => {
      for (;;) {
        const [d, c, rad] = [r.int(1, 5), r.int(1, 6), r.int(1, 5)];
        const far = c + rad;
        const near = Math.abs(c - rad);
        if (far * far - d * d <= 0) continue;
        const setup = {
          en: `${m(`\\mathrm{A}(-${d}, 0)`)}, ${m(`\\mathrm{B}(${d}, 0)`)}, and ${m('\\mathrm{P}')} moves on the circle ${m(`x^{2} + (${minus('y', c)})^{2} = ${rad * rad}`)}. Find`,
          ko: `좌표평면 위의 두 점 ${m(`\\mathrm{A}(-${d}, 0)`)}, ${m(`\\mathrm{B}(${d}, 0)`)}과 원 ${m(`x^{2} + (${minus('y', c)})^{2} = ${rad * rad}`)} 위를 움직이는 점 ${m('\\mathrm{P}')}에 대하여`,
        };
        const mid = {
          en: `With ${m('\\mathrm{O}')} the midpoint of AB: ${m('\\overrightarrow{\\mathrm{PA}} \\cdot \\overrightarrow{\\mathrm{PB}} = |\\overrightarrow{\\mathrm{PO}}|^{2} - |\\overrightarrow{\\mathrm{OA}}|^{2}')} ${m(`= |\\overrightarrow{\\mathrm{PO}}|^{2} - ${d * d}`)}.`,
          ko: `선분 AB의 중점은 원점 ${m('\\mathrm{O}')}이므로 ${m('\\overrightarrow{\\mathrm{PA}} \\cdot \\overrightarrow{\\mathrm{PB}} = |\\overrightarrow{\\mathrm{PO}}|^{2} - |\\overrightarrow{\\mathrm{OA}}|^{2}')} ${m(`= |\\overrightarrow{\\mathrm{PO}}|^{2} - ${d * d}`)}`,
        };
        const dot = '\\overrightarrow{\\mathrm{PA}} \\cdot \\overrightarrow{\\mathrm{PB}}';
        return forms(r, [
          () => {
            const value = far * far - d * d;
            return {
              prompt: { en: `${setup.en} the greatest value of ${m(dot)}.`, ko: `${setup.ko} ${m(dot)}의 최댓값은?` },
              value,
              solution: {
                en: [mid.en, `${m('|\\overrightarrow{\\mathrm{PO}}|')} is at most ${m(`${c} + ${rad} = ${far}`)} (the centre ${m(`(0, ${c})`)} is ${m(String(c))} from O).`, `Greatest value ${m(`${far * far} - ${d * d} = ${value}`)}.`],
                ko: [mid.ko, `원의 중심 ${m(`(0, ${c})`)}와 원점 사이의 거리가 ${m(String(c))}이므로 ${m('|\\overrightarrow{\\mathrm{PO}}|')}의 최댓값은 ${m(`${c} + ${rad} = ${far}`)}`, `최댓값은 ${m(`${far * far} - ${d * d} = ${value}`)}`],
              },
            };
          },
          () => {
            const value = near * near - d * d;
            return {
              prompt: { en: `${setup.en} the least value of ${m(dot)}.`, ko: `${setup.ko} ${m(dot)}의 최솟값은?` },
              value,
              solution: {
                en: [mid.en, `${m('|\\overrightarrow{\\mathrm{PO}}|')} is at least ${m(`|${c} - ${rad}| = ${near}`)} (the centre ${m(`(0, ${c})`)} is ${m(String(c))} from O).`, `Least value ${m(`${near * near} - ${d * d} = ${value}`)}.`],
                ko: [mid.ko, `원의 중심 ${m(`(0, ${c})`)}와 원점 사이의 거리가 ${m(String(c))}이므로 ${m('|\\overrightarrow{\\mathrm{PO}}|')}의 최솟값은 ${m(`|${c} - ${rad}| = ${near}`)}`, `최솟값은 ${m(`${near * near} - ${d * d} = ${value}`)}`],
              },
            };
          },
          () => {
            const value = 2 * far * far + 2 * d * d;
            const sq = '|\\overrightarrow{\\mathrm{PA}}|^{2} + |\\overrightarrow{\\mathrm{PB}}|^{2}';
            return {
              prompt: { en: `${setup.en} the greatest value of ${m(sq)}.`, ko: `${setup.ko} ${m(sq)}의 최댓값은?` },
              value,
              solution: {
                en: [`With ${m('\\mathrm{O}')} the midpoint of AB: ${m(`${sq} = 2|\\overrightarrow{\\mathrm{PO}}|^{2} + 2|\\overrightarrow{\\mathrm{OA}}|^{2} = 2|\\overrightarrow{\\mathrm{PO}}|^{2} + ${2 * d * d}`)}.`, `${m('|\\overrightarrow{\\mathrm{PO}}|')} is at most ${m(`${c} + ${rad} = ${far}`)}.`, `Greatest value ${m(`2 \\times ${far * far} + ${2 * d * d} = ${value}`)}.`],
                ko: [`선분 AB의 중점은 원점 ${m('\\mathrm{O}')}이므로 ${m(`${sq} = 2|\\overrightarrow{\\mathrm{PO}}|^{2} + 2|\\overrightarrow{\\mathrm{OA}}|^{2} = 2|\\overrightarrow{\\mathrm{PO}}|^{2} + ${2 * d * d}`)}`, `${m('|\\overrightarrow{\\mathrm{PO}}|')}의 최댓값은 ${m(`${c} + ${rad} = ${far}`)}`, `최댓값은 ${m(`2 \\times ${far * far} + ${2 * d * d} = ${value}`)}`],
              },
            };
          },
        ]);
      }
    },
  },
  'exam-geo-focal-chord': {
    unit: 'geometry',
    points: 4,
    make: (r) => {
      const slope = r.pick([1, 2] as const);
      const p = slope === 1 ? r.int(1, 6) : 4 * r.int(1, 3);
      // a chord through the focus with slope m: x1 + x2 = 2p + 4p/m², length = x1 + x2 + 2p
      const sum = 2 * p + (4 * p) / (slope * slope);
      const length = sum + 2 * p;
      const setup = {
        en: `A line through the focus ${m('\\mathrm{F}')} of ${m(`y^{2} = ${4 * p}x`)} with slope ${m(String(slope))} meets the parabola at ${m('\\mathrm{A}, \\mathrm{B}')}.`,
        ko: `포물선 ${m(`y^{2} = ${4 * p}x`)}의 초점 ${m('\\mathrm{F}')}를 지나고 기울기가 ${m(String(slope))}인 직선이 이 포물선과 만나는 두 점을 ${m('\\mathrm{A}, \\mathrm{B}')}라 할 때,`,
      };
      const meet = {
        en: `The line is ${m(`y = ${coef(slope, `(${minus('x', p)})`)}`)}; putting it into the parabola: ${m(`${slope === 1 ? '' : slope * slope}x^{2} - ${2 * p * slope * slope + 4 * p}x + ${slope * slope * p * p} = 0`)}, so ${m(`x_{1} + x_{2} = ${sum}`)}.`,
        ko: `직선 ${m(`y = ${coef(slope, `(${minus('x', p)})`)}`)}를 포물선의 식에 대입하면 ${m(`${slope === 1 ? '' : slope * slope}x^{2} - ${2 * p * slope * slope + 4 * p}x + ${slope * slope * p * p} = 0`)}이므로 ${m(`x_{1} + x_{2} = ${sum}`)}`,
      };
      return forms(r, [
        () => ({
          prompt: { en: `${setup.en} Find ${m('\\overline{\\mathrm{AB}}')}.`, ko: `${setup.ko} 선분 ${m('\\mathrm{AB}')}의 길이는?` },
          value: length,
          solution: {
            en: [meet.en, `By the definition of the parabola ${m('\\overline{\\mathrm{AF}} = x_{1} + ' + p)} and ${m('\\overline{\\mathrm{BF}} = x_{2} + ' + p)}.`, `${m(`\\overline{\\mathrm{AB}} = ${sum} + ${2 * p} = ${length}`)}.`],
            ko: [meet.ko, `포물선의 정의에 의하여 ${m('\\overline{\\mathrm{AF}} = x_{1} + ' + p)}, ${m('\\overline{\\mathrm{BF}} = x_{2} + ' + p)}`, `${m(`\\overline{\\mathrm{AB}} = ${sum} + ${2 * p} = ${length}`)}`],
          },
        }),
        () => ({
          prompt: { en: `${setup.en} The midpoint of ${m('\\mathrm{AB}')} is ${m('(a, b)')}. Find ${m('a')}.`, ko: `${setup.ko} 선분 ${m('\\mathrm{AB}')}의 중점의 좌표를 ${m('(a, b)')}라 하자. ${m('a')}의 값은?` },
          value: sum / 2,
          solution: { en: [meet.en, `${m(`a = \\frac{x_{1} + x_{2}}{2} = ${sum / 2}`)}.`], ko: [meet.ko, `${m(`a = \\frac{x_{1} + x_{2}}{2} = ${sum / 2}`)}`] },
        }),
        () => {
          // x1·x2 = p² from the quadratic, so AF·BF = x1x2 + p(x1 + x2) + p²
          const value = 2 * p * p + p * sum;
          const prod = '\\overline{\\mathrm{AF}} \\times \\overline{\\mathrm{BF}}';
          return {
            prompt: { en: `${setup.en} Find ${m(prod)}.`, ko: `${setup.ko} ${m(prod)}의 값은?` },
            value,
            solution: {
              en: [meet.en, `Also ${m(`x_{1}x_{2} = ${slope === 1 ? '' : `\\frac{${slope * slope * p * p}}{${slope * slope}} = `}${p * p}`)}; by the definition of the parabola ${m(`\\overline{\\mathrm{AF}} = x_{1} + ${p}`)}, ${m(`\\overline{\\mathrm{BF}} = x_{2} + ${p}`)}.`, `${m(`(x_{1} + ${p})(x_{2} + ${p}) = ${p * p} + ${p} \\times ${sum} + ${p * p} = ${value}`)}.`],
              ko: [meet.ko, `또 ${m(`x_{1}x_{2} = ${slope === 1 ? '' : `\\frac{${slope * slope * p * p}}{${slope * slope}} = `}${p * p}`)}이고, 포물선의 정의에 의하여 ${m(`\\overline{\\mathrm{AF}} = x_{1} + ${p}`)}, ${m(`\\overline{\\mathrm{BF}} = x_{2} + ${p}`)}`, `${m(`(x_{1} + ${p})(x_{2} + ${p}) = ${p * p} + ${p} \\times ${sum} + ${p * p} = ${value}`)}`],
            },
          };
        },
      ]);
    },
  },
};

