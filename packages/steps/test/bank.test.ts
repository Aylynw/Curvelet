import file from '../../../problems/bank.json';
import { afterEach, describe, expect, it } from 'vitest';
import { checkAnswer, LEVEL_TEMPLATES, loadBank, makeProblem, nextProblem, parseBank, retryTemplate, TEMPLATES } from '../src';


describe('problem sets', () => {
  afterEach(() => loadBank(null));

  it('the set in the repository is whole: every problem reads, with working in both languages', () => {
    const { bank, skipped } = parseBank(file);
    expect(skipped).toEqual([]);
    expect(bank.problems.length).toBeGreaterThanOrEqual(30);
    for (const p of bank.problems) {
      expect(p.solution.ko.length, p.id).toBe(p.solution.en.length);
      expect(p.prompt.ko, p.id).toMatch(/\$\$/);
      expect(Number.isInteger(p.answer), p.id).toBe(true);
    }
  });

  it('its problems join practice at their level and unit, and leave when another set loads', () => {
    const { bank } = parseBank(file);
    const before = LEVEL_TEMPLATES.exam.geometry!.length;
    loadBank(bank);
    // placed by points: 4-point problems at the exam level
    expect(LEVEL_TEMPLATES.exam.geometry!.length).toBe(before + bank.problems.filter((p) => p.unit === 'geometry' && p.points === 4).length);
    expect(bank.problems.find((p) => p.id === 'g03')!.level).toBe('advanced');
    const p = makeProblem('bank-g02', 1);
    expect(p.value).toBe(16);
    expect(checkAnswer(p, '16')).toEqual({ correct: true });
    expect(checkAnswer(p, '15').correct).toBe(false);
    // drawn like any other problem
    const seen = new Set<string>();
    for (let k = 0; k < 400; k++) seen.add(nextProblem('geometry', Math.random, 'exam').template);
    expect([...seen].some((n) => n.startsWith('bank-'))).toBe(true);
    loadBank(null);
    expect(LEVEL_TEMPLATES.exam.geometry!.length).toBe(before);
    expect(Object.keys(TEMPLATES).some((n) => n.startsWith('bank-'))).toBe(false);
  });

  it('keeps a 평가원 source code (YYYYMMNN) and skips a malformed one', () => {
    const one = { ...file.problems[0]!, source: '20261103' };
    const { bank, skipped } = parseBank({ format: 'curvelet-problems', problems: [one, { ...file.problems[1]!, source: '2026-11' }] });
    expect(bank.problems[0]!.source).toBe('20261103');
    expect(skipped).toEqual([file.problems[1]!.id]);
    loadBank(bank);
    expect(makeProblem(`bank-${one.id}`, 1).source).toBe('20261103');
  });

  it('skips problems that do not fit, and refuses files that are not sets', () => {
    const { bank, skipped } = parseBank({
      format: 'curvelet-problems',
      problems: [
        file.problems[0],
        { ...file.problems[1], unit: 'physics' },
        { ...file.problems[2], answer: 'twelve' },
        file.problems[0],
      ],
    });
    expect(bank.problems.length).toBe(1);
    expect(skipped).toEqual([file.problems[1]!.id, file.problems[2]!.id, file.problems[0]!.id]);
    expect(() => parseBank({ problems: [] })).toThrow();
    expect(() => parseBank(null)).toThrow();
  });
  it('names a like template for a retry, and takes only one of the same unit', () => {
    const algebra = file.problems.find((p) => p.unit === 'algebra')!;
    const withLike = (like: string, unit = algebra.unit) => ({ format: 'curvelet-problems', problems: [{ ...algebra, unit, like }] });
    const { bank, skipped } = parseBank(withLike('exam-log-graph'));
    expect(skipped).toEqual([]);
    loadBank(bank);
    expect(retryTemplate(`bank-${algebra.id}`)).toBe('exam-log-graph');
    expect(retryTemplate('exam-log-graph')).toBe('exam-log-graph');
    expect(retryTemplate('bank-no-such')).toBeNull();
    loadBank(parseBank({ format: 'curvelet-problems', problems: [{ ...algebra, like: undefined }] }).bank);
    expect(retryTemplate(`bank-${algebra.id}`)).toBeNull();
    expect(parseBank(withLike('no-such-template')).skipped).toEqual([algebra.id]);
    expect(parseBank(withLike('exam-limit')).skipped).toEqual([algebra.id]); // a calculus template
    expect(parseBank(withLike(`bank-${algebra.id}`)).skipped).toEqual([algebra.id]); // not another set problem
    expect(parseBank(withLike('')).skipped).toEqual([algebra.id]);
  });

  it('every like in the repository set is a template of the same unit and points', () => {
    const { bank } = parseBank(file);
    const liked = bank.problems.filter((p) => p.like);
    expect(liked.length).toBeGreaterThan(0);
    for (const p of liked) {
      expect(TEMPLATES[p.like!]?.topic, p.id).toBe(p.unit);
      for (let seed = 1; seed <= 25; seed++) expect(makeProblem(p.like!, seed).points, `${p.id} ${seed}`).toBe(p.points);
    }
  });
});
