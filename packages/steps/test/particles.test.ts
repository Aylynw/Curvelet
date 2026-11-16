import { describe, expect, it } from 'vitest';
import { ending, fixParticles } from '../src/particles';

describe('particles after math', () => {
  it('reads the end of the math', () => {
    const cases: [string, string][] = [
      ['3', 'closed'], ['-1', 'rieul'], ['2', 'open'], ['10', 'closed'], ['100', 'closed'], ['0', 'closed'], ['7', 'rieul'], ['24', 'open'],
      ['x', 'open'], ['n', 'closed'], ['m', 'closed'], ['l', 'rieul'], ['k', 'open'],
      ["f'(1) = -1", 'rieul'], ['f(x)', 'open'], ['a_{n}', 'closed'], ['a_{12}', 'open'], ['\\{a_{n}\\}', 'closed'],
      ['\\frac{3}{4}', 'closed'], ['-\\frac{1}{2}', 'rieul'], ['\\frac{\\pi}{2}', 'open'], ['\\frac{3}{5}\\pi', 'open'],
      ['x^{2}', 'closed'], ['(x - 1)^{2}', 'closed'], ['\\sqrt{3}', 'closed'], ['\\overline{\\mathrm{AB}}', 'open'],
      ['\\mathrm{P}(X = x)', 'open'], ['k\\pi', 'open'], ['\\log_{2} 8', 'rieul'], ['\\text{합계}', 'open'], ['\\left|x - 2\\right|', 'open'],
    ];
    for (const [tex, want] of cases) expect(ending(tex), tex).toBe(want);
  });

  it('chooses the particle by the reading, and leaves 이다, 이고 and words alone', () => {
    expect(fixParticles("$$f'(1) = -1$$를 만족시킬 때")).toBe("$$f'(1) = -1$$을 만족시킬 때");
    expect(fixParticles('$$x = 3$$를 대입하면')).toBe('$$x = 3$$을 대입하면');
    expect(fixParticles('$$2$$을 대입')).toBe('$$2$$를 대입');
    expect(fixParticles('$$a_{n}$$가 등차수열')).toBe('$$a_{n}$$이 등차수열');
    expect(fixParticles('$$k$$이 상수')).toBe('$$k$$가 상수');
    expect(fixParticles('$$S_{n}$$라 하자')).toBe('$$S_{n}$$이라 하자');
    expect(fixParticles('$$k$$이라 할 때')).toBe('$$k$$라 할 때');
    expect(fixParticles('$$x = 1$$으로 놓으면, $$t = 3$$로')).toBe('$$x = 1$$로 놓으면, $$t = 3$$으로');
    expect(fixParticles('$$A$$과 $$B$$와 $$3$$와')).toBe('$$A$$와 $$B$$와 $$3$$과');
    expect(fixParticles('$$a = 3$$이다, $$k = 2$$이고, $$n$$제곱근')).toBe('$$a = 3$$이다, $$k = 2$$이고, $$n$$제곱근');
    expect(fixParticles('값은 $$5$$')).toBe('값은 $$5$$');
  });
});
