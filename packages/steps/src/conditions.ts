/**
 * 4-point problems with conditions, as the 평가원 papers set them: two facts
 * that together pin the function or the sequence down, then one number to
 * find. Five new types, and five older 4-point templates rewritten to ask
 * in three ways. Each template picks the answer's ingredients first, so
 * the conditions always have exactly one solution.
 */
import { forms, m, minus, plus, polyTex, same, seqPlot, termsPlot, withPlot, type ExamMade, type ExamTemplate } from './exam';
import { diffMark } from './links';

/** c·v as a coefficient: 3d, -d, d */
const coef = (c: number, v: string) => (c === 1 ? v : c === -1 ? `-${v}` : `${c}${v}`);
/** "+ 3" after a term, or nothing for 0 */
const tail = (c: number) => (c === 0 ? '' : ` ${plus(c)}`);
/** a number in a product, in brackets when negative */
const br = (v: number) => (v < 0 ? `(${v})` : String(v));
/** a factor x − a for a product: x, (x - 2) */
const factor = (v: string, a: number) => (a === 0 ? v : `(${minus(v, a)})`);

export const CONDITION_FOUR: Record<string, ExamTemplate> = {
  // ================================================================ new
  'exam-c4-tangent-cubic': {
    unit: 'calculus',
    points: 4,
    make: (r) => {
      // f(x) − (mx + n) = (x − α)²(x − β): touching at α, crossing at β
      const al = r.int(-3, 3);
      let be = r.int(-3, 3);
      if (be === al) be = al + r.pick([-2, 2]);
      const [mm, n] = [r.int(-5, 5), r.int(-5, 5)];
      const f = (x: number) => (x - al) ** 2 * (x - be) + mm * x + n;
      const fp = (x: number) => 2 * (x - al) * (x - be) + (x - al) ** 2 + mm;
      const line = polyTex([mm, n]);
      const minusLine = mm === 0 ? (n === 0 ? '' : n > 0 ? `- ${n}` : `+ ${-n}`) : `- (${line})`;
      const lead = {
        en: `A cubic ${m('f(x)')} with leading coefficient 1 and the line ${m(`y = ${line}`)} touch at the point where ${m(`x = ${al}`)} and meet again where ${m(`x = ${be}`)}.`,
        ko: `최고차항의 계수가 1인 삼차함수 ${m('f(x)')}에 대하여 곡선 ${m('y = f(x)')}와 직선 ${m(`y = ${line}`)}가 ${m(`x = ${al}`)}인 점에서 접하고, ${m(`x = ${be}`)}인 점에서 만난다.`,
      };
      const setup = {
        en: `${m(`f(x) ${minusLine}`)} is a cubic with leading coefficient 1, a double root ${m(String(al))} and a root ${m(String(be))}: ${m(`f(x) = ${factor('x', al)}^{2}${factor('x', be)}${mm === 0 && n === 0 ? '' : line.startsWith('-') ? ` + (${line})` : ` + ${line}`}`)}.`,
        ko: `${m(`f(x) ${minusLine}`)}는 최고차항의 계수가 1이고 ${m(String(al))}을 중근, ${m(String(be))}를 근으로 가지므로 ${m(`f(x) = ${factor('x', al)}^{2}${factor('x', be)}${mm === 0 && n === 0 ? '' : line.startsWith('-') ? ` + (${line})` : ` + ${line}`}`)}`,
      };
      return forms(r, [
        () => {
          let k = r.int(0, 3);
          if (k === al || k === be) k = 4;
          const value = f(k);
          return {
            prompt: { en: `${lead.en} Find ${m(`f(${k})`)}.`, ko: `${lead.ko} ${m(`f(${k})`)}의 값은?` },
            value,
            solution: { en: [setup.en, `${m(`f(${k}) = ${br(k - al)}^{2} \\times ${br(k - be)} ${plus(mm * k + n)} = ${value}`)}.`], ko: [setup.ko, m(`f(${k}) = ${br(k - al)}^{2} \\times ${br(k - be)} ${plus(mm * k + n)} = ${value}`)] },
          };
        },
        () => {
          const value = fp(be);
          return {
            prompt: { en: `${lead.en} Find ${m(`f'(${be})`)}.`, ko: `${lead.ko} ${m(`f'(${be})`)}의 값은?` },
            value,
            solution: {
              en: [setup.en, `${m(`f'(x) = 2${factor('x', al)}${factor('x', be)} + ${factor('x', al)}^{2}${tail(mm)}`)}, so ${m(`f'(${be}) = ${br(be - al)}^{2}${tail(mm)} = ${value}`)}.`],
              ko: [setup.ko, `${m(`f'(x) = 2${factor('x', al)}${factor('x', be)} + ${factor('x', al)}^{2}${tail(mm)}`)}이므로 ${m(`f'(${be}) = ${br(be - al)}^{2}${tail(mm)} = ${value}`)}`],
            },
          };
        },
        () => {
          const value = f(0);
          return {
            prompt: { en: `${lead.en} Find ${m('f(0)')}.`, ko: `${lead.ko} ${m('f(0)')}의 값은?` },
            value,
            solution: { en: [setup.en, `${m(`f(0) = ${br(-al)}^{2} \\times ${br(-be)} ${plus(n)} = ${value}`)}.`], ko: [setup.ko, m(`f(0) = ${br(-al)}^{2} \\times ${br(-be)} ${plus(n)} = ${value}`)] },
          };
        },
      ]);
    },
  },
  'exam-c4-continuous-product': {
    unit: 'calculus',
    points: 4,
    make: (r) => {
      // f jumps at x = a; a product with f is continuous only if the other factor is 0 at a
      for (;;) {
        const a = r.int(-2, 3);
        const [p, q, s] = [r.nonzero(-3, 3), r.int(-4, 4), r.int(-4, 4)];
        const [left, right] = [p * a + q, a * a + s];
        if (left === right) continue;
        const f = `\\begin{cases} ${polyTex([p, q])} & (x < ${a}) \\\\ ${polyTex([1, 0, s])} & (x \\ge ${a}) \\end{cases}`;
        const jump = {
          en: `${m(`\\lim_{x \\to ${a}-} f(x) = ${left}`)} but ${m(`f(${a}) = ${right}`)}: ${m('f')} jumps at ${m(`x = ${a}`)}, so the other factor must be 0 there.`,
          ko: `${m(`\\lim_{x \\to ${a}-} f(x) = ${left}`)}, ${m(`f(${a}) = ${right}`)}이므로 ${m('f(x)')}는 ${m(`x = ${a}`)}에서 불연속이고, 곱이 연속이려면 다른 인수가 ${m(`x = ${a}`)}에서 0이어야 한다`,
        };
        const list: (() => ExamMade)[] = [
          () => {
            // g(x) = (x − a)(x − ρ), fixed by g(t₀) = v
            const rho = r.int(-4, 4);
            let t0 = r.int(-2, 4);
            if (t0 === a) t0 = a + 1;
            const g = (x: number) => (x - a) * (x - rho);
            let k = r.int(-2, 4);
            if (k === t0) k += 1;
            const value = g(k);
            return {
              prompt: {
                en: `For ${m(`f(x) = ${f}`)} and a quadratic ${m('g(x)')} with leading coefficient 1, ${m('f(x)g(x)')} is continuous everywhere and ${m(`g(${t0}) = ${g(t0)}`)}. Find ${m(`g(${k})`)}.`,
                ko: `함수 ${m(`f(x) = ${f}`)}와 최고차항의 계수가 1인 이차함수 ${m('g(x)')}에 대하여 함수 ${m('f(x)g(x)')}가 실수 전체의 집합에서 연속이고 ${m(`g(${t0}) = ${g(t0)}`)}일 때, ${m(`g(${k})`)}의 값은?`,
              },
              value,
              solution: {
                en: [jump.en, `${m(`g(${a}) = 0`)}: ${m(`g(x) = ${factor('x', a)}(x - \\rho)`)}, and ${m(`g(${t0}) = ${br(t0 - a)}(${t0} - \\rho) = ${g(t0)}`)} gives ${m(`\\rho = ${rho}`)}.`, `${m(`g(${k}) = ${br(k - a)} \\times ${br(k - rho)} = ${value}`)}.`],
                ko: [jump.ko, `${m(`g(${a}) = 0`)}이므로 ${m(`g(x) = ${factor('x', a)}(x - \\rho)`)}, ${m(`g(${t0}) = ${br(t0 - a)}(${t0} - \\rho) = ${g(t0)}`)}에서 ${m(`\\rho = ${rho}`)}`, m(`g(${k}) = ${br(k - a)} \\times ${br(k - rho)} = ${value}`)],
              },
            };
          },
          () => {
            // (x + c) f(x): c = −a; asked at a point on the right-hand piece
            const k = a + r.int(1, 3);
            const value = (k - a) * (k * k + s);
            return {
              prompt: {
                en: `For ${m(`f(x) = ${f}`)}, the function ${m('h(x) = (x + c)f(x)')} is continuous everywhere for a constant ${m('c')}. Find ${m(`h(${k})`)}.`,
                ko: `함수 ${m(`f(x) = ${f}`)}에 대하여 함수 ${m('h(x) = (x + c)f(x)')}가 실수 전체의 집합에서 연속이 되도록 하는 상수 ${m('c')}가 있다. ${m(`h(${k})`)}의 값은?`,
              },
              value,
              solution: {
                en: [jump.en, `${m(`${a} + c = 0`)}, ${m(`c = ${-a}`)}.`, `${m(`h(${k}) = ${br(k - a)} \\times (${k}^{2} ${plus(s)}) = ${value}`)}.`],
                ko: [jump.ko, `${m(`${a} + c = 0`)}에서 ${m(`c = ${-a}`)}`, m(`h(${k}) = ${br(k - a)} \\times (${br(k)}^{2} ${plus(s)}) = ${value}`)],
              },
            };
          },
        ];
        // x² + bx + c with c given: it must vanish at a, which fixes b (when a ≠ 0)
        if (a !== 0)
          list.push(() => {
            const rho = r.nonzero(-4, 4);
            const g0 = a * rho;
            const [b, c] = [-(a + rho) || 0, a * rho];
            return {
              prompt: {
                en: `For ${m(`f(x) = ${f}`)} and constants ${m('b, c')}, ${m('f(x)(x^{2} + bx + c)')} is continuous everywhere and ${m(`c = ${g0}`)}. Find ${m('b')}.`,
                ko: `함수 ${m(`f(x) = ${f}`)}와 두 상수 ${m('b, c')}에 대하여 함수 ${m('f(x)(x^{2} + bx + c)')}가 실수 전체의 집합에서 연속이고 ${m(`c = ${g0}`)}일 때, ${m('b')}의 값은?`,
              },
              value: b,
              solution: {
                en: [jump.en, `${m(`${br(a)}^{2} ${a < 0 ? '-' : '+'} ${coef(Math.abs(a), 'b')} ${plus(c)} = 0`)}, so ${m(`b = ${b}`)}.`],
                ko: [jump.ko, `${m(`${br(a)}^{2} ${a < 0 ? '-' : '+'} ${coef(Math.abs(a), 'b')} ${plus(c)} = 0`)}에서 ${m(`b = ${b}`)}`],
              },
            };
          });
        return forms(r, list);
      }
    },
  },
  'exam-a4-recurrence-threshold': {
    unit: 'algebra',
    points: 4,
    make: (r) => {
      for (;;) {
        const T = r.int(5, 12);
        const [p, q] = [r.int(2, 5), r.int(3, 9)];
        const s = r.int(1, T + 3);
        const next = (a: number) => (a < T ? a + p : a - q);
        const seq = [s];
        while (seq.length < 40) seq.push(next(seq[seq.length - 1]!));
        // the first repeat gives the cycle
        const start = seq.findIndex((v, i) => seq.indexOf(v) !== i);
        const first = seq.indexOf(seq[start]!);
        const period = start - first;
        if (period < 2 || period > 8 || first > 3) continue;
        const cases = `a_{n+1} = \\begin{cases} a_{n} + ${p} & (a_{n} < ${T}) \\\\ a_{n} - ${q} & (a_{n} \\ge ${T}) \\end{cases}`;
        const lead = {
          en: `A sequence has ${m(`a_{1} = ${s}`)} and, for every natural number ${m('n')}, ${m(cases)}.`,
          ko: `수열 ${m('\\{a_{n}\\}')}은 ${m(`a_{1} = ${s}`)}이고, 모든 자연수 ${m('n')}에 대하여 ${m(cases)}를 만족시킨다.`,
        };
        const shown = seq.slice(0, start + 1);
        const list = {
          en: `${m(shown.map((v, i) => `a_{${i + 1}} = ${v}`).join(', '))}: from ${m(`a_{${first + 1}}`)} the terms repeat every ${m(String(period))}.`,
          ko: `${m(shown.map((v, i) => `a_{${i + 1}} = ${v}`).join(', '))}이므로 ${m(`a_{${first + 1}}`)}부터 ${m(String(period))}개의 항이 반복된다`,
        };
        return withPlot(forms(r, [
          () => {
            const N = r.int(20, 40);
            const value = seq[N - 1]!;
            const pos = ((N - 1 - first) % period) + first + 1;
            return {
              prompt: { en: `${lead.en} Find ${m(`a_{${N}}`)}.`, ko: `${lead.ko} ${m(`a_{${N}}`)}의 값은?` },
              value,
              solution: { en: [list.en, `${m(`a_{${N}} = a_{${pos}} = ${value}`)}.`], ko: [list.ko, m(`a_{${N}} = a_{${pos}} = ${value}`)] },
            };
          },
          () => {
            const N = r.int(8, 14);
            const value = seq.slice(0, N).reduce((x, y) => x + y, 0);
            return {
              prompt: { en: `${lead.en} Find ${m(`\\sum_{k=1}^{${N}} a_{k}`)}.`, ko: `${lead.ko} ${m(`\\sum_{k=1}^{${N}} a_{k}`)}의 값은?` },
              value,
              solution: {
                en: [list.en, `${m(`\\sum_{k=1}^{${N}} a_{k} = ${seq.slice(0, N).join(' + ')} = ${value}`)}.`.replace(/\+ -/g, '- ')],
                ko: [list.ko, m(`\\sum_{k=1}^{${N}} a_{k} = ${seq.slice(0, N).join(' + ')} = ${value}`).replace(/\+ -/g, '- ')],
              },
            };
          },
          () => {
            // how many of the first N terms are at least T
            const N = r.int(15, 30);
            const value = seq.slice(0, N).filter((v) => v >= T).length;
            return {
              prompt: {
                en: `${lead.en} How many of ${m(`a_{1}, a_{2}, \\ldots, a_{${N}}`)} are at least ${m(String(T))}?`,
                ko: `${lead.ko} ${m(`a_{1}, a_{2}, \\cdots, a_{${N}}`)} 중에서 ${m(String(T))} 이상인 항의 개수는?`,
              },
              value,
              solution: { en: [list.en, `Counting the terms that are ${m(`\\ge ${T}`)} among the first ${m(String(N))}: ${m(String(value))}.`], ko: [list.ko, `처음 ${m(String(N))}개의 항 중 ${m(String(T))} 이상인 항을 세면 ${m(String(value))}`] },
            };
          },
        ]), termsPlot(seq));
      }
    },
  },
  'exam-a4-trig-count': {
    unit: 'algebra',
    points: 4,
    make: (r) => {
      const k = r.int(2, 6);
      const fn = r.pick(['\\sin', '\\cos'] as const);
      const range = '0 \\le x < 2\\pi';
      const ask = (eq: string, value: number, why: { en: string; ko: string }) => ({
        prompt: { en: `How many real solutions does ${m(eq)} have for ${m(range)}?`, ko: `${m(range)}일 때, 방정식 ${m(eq)}의 서로 다른 실근의 개수는?` },
        value,
        solution: {
          en: [`For ${m(range)}, ${m(`${k}x`)} runs over ${m(`0 \\le ${k}x < ${2 * k}\\pi`)}, which is ${m(String(k))} full periods of ${m(`${fn} t`)}.`, why.en, `${m(String(value))}.`],
          ko: [`${m(range)}이면 ${m(`0 \\le ${k}x < ${2 * k}\\pi`)}이므로 ${m(`${fn} t`)}의 주기 ${m(String(k))}개만큼이다`, why.ko, `서로 다른 실근의 개수는 ${m(String(value))}`],
        },
      });
      return forms(r, [
        () => {
          const c = r.pick(['\\frac{1}{2}', '-\\frac{1}{2}', '\\frac{\\sqrt{3}}{2}', '\\frac{1}{3}'] as const);
          return ask(`${fn} ${k}x = ${c}`, 2 * k, { en: `In one period ${m(`${fn} t = ${c}`)} has 2 solutions.`, ko: `한 주기에서 ${m(`${fn} t = ${c}`)}의 해는 2개` });
        },
        () => {
          const c = r.pick(['\\frac{1}{2}', '\\frac{\\sqrt{2}}{2}', '\\frac{1}{4}'] as const);
          return ask(`|${fn} ${k}x| = ${c}`, 4 * k, { en: `In one period ${m(`${fn} t = ${c}`)} and ${m(`${fn} t = -${c}`)} have 2 solutions each.`, ko: `한 주기에서 ${m(`${fn} t = ${c}`)}, ${m(`${fn} t = -${c}`)}의 해가 각각 2개` });
        },
        () => {
          const c = r.pick([1, -1] as const);
          return ask(`${fn} ${k}x = ${c}`, k, { en: `In one period ${m(`${fn} t = ${c}`)} has 1 solution.`, ko: `한 주기에서 ${m(`${fn} t = ${c}`)}의 해는 1개` });
        },
        () => {
          // 2 sin² t − 3 sin t + 1 = 0: sin t = 1 (one) or 1/2 (two) per period
          return ask(`2${fn}^{2} ${k}x - 3${fn} ${k}x + 1 = 0`, 3 * k, {
            en: `${m(`(2${fn} ${k}x - 1)(${fn} ${k}x - 1) = 0`)}: in one period ${m(`${fn} t = \\frac{1}{2}`)} has 2 solutions and ${m(`${fn} t = 1`)} has 1.`,
            ko: `${m(`(2${fn} ${k}x - 1)(${fn} ${k}x - 1) = 0`)}이고, 한 주기에서 ${m(`${fn} t = \\frac{1}{2}`)}의 해는 2개, ${m(`${fn} t = 1`)}의 해는 1개`,
          });
        },
      ]);
    },
  },
  'exam-c4-velocity-conditions': {
    unit: 'calculus',
    points: 4,
    make: (r) => {
      // v(t) = 3t² + at + b with v(1) = 0 (and a sign change there) and a given displacement over [0, 3]
      const j = r.pick([-5, -4, -2, -1, 0, 1, 2, 3, 4] as const);
      const a = 2 * j;
      const b = -3 - a;
      const D = 18 + 3 * j;
      const v = (t: number) => 3 * t * t + a * t + b;
      const lead = {
        en: `A point P starts from the origin of a number line at ${m('t = 0')} with velocity ${m('v(t) = 3t^{2} + at + b')} (constants ${m('a, b')}). P turns around at ${m('t = 1')}, and its position at ${m('t = 3')} is ${m(String(D))}.`,
        ko: `원점을 출발하여 수직선 위를 움직이는 점 P의 시각 ${m('t \\ (t \\ge 0)')}에서의 속도가 ${m('v(t) = 3t^{2} + at + b')} (${m('a, b')}는 상수)이다. 점 P는 시각 ${m('t = 1')}에서 운동 방향을 바꾸고, 시각 ${m('t = 3')}에서의 위치가 ${m(String(D))}이다.`,
      };
      const solve = {
        en: [`Turning at ${m('t = 1')}: ${m('v(1) = 3 + a + b = 0')}.`, `${m(`\\int_{0}^{3} v(t)\\,dt = 27 + \\frac{9}{2}a + 3b = ${D}`)}. With ${m('b = -3 - a')}: ${m(`18 + \\frac{3}{2}a = ${D}`)}, so ${m(`a = ${a}`)}, ${m(`b = ${b}`)}.`],
        ko: [`${m('t = 1')}에서 운동 방향을 바꾸므로 ${m('v(1) = 3 + a + b = 0')}`, `${m(`\\int_{0}^{3} v(t)\\,dt = 27 + \\frac{9}{2}a + 3b = ${D}`)}에 ${m('b = -3 - a')}를 대입하면 ${m(`18 + \\frac{3}{2}a = ${D}`)}, ${m(`a = ${a}`)}, ${m(`b = ${b}`)}`],
      };
      const ask = (q: { en: string; ko: string }, value: number, last: string) => ({
        prompt: { en: `${lead.en} ${q.en}`, ko: `${lead.ko} ${q.ko}` },
        value,
        solution: { en: [...solve.en, `${m(last)}.`], ko: [...solve.ko, m(last)] },
      });
      return forms(r, [
        () => ask({ en: `Find ${m('v(2)')}.`, ko: `${m('v(2)')}의 값은?` }, v(2), `v(2) = 12 ${plus(2 * a)} ${plus(b)} = ${v(2)}`),
        () => ask({ en: 'Find the position of P at the moment it turns.', ko: '점 P가 운동 방향을 바꾸는 순간 점 P의 위치는?' }, 1 + a / 2 + b, `\\int_{0}^{1} v(t)\\,dt = 1 ${plus(a / 2)} ${plus(b)} = ${1 + a / 2 + b}`),
        () => ask({ en: `Find the acceleration of P at ${m('t = 2')}.`, ko: `시각 ${m('t = 2')}에서 점 P의 가속도는?` }, 12 + a, `v'(t) = 6t ${plus(a)}, \\ v'(2) = ${12 + a}`),
      ]);
    },
  },

  // ======================================== older 4-point templates, in three ways
  'exam-extremum': {
    unit: 'calculus',
    points: 4,
    make: (r) => {
      const a = r.int(1, 3);
      const f = `x^{3} - ${3 * a * a}x + k`;
      const fMark = diffMark(`x^3 - ${3 * a * a}x + k`);
      const fp = {
        en: `${m(`f'(x) = 3x^{2} - ${3 * a * a} = 3(x + ${a})(x - ${a})`)}: a local maximum at ${m(`x = ${-a}`)}, a local minimum at ${m(`x = ${a}`)}.${fMark}`,
        ko: `${m(`f'(x) = 3x^{2} - ${3 * a * a} = 3(x + ${a})(x - ${a})`)}이므로 ${m(`x = ${-a}`)}에서 극대, ${m(`x = ${a}`)}에서 극소${fMark}`,
      };
      const [hi, lo] = [2 * a ** 3, -2 * a ** 3];
      const note = { en: '', ko: ` (단, ${m('k')}는 상수이다.)` };
      return forms(r, [
        () => {
          const M = r.int(-5, 20);
          const k = M - hi;
          return {
            prompt: { en: `The function ${m(`f(x) = ${f}`)} has a local maximum of ${m(String(M))}. Find its local minimum.`, ko: `함수 ${m(`f(x) = ${f}`)}의 극댓값이 ${m(String(M))}일 때, 함수 ${m('f(x)')}의 극솟값은?${note.ko}` },
            value: lo + k,
            solution: {
              en: [fp.en, `${m(`f(${-a}) = ${hi} + k = ${M}`)}, so ${m(`k = ${k}`)}.`, `${m(`f(${a}) = ${lo} ${plus(k)} = ${lo + k}`)}.`],
              ko: [fp.ko, `${m(`f(${-a}) = ${hi} + k = ${M}`)}이므로 ${m(`k = ${k}`)}`, `극솟값은 ${m(`f(${a}) = ${lo} ${plus(k)} = ${lo + k}`)}`],
            },
          };
        },
        () => {
          const mn = r.int(-20, 5);
          const k = mn - lo;
          return {
            prompt: { en: `The function ${m(`f(x) = ${f}`)} has a local minimum of ${m(String(mn))}. Find its local maximum.`, ko: `함수 ${m(`f(x) = ${f}`)}의 극솟값이 ${m(String(mn))}일 때, 함수 ${m('f(x)')}의 극댓값은?${note.ko}` },
            value: hi + k,
            solution: {
              en: [fp.en, `${m(`f(${a}) = ${lo} + k = ${mn}`)}, so ${m(`k = ${k}`)}.`, `${m(`f(${-a}) = ${hi} ${plus(k)} = ${hi + k}`)}.`],
              ko: [fp.ko, `${m(`f(${a}) = ${lo} + k = ${mn}`)}이므로 ${m(`k = ${k}`)}`, `극댓값은 ${m(`f(${-a}) = ${hi} ${plus(k)} = ${hi + k}`)}`],
            },
          };
        },
        () => {
          // max × min = 0 with k > 0: the minimum is 0, so k = 2a³ and the maximum is 4a³
          const k = -lo;
          return {
            prompt: {
              en: `For a positive constant ${m('k')}, the local maximum and local minimum of ${m(`f(x) = ${f}`)} multiply to 0. Find the local maximum.`,
              ko: `양수 ${m('k')}에 대하여 함수 ${m(`f(x) = ${f}`)}의 극댓값과 극솟값의 곱이 0일 때, 함수 ${m('f(x)')}의 극댓값은?`,
            },
            value: hi + k,
            solution: {
              en: [fp.en, `${m(`f(${-a}) = ${hi} + k > 0`)}, so the local minimum is 0: ${m(`f(${a}) = ${lo} + k = 0`)}, ${m(`k = ${k}`)}.`, `${m(`f(${-a}) = ${hi} + ${k} = ${hi + k}`)}.`],
              ko: [fp.ko, `${m('k > 0')}이므로 ${m(`f(${-a}) = ${hi} + k > 0`)}, 따라서 극솟값이 0: ${m(`f(${a}) = ${lo} + k = 0`)}, ${m(`k = ${k}`)}`, `극댓값은 ${m(`f(${-a}) = ${hi} + ${k} = ${hi + k}`)}`],
            },
          };
        },
      ]);
    },
  },
  'exam-distance': {
    unit: 'calculus',
    points: 4,
    make: (r) => {
      // v = 3t² − 3pt: backwards on (0, p), forwards after; x(t) = t³ − 1.5pt², back at 0 when t = 1.5p
      const p = r.pick([2, 4] as const);
      const X = (t: number) => t ** 3 - 1.5 * p * t * t;
      const v = `v(t) = ${polyTex([3, -3 * p, 0], 't')}`;
      const lead = {
        en: `A point P starts from the origin of a number line with velocity ${m(v)} at time ${m('t \\ (t \\ge 0)')}.`,
        ko: `원점을 출발하여 수직선 위를 움직이는 점 P의 시각 ${m('t \\ (t \\ge 0)')}에서의 속도가 ${m(v)}이다.`,
      };
      const sign = {
        en: `${m('v(t) < 0')} on ${m(`(0, ${p})`)} and ${m('v(t) > 0')} after; ${m(`x(t) = ${polyTex([1, -1.5 * p, 0, 0], 't')}`)}.`,
        ko: `${m(`0 < t < ${p}`)}에서 ${m('v(t) < 0')}, ${m(`t > ${p}`)}에서 ${m('v(t) > 0')}이고 ${m(`x(t) = ${polyTex([1, -1.5 * p, 0, 0], 't')}`)}`,
      };
      return forms(r, [
        () => {
          const T = p + r.int(1, 3);
          const value = X(T) + p ** 3;
          return {
            prompt: { en: `${lead.en} Find the distance P travels from ${m('t = 0')} to ${m(`t = ${T}`)}.`, ko: `${lead.ko} 시각 ${m('t = 0')}에서 ${m(`t = ${T}`)}까지 점 P가 움직인 거리는?` },
            value,
            solution: {
              en: [sign.en, `${m(`\\int_{0}^{${T}} |v(t)|\\,dt = ${p ** 3 / 2} + ${value - p ** 3 / 2} = ${value}`)}.`],
              ko: [sign.ko, m(`\\int_{0}^{${T}} |v(t)|\\,dt = ${p ** 3 / 2} + ${value - p ** 3 / 2} = ${value}`)],
            },
          };
        },
        () => {
          const T = p + r.int(1, 3);
          const value = X(T);
          return {
            prompt: { en: `${lead.en} Find the position of P at ${m(`t = ${T}`)}.`, ko: `${lead.ko} 시각 ${m(`t = ${T}`)}에서 점 P의 위치는?` },
            value,
            solution: same(`${m(`x(${T}) = \\int_{0}^{${T}} v(t)\\,dt = ${value}`)}`),
          };
        },
        () => {
          const back = 1.5 * p;
          const value = p ** 3;
          return {
            prompt: {
              en: `${lead.en} Find the distance P travels from the start until it is back at the origin.`,
              ko: `${lead.ko} 점 P가 출발한 후 다시 원점으로 돌아올 때까지 움직인 거리는?`,
            },
            value,
            solution: {
              en: [sign.en, `${m(`x(t) = t^{2}(t - ${back}) = 0`)} again at ${m(`t = ${back}`)}.`, `${m(`\\int_{0}^{${back}} |v(t)|\\,dt = ${p ** 3 / 2} + ${p ** 3 / 2} = ${value}`)}.`],
              ko: [sign.ko, `${m(`x(t) = t^{2}(t - ${back}) = 0`)}에서 다시 원점에 오는 시각은 ${m(`t = ${back}`)}`, m(`\\int_{0}^{${back}} |v(t)|\\,dt = ${p ** 3 / 2} + ${p ** 3 / 2} = ${value}`)],
            },
          };
        },
      ]);
    },
  },
  'exam-poly-limits': {
    unit: 'calculus',
    points: 4,
    make: (r) => {
      const [a, b, k] = [r.int(-5, 5), r.int(-5, 5), r.int(1, 3)];
      const c1 = `\\lim_{x \\to \\infty} \\frac{f(x) - x^{3}}{x^{2}} = ${a}`;
      const cubic = `f(x) = x^{3}${a === 0 ? '' : ` ${a < 0 ? '-' : '+'} ${coef(Math.abs(a), 'x^{2}')}`} + px + q`;
      const first = {
        en: `The first limit makes ${m('f(x) - x^{3}')} a polynomial of degree at most 2 with ${m('x^{2}')}-coefficient ${a}: ${m(cubic)}.`,
        ko: `첫째 조건에서 ${m('f(x) - x^{3}')}은 ${m('x^{2}')}의 계수가 ${m(String(a))}인 이차 이하의 다항식이므로 ${m(cubic)}`,
      };
      return forms(r, [
        () => {
          const c2 = `\\lim_{x \\to 0} \\frac{f(x)}{x} = ${b}`;
          const value = k ** 3 + a * k * k + b * k;
          return {
            prompt: { en: `A polynomial ${m('f(x)')} satisfies ${m(c1)} and ${m(c2)}. Find ${m(`f(${k})`)}.`, ko: `다항함수 ${m('f(x)')}가 ${m(c1)}, ${m(c2)}를 만족시킬 때, ${m(`f(${k})`)}의 값은?` },
            value,
            solution: {
              en: [first.en, `The second needs ${m('f(0) = 0')}, so ${m('q = 0')}, and then ${m(`p = ${b}`)}.`, `${m(`f(${k}) = ${value}`)}.`],
              ko: [first.ko, `둘째 조건에서 ${m('f(0) = 0')}이므로 ${m('q = 0')}, ${m(`p = ${b}`)}`, m(`f(${k}) = ${value}`)],
            },
          };
        },
        () => {
          // f(1) = 0 and f'(1) = b
          const p = b - 3 - 2 * a;
          const q = -1 - a - p;
          const c2 = `\\lim_{x \\to 1} \\frac{f(x)}{x - 1} = ${b}`;
          const kk = k + 1;
          const value = kk ** 3 + a * kk * kk + p * kk + q;
          return {
            prompt: { en: `A polynomial ${m('f(x)')} satisfies ${m(c1)} and ${m(c2)}. Find ${m(`f(${kk})`)}.`, ko: `다항함수 ${m('f(x)')}가 ${m(c1)}, ${m(c2)}를 만족시킬 때, ${m(`f(${kk})`)}의 값은?` },
            value,
            solution: {
              en: [first.en, `The second needs ${m('f(1) = 0')}, and then the limit is ${m(`f'(1) = 3 ${plus(2 * a)} + p = ${b}`)}: ${m(`p = ${p}`)}, and ${m(`1 ${plus(a)} ${plus(p)} + q = 0`)} gives ${m(`q = ${q}`)}.`, `${m(`f(${kk}) = ${value}`)}.`],
              ko: [first.ko, `둘째 조건에서 ${m('f(1) = 0')}이고 극한값은 ${m(`f'(1) = 3 ${plus(2 * a)} + p = ${b}`)}이므로 ${m(`p = ${p}`)}, ${m(`1 ${plus(a)} ${plus(p)} + q = 0`)}에서 ${m(`q = ${q}`)}`, m(`f(${kk}) = ${value}`)],
            },
          };
        },
        () => {
          // a quadratic: lim f(x)/(x² + 1) = c at ∞, and f(1) = 0, f'(1) = b
          const c = r.nonzero(-3, 3);
          const p = b - 2 * c;
          const q = -c - p;
          const kk = k + 1;
          const val2 = c * kk * kk + p * kk + q;
          return {
            prompt: {
              en: `A polynomial ${m('f(x)')} satisfies ${m(`\\lim_{x \\to \\infty} \\frac{f(x)}{x^{2} + 1} = ${c}`)} and ${m(`\\lim_{x \\to 1} \\frac{f(x)}{x - 1} = ${b}`)}. Find ${m(`f(${kk})`)}.`,
              ko: `다항함수 ${m('f(x)')}가 ${m(`\\lim_{x \\to \\infty} \\frac{f(x)}{x^{2} + 1} = ${c}`)}, ${m(`\\lim_{x \\to 1} \\frac{f(x)}{x - 1} = ${b}`)}를 만족시킬 때, ${m(`f(${kk})`)}의 값은?`,
            },
            value: val2,
            solution: {
              en: [`The first limit makes ${m('f(x)')} a quadratic with leading coefficient ${c}: ${m(`f(x) = ${coef(c, 'x^{2}')} + px + q`)}.`, `The second needs ${m('f(1) = 0')}, and then ${m(`f'(1) = ${2 * c} + p = ${b}`)}: ${m(`p = ${p}`)}, ${m(`q = ${q}`)}.`, `${m(`f(${kk}) = ${val2}`)}.`],
              ko: [`첫째 조건에서 ${m('f(x)')}는 최고차항의 계수가 ${m(String(c))}인 이차함수이므로 ${m(`f(x) = ${coef(c, 'x^{2}')} + px + q`)}`, `둘째 조건에서 ${m('f(1) = 0')}이고 ${m(`f'(1) = ${2 * c} + p = ${b}`)}이므로 ${m(`p = ${p}`)}, ${m(`q = ${q}`)}`, m(`f(${kk}) = ${val2}`)],
            },
          };
        },
      ]);
    },
  },
  'exam-geo-sum': {
    unit: 'algebra',
    points: 4,
    make: (r) => {
      const ratio = r.pick([2, 3] as const);
      const c = r.int(1, ratio === 2 ? 8 : 3);
      const seq = m('\\{a_n\\}');
      return withPlot(forms(r, [
        () => {
          const value = c * ratio ** 4;
          return {
            prompt: {
              en: `A geometric sequence ${seq} with a positive common ratio has ${m(`a_1 = ${c}`)}; the sum ${m('S_n')} of its first ${m('n')} terms satisfies ${m(`\\frac{S_4}{S_2} = ${1 + ratio ** 2}`)}. Find ${m('a_5')}.`,
              ko: `공비가 양수인 등비수열 ${seq}의 첫째항부터 제${m('n')}항까지의 합을 ${m('S_n')}이라 하자. ${m(`a_1 = ${c}`)}, ${m(`\\frac{S_4}{S_2} = ${1 + ratio ** 2}`)}일 때, ${m('a_5')}의 값은?`,
            },
            value,
            solution: {
              en: [`${m('S_4 = S_2 + r^{2}S_2')}, so ${m(`\\frac{S_4}{S_2} = 1 + r^{2} = ${1 + ratio ** 2}`)} and ${m(`r = ${ratio}`)}.`, `${m(`a_5 = ${c} \\times ${ratio}^{4} = ${value}`)}.`],
              ko: [`${m('S_4 = S_2 + r^{2}S_2')}이므로 ${m(`\\frac{S_4}{S_2} = 1 + r^{2} = ${1 + ratio ** 2}`)}, ${m(`r = ${ratio}`)}`, m(`a_5 = ${c} \\times ${ratio}^{4} = ${value}`)],
            },
          };
        },
        () => {
          const value = c * (ratio + ratio ** 3);
          return {
            prompt: {
              en: `A geometric sequence ${seq} with a positive common ratio has ${m(`a_1 = ${c}`)}; the sum ${m('S_n')} of its first ${m('n')} terms satisfies ${m(`\\frac{S_6}{S_3} = ${1 + ratio ** 3}`)}. Find ${m('a_2 + a_4')}.`,
              ko: `공비가 양수인 등비수열 ${seq}의 첫째항부터 제${m('n')}항까지의 합을 ${m('S_n')}이라 하자. ${m(`a_1 = ${c}`)}, ${m(`\\frac{S_6}{S_3} = ${1 + ratio ** 3}`)}일 때, ${m('a_2 + a_4')}의 값은?`,
            },
            value,
            solution: {
              en: [`${m('S_6 = S_3 + r^{3}S_3')}, so ${m(`\\frac{S_6}{S_3} = 1 + r^{3} = ${1 + ratio ** 3}`)} and ${m(`r = ${ratio}`)}.`, `${m(`a_2 + a_4 = ${c * ratio} + ${c * ratio ** 3} = ${value}`)}.`],
              ko: [`${m('S_6 = S_3 + r^{3}S_3')}이므로 ${m(`\\frac{S_6}{S_3} = 1 + r^{3} = ${1 + ratio ** 3}`)}, ${m(`r = ${ratio}`)}`, m(`a_2 + a_4 = ${c * ratio} + ${c * ratio ** 3} = ${value}`)],
            },
          };
        },
        () => {
          // a₃ − a₂ = c(r² − r): r² − r − t = 0 has one positive root
          const t = ratio * (ratio - 1);
          const value = c * ratio ** 3;
          return {
            prompt: {
              en: `A geometric sequence ${seq} of positive terms has ${m(`a_1 = ${c}`)} and ${m(`a_3 - a_2 = ${c * t}`)}. Find ${m('a_4')}.`,
              ko: `모든 항이 양수인 등비수열 ${seq}에 대하여 ${m(`a_1 = ${c}`)}, ${m(`a_3 - a_2 = ${c * t}`)}일 때, ${m('a_4')}의 값은?`,
            },
            value,
            solution: {
              en: [`${m(`${c}r^{2} - ${c}r = ${c * t}`)}, so ${m(`r^{2} - r - ${t} = (r - ${ratio})(r + ${ratio - 1}) = 0`)} and, the terms being positive, ${m(`r = ${ratio}`)}.`, `${m(`a_4 = ${c} \\times ${ratio}^{3} = ${value}`)}.`],
              ko: [`${m(`${c}r^{2} - ${c}r = ${c * t}`)}에서 ${m(`r^{2} - r - ${t} = (r - ${ratio})(r + ${ratio - 1}) = 0`)}이고 모든 항이 양수이므로 ${m(`r = ${ratio}`)}`, m(`a_4 = ${c} \\times ${ratio}^{3} = ${value}`)],
            },
          };
        },
      ]), seqPlot(`${c}*${ratio}^(n-1)`, 6));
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
        const absSum = Array.from({ length: N }, (_, k) => Math.abs(a(k + 1))).reduce((x, y) => x + y, 0);
        if (absSum > 999) continue;
        const lead = {
          en: `An arithmetic sequence ${m('\\{a_{n}\\}')} with nonzero common difference has ${m(`|a_{${p}}| = |a_{${q}}|`)} and ${m(`a_{${s}} = ${a(s)}`)}.`,
          ko: `공차가 0이 아닌 등차수열 ${m('\\{a_{n}\\}')}에 대하여 ${m(`|a_{${p}}| = |a_{${q}}|`)}, ${m(`a_{${s}} = ${a(s)}`)}일 때,`,
        };
        const found = {
          en: [`${m(`a_{${p}} \\ne a_{${q}}`)}, so ${m(`a_{${p}} = -a_{${q}}`)}: the middle term ${m(`a_{${mid}} = 0`)}.`, `${m(`a_{${s}} = ${coef(s - mid, 'd')} = ${a(s)}`)} gives ${m(`d = ${d}`)}, so ${m(`a_{n} = ${d}(${minus('n', mid)})`)}.`],
          ko: [`공차가 0이 아니므로 ${m(`a_{${p}} = -a_{${q}}`)}, 즉 ${m(`a_{${mid}} = 0`)}`, `${m(`a_{${s}} = ${coef(s - mid, 'd')} = ${a(s)}`)}에서 ${m(`d = ${d}`)}, ${m(`a_{n} = ${d}(${minus('n', mid)})`)}`],
        };
        const ask = (tex: string, value: number, last: string) => ({
          prompt: { en: `${lead.en} Find ${m(tex)}.`, ko: `${lead.ko} ${m(tex)}의 값은?` },
          value,
          solution: { en: [...found.en, `${m(last)}.`], ko: [...found.ko, m(last)] },
        });
        const signed = d * ((N * (N + 1)) / 2 - N * mid) || 0;
        return withPlot(forms(r, [
          () => ask(`\\sum_{k=1}^{${N}} |a_{k}|`, absSum, `\\sum_{k=1}^{${N}} |a_{k}| = ${Math.abs(d)}\\left(\\sum_{j=1}^{${mid - 1}} j + \\sum_{j=1}^{${N - mid}} j\\right) = ${absSum}`),
          () => ask(`\\sum_{k=1}^{${N}} a_{k}`, signed, `\\sum_{k=1}^{${N}} a_{k} = ${d}\\sum_{k=1}^{${N}} (${minus('k', mid)}) = ${d} \\times ${br((N * (N + 1)) / 2 - N * mid)} = ${signed}`),
          () => ask(`a_{${N + 5}}`, a(N + 5), `a_{${N + 5}} = ${d} \\times ${N + 5 - mid} = ${a(N + 5)}`),
        ]), seqPlot(`${d}*(n-${mid})`, N + 5));
      }
    },
  },
};
