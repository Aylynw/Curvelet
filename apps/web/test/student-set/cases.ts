/**
 * Expressions a Korean high-school student types, with what the graph or the
 * calculator must give. Expected values come from the mathematics, not from
 * what the code printed. Add new cases here; studentSet.test.ts runs them all.
 */
export interface StudentCase {
  /**
   * What the student types. The tested line is the last one; lines before it
   * (`let h(x) = …`) are definitions it uses, separated by "\n". A line with a backslash, a leading {}_ or
   * equations joined by a comma is editor LaTeX and goes through the conversion the app
   * applies before the engine reads it; any other line is read as typed.
   */
  src: string;
  /** where the case comes from: 'plan-students 5장 3번', '2024 수능 12번', … */
  from: string;
  /** the curve y = f(x) the last line draws; items left out are not checked */
  graph?: {
    xIntercepts?: number[];
    maxima?: [number, number][];
    minima?: [number, number][];
    /** vertical asymptotes */
    vertical?: number[];
    /** x where the curve has a hole (left out of the domain, no asymptote) */
    holes?: number[];
  };
  /** the calculator's exact answer, as written: '9', 'x = 8', '1267650600228229401496703205376' */
  value?: string;
}

const R2 = Math.SQRT2;

export const CASES: StudentCase[] = [
  // ---- graph
  {
    src: "let h(x) = x^3 - 3x\ny = h'(x)",
    from: 'plan-students 5장 고칠 것 1번 (f\'을 SymPy 없이)',
    graph: { xIntercepts: [-1, 1], minima: [[0, -3]], maxima: [] },
  },
  {
    src: "let h(x) = x^3 - 3x\nh'(2)",
    from: 'plan-students 5장 고칠 것 1번 (f\'(a))',
    value: '9',
  },
  {
    // y = 9x - 16
    src: 'let h(x) = x^3 - 3x\ny = tangent(h, 2)',
    from: 'plan-students 5장 고칠 것 5번 (함수의 접선)',
    graph: { xIntercepts: [16 / 9], maxima: [], minima: [] },
  },
  {
    src: 'y = x^2 - 2',
    from: 'plan-students 5장 고칠 것 6번 (정확한 절편)',
    graph: { xIntercepts: [-R2, R2], minima: [[0, -2]], maxima: [] },
  },
  {
    // the region between y = x^2 - 2 and y = x; the lower edge is the curve
    src: 'x^2 - 2 <= y <= x',
    from: 'plan-students 5장 작게 고칠 것 (이어진 부등식)',
    graph: { xIntercepts: [-R2, R2], minima: [[0, -2]], maxima: [] },
  },
  {
    src: 'y = (x^2 - 1)/(x - 1)',
    from: 'plan-students 5장 작게 고칠 것 (0/0 구멍)',
    graph: { xIntercepts: [-1], holes: [1], vertical: [] },
  },
  // ---- calculator
  {
    src: '(-2 ± sqrt(16))/2',
    from: 'plan-students 5장 작게 고칠 것 (±)',
    value: '[1, -3]',
  },
  {
    src: '\\log_2x=3',
    from: 'plan-students 6장 고칠 것 2번 (괄호 없는 로그)',
    value: 'x = 8',
  },
  {
    src: '\\log_3x=2',
    from: 'plan-students 6장 고칠 것 2번 (괄호 없는 로그)',
    value: 'x = 9',
  },
  {
    src: '\\log_2 8',
    from: 'plan-students 6장 고칠 것 2·3번 (밑이 있는 로그)',
    value: '3',
  },
  {
    src: '\\log_{10}100',
    from: 'plan-students 6장 고칠 것 2번 (밑이 있는 로그)',
    value: '2',
  },
  {
    src: '{}_5C_2',
    from: 'plan-students 6장 고칠 것 3번 (₅C₂)',
    value: '10',
  },
  {
    src: '{}_5P_2',
    from: 'plan-students 6장 고칠 것 3번 (₅P₂)',
    value: '20',
  },
  {
    src: 'x + y = 3, x - y = 1',
    from: 'plan-students 6장 고칠 것 3번 (쉼표로 묶은 연립방정식)',
    value: 'x = 2, y = 1',
  },
  {
    src: '\\begin{cases}x+y=3\\\\x-y=1\\end{cases}',
    from: 'plan-students 6장 고칠 것 3번 (cases 연립방정식)',
    value: 'x = 2, y = 1',
  },
  {
    // 2^100, every digit
    src: '2^100',
    from: 'plan-students 6장 고칠 것 5번 (큰 정수)',
    value: '1267650600228229401496703205376',
  },
  {
    src: '50!',
    from: 'plan-students 6장 고칠 것 5번 (큰 정수)',
    value: '30414093201713378043612608166064768844377641568960512000000000000',
  },
  {
    // what the "simplify" button makes of sin^2 x + cos^2 x
    src: 'simplify(sin(x)^2 + cos(x)^2)',
    from: 'plan-students 6장 고칠 것 6번 (식 정리하기)',
    value: '1',
  },
];
