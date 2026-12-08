import file from '../../../problems/bank.json';
import { compileReal, parseExpression } from '@math/engine';
import { describe, expect, it } from 'vitest';
import { diffSteps, hintCount, lineLinks, makeProblem, parseBank, TEMPLATES } from '../src';

/** the 미적분Ⅰ templates whose working writes out f′(x) for a given f(x) */
const LINKED = [
  'exam-derivative',
  'exam-derivative-def',
  'exam-increasing',
  'exam-extremum-gap',
  'exam-calc-closed-max',
  'exam-tab-sign-chart',
  'exam-extremum',
  'basic-calc-derivative',
  'adv-calc-local-max',
];

const VARS = ['x', 'a', 'b', 'c', 'k', 'p', 'q'];
const AT = [0.37, 1.3, -2.1];
const ctx = { vars: VARS, value: () => undefined, func: () => undefined, angle: 'rad' as const };
const evalAt = (src: ReturnType<typeof parseExpression>, x: number) => compileReal(src, ctx)([x, 1.7, -0.6, 2.3, 0.9, -1.4, 3.1]);

/** the sides of a line's `f'(x) = … = …`, as calculator text */
function writtenDerivative(line: string): string[] {
  const tex = /\$\$f'\(x\) = ([^$]+)\$\$/.exec(line)?.[1];
  if (!tex) return [];
  return tex
    .replace(/\\ge 0/, '')
    .split(' = ')
    .map((side) => side.replace(/\^\{(\d+)\}/g, '^$1').replace(/([a-z])(?=[a-z])/g, '$1*'));
}

describe('lineLinks', () => {
  it('takes the mark off the end of a line and reads it', () => {
    expect(lineLinks('f′(x) = 3x² − 3이므로 {{d:x^3-3x}}')).toEqual({ text: 'f′(x) = 3x² − 3이므로', links: [{ kind: 'diff', expr: parseExpression('x^3-3x') }] });
  });

  it('reads an equation and graph lines, several marks on one line', () => {
    expect(lineLinks('Solve it. {{s:2x+1=5}} {{g:y=x^2;y=2x}}')).toEqual({
      text: 'Solve it.',
      links: [
        { kind: 'solve', left: parseExpression('2x+1'), right: parseExpression('5') },
        { kind: 'graph', lines: ['y=x^2', 'y=2x'] },
      ],
    });
  });

  it('leaves a line without marks as it is', () => {
    const line = '$$f(1) = 3$$이므로 $$b = 2$$';
    expect(lineLinks(line)).toEqual({ text: line, links: [] });
    const { bank } = parseBank(file);
    for (const p of bank.problems) for (const l of [...p.solution.ko, ...p.solution.en]) expect(lineLinks(l), p.id).toEqual({ text: l, links: [] });
  });

  it('marks a derivative line of every listed template, in both languages', () => {
    for (const name of LINKED) {
      const p = makeProblem(name, 3);
      for (const lang of ['ko', 'en'] as const) {
        const diffs = p.solution![lang].flatMap((l) => lineLinks(l).links).filter((l) => l.kind === 'diff');
        expect(diffs.length, `${name} ${lang}`).toBeGreaterThan(0);
      }
    }
  });

  it('marks the expression whose derivative the line writes out', () => {
    for (const name of LINKED) {
      for (let seed = 1; seed <= 40; seed++) {
        const p = makeProblem(name, seed);
        for (const lang of ['ko', 'en'] as const) {
          for (const line of p.solution![lang]) {
            const written = writtenDerivative(line);
            const diffs = lineLinks(line).links.filter((l) => l.kind === 'diff');
            // every f'(x) = … line has its mark, and a mark only goes where the derivative is written
            expect(diffs.length, `${name} ${seed} ${line}`).toBe(written.length ? 1 : 0);
            for (const d of diffs) {
              if (d.kind !== 'diff') continue;
              const result = diffSteps(d.expr, 'x').result;
              for (const side of written) for (const x of AT) expect(evalAt(result, x), `${name} ${seed} ${side}`).toBeCloseTo(evalAt(parseExpression(side), x), 9);
            }
          }
        }
      }
    }
  });

  it('never shows a mark: every template line reads, and hints still count lines', () => {
    for (const name of Object.keys(TEMPLATES)) {
      for (let seed = 1; seed <= 8; seed++) {
        const p = makeProblem(name, seed);
        if (!p.solution) continue;
        for (const lang of ['ko', 'en'] as const) {
          for (const line of p.solution[lang]) expect(lineLinks(line).text, name).not.toMatch(/\{\{[dsg]:/);
          expect(hintCount(p, lang)).toBe(p.solution[lang].length);
        }
      }
    }
  });
});

describe('graph marks', () => {
  it('a local-extremum gap line shows f and f′ together', () => {
    const p = makeProblem('exam-extremum-gap', 3);
    const graphs = p.solution!.ko.flatMap((l) => lineLinks(l).links).filter((l) => l.kind === 'graph');
    expect(graphs).toHaveLength(1);
    const lines = graphs[0]!.kind === 'graph' ? graphs[0]!.lines : [];
    expect(lines).toHaveLength(2);
    // the second line is the derivative of the first
    const [f, fp] = lines.map((l) => parseExpression(l.slice(2)));
    for (const x of AT) expect(evalAt(diffSteps(f!, 'x').result, x)).toBeCloseTo(evalAt(fp!, x), 9);
  });
});

describe('lineLinks with a malformed mark', () => {
  it('skips the link and keeps the stripped text', () => {
    const r = lineLinks('f 의 도함수 {{d:(((}} 와 {{s:x+1}} 끝 {{g:x^2}}');
    expect(r.text).toBe('f 의 도함수 와 끝');
    expect(r.links).toEqual([{ kind: 'graph', lines: ['x^2'] }]);
  });
});
