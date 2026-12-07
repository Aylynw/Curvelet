# 기능 경쟁력 수정 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** [plan-functional-edge.md](../../plan-functional-edge.md)의 문제 1~9를 그 문서 4장 순서대로 고쳐, "틀림 → 이유 → 다시 풀기" 흐름이 단원 문제에서도 이어지게 한다.

**Architecture:** 엔진(`packages/engine`)은 오류에 코드만 붙이고 문구는 웹(`apps/web/src/i18n.ts`)이 만든다. 채점·오답 진단·힌트·풀이 연결은 `packages/steps`의 순수 함수로 두고, `apps/web/src/learn/Practice.tsx`는 그 결과를 보여 주기만 한다. 기록은 기존 `progress.ts` 형식에 선택 필드를 더해 옛 기록 파일도 그대로 읽는다.

**Tech Stack:** TypeScript, React, Vitest(`npm test`), Pyodide/SymPy(`packages/cas`), Playwright MCP(화면 확인).

**Spec:** `docs/plan-functional-edge.md`

## Global Constraints

- 웹 배포(plan-students 1단계)가 이 계획 전체보다 먼저다. 이 계획은 배포 작업을 포함하지 않는다.
- 계정·서버를 만들지 않는다. 오답 진단은 기기 안에서 값 비교로만 한다.
- 3D 그래프, 수업 활동 자료, 사진 풀이 정확도는 하지 않는다(spec 5장).
- 기능 하나마다 테스트 → 커밋. 각 Task 끝의 커밋이 그 단위다.
- 화면이 바뀌는 Task는 Playwright로 1440x900, 768x1024, 390x844에서 확인하고, 긴 한국어 문구 넘침과 키보드 포커스를 본다.
- 영어 화면의 기존 문구는 바꾸지 않는다. 엔진 `MathError.message`(영어)도 그대로 둔다. `checkAnswer`의 `/not defined|unknown/` 정규식과 `suggest.ts`가 이 영어 문구에 기대고 있다.
- 사용자가 정해야 할 것(spec 6장): 오답 진단 말투, Wi-Fi 미리 받기 기본값, 학생 식 100개의 출처. 정해지기 전에는 이 계획의 기본값(각 Task에 적음)으로 두고 바꾸기 쉽게 문구를 한 곳에 모은다.

## Review Focus

1. 새 필드가 없는 옛 기록(`curvelet.practice.progress.v1`, 기록 파일 version 1)을 읽으면 그대로 열려야 한다 → Task 4에 테스트.
2. SymPy가 돌려준 오류 문자열(코드 없음)도 한국어 화면에서 한국어 접두어가 붙어야 한다 → Task 1에 테스트.
3. 맞는 답을 다른 꼴로 썼을 때(예: 3(2x+1)²·2 대신 6(2x+1)²) 오답 진단이 뜨면 안 된다. 정답 비교가 항상 먼저다 → Task 3에 테스트.
4. JS 단계가 없는 적분(`integralSteps`가 `NoSteps`를 던짐)에서 "다음 한 줄 보기"가 빈 줄을 열면 안 된다 → Task 4에 테스트.
5. 문제집 문제를 비슷한 템플릿으로 다시 풀어 맞혔을 때, 원래 틀린 `bank-…` 항목이 missed 목록에서 지워져야 한다 → Task 6에 테스트.

---

### Task 1: 엔진 오류 문구 한국어 (문제 5)

**Files:**
- Modify: `packages/engine/src/ast.ts:44-53` (`MathError`)
- Modify: `packages/engine/src/workspace.ts:47` (`Result`의 error 갈래), `:1424-1438` (`undefinedError`, `errorResult`)
- Modify: 오류를 던지는 곳: `evaluate.ts:195,211,283`, `compile.ts:127,299`, `workspace.ts:181,937`, `lexer.ts:72`, `parser.ts:54,66`, `builtins.ts:50,55,141,163`
- Create: `apps/web/src/errorText.ts`
- Modify: `apps/web/src/i18n.ts` (`en`, `ko`에 `errors` 묶음)
- Modify: `apps/web/src/components/ResultView.tsx:277`, `apps/web/src/calc/CalculatorTool.tsx:358`, `apps/web/src/formulas/FormulasPanel.tsx:249,256`
- Test: `packages/engine/test/errorCodes.test.ts`, `apps/web/test/errorText.test.ts`

**Interfaces:**
- Produces:
  ```ts
  // packages/engine/src/ast.ts
  export type ErrorCode = 'undefined-name' | 'unexpected-char' | 'missing' | 'expected-found' | 'unmatched' | 'domain' | 'needs-symbolic';
  export class MathError extends Error {
    constructor(message: string, pos?: number, code?: ErrorCode, args?: Record<string, string>);
  }
  // workspace.ts Result의 error 갈래에 code?: ErrorCode; args?: Record<string, string> 추가
  // apps/web/src/errorText.ts
  export function errorText(r: { message: string; code?: ErrorCode; args?: Record<string, string> }, t: Strings): string;
  ```
- 코드와 args: `undefined-name {name}`(여러 개면 `names`를 ", "로 이음), `unexpected-char {char}`, `missing {token}`, `expected-found {expected, found}`, `unmatched {token}`, `domain {fn}`, `needs-symbolic {op}`.

- [ ] **Step 1: 2026-12-07 점검의 세 문구를 내는 입력 확인.** `new Workspace(DEFAULT_SETTINGS).set('0', src)`로 "x is not defined", `Unexpected character "_"`, `Expected "]" but found "="`가 나오는 입력을 하나씩 찾아 테스트에 쓴다(후보: 계산기에서 `x + 1`, `a_`, `[1, 2 = 3]`).
- [ ] **Step 2: 실패하는 엔진 테스트 작성**

  ```ts
  it('undefined name carries its code', () => {
    const r = resultOf('x + 1'); // Step 1에서 찾은 입력
    expect(r).toMatchObject({ status: 'error', code: 'undefined-name', args: { name: 'x' } });
  });
  it('unexpected character carries the character', () => expect(resultOf(UNEXPECTED)).toMatchObject({ code: 'unexpected-char', args: { char: '_' } }));
  it('expected-found carries both tokens', () => expect(resultOf(EXPECTED)).toMatchObject({ code: 'expected-found', args: { expected: ']', found: '=' } }));
  it('English message is unchanged', () => expect(resultOf('x + 1')).toMatchObject({ message: 'x is not defined' }));
  ```
- [ ] **Step 3: 실패 확인.** Run: `npm test --workspace @math/engine -- errorCodes` / Expected: FAIL (`code` undefined)
- [ ] **Step 4: `MathError`에 `code`, `args`를 더하고, Files에 적은 throw 지점에 코드를 붙인다.** `errorResult`가 둘을 `Result`로 옮긴다. 다른 throw 지점은 건드리지 않는다.
- [ ] **Step 5: 통과 확인.** 같은 명령 / Expected: PASS. 이어서 `npm test` 전체 PASS.
- [ ] **Step 6: 실패하는 웹 테스트 작성**

  ```ts
  const ko = STRINGS.ko, en = STRINGS.en;
  expect(errorText({ message: 'x is not defined', code: 'undefined-name', args: { name: 'x' } }, ko)).toBe('x가 정의되지 않았습니다. 슬라이더로 만들거나 let x = …로 정해 주세요');
  expect(errorText({ message: 'Unexpected character "_"', code: 'unexpected-char', args: { char: '_' } }, ko)).toBe('"_"는 식에 쓸 수 없는 문자입니다');
  expect(errorText({ message: 'Expected "]" but found "="', code: 'expected-found', args: { expected: ']', found: '=' } }, ko)).toBe('"=" 앞에 "]"가 있어야 합니다');
  // 코드가 없는 오류(SymPy 등): 한국어 접두어 + 영어 원문
  expect(errorText({ message: 'Could not integrate' }, ko)).toBe('식을 읽지 못했습니다: Could not integrate');
  // 영어 화면은 원문 그대로
  expect(errorText({ message: 'x is not defined', code: 'undefined-name', args: { name: 'x' } }, en)).toBe('x is not defined');
  ```
  나머지 코드(`missing`, `unmatched`, `domain`, `needs-symbolic`)의 한국어 문구도 같은 꼴로 한 줄씩 테스트한다. 조사(이/가, 은/는)는 이미 쓰는 `withParticle`(`@math/steps/src/particles`)로 붙인다.
- [ ] **Step 7: 실패 확인.** Run: `npm test --workspace @math/web -- errorText` / Expected: FAIL
- [ ] **Step 8: `errorText`와 `i18n.ts`의 `errors` 묶음 구현.** `en.errors`는 비워 두고 영어 화면에서는 `message`를 그대로 돌려준다. ResultView, CalculatorTool, FormulasPanel에서 `result.message` 대신 `errorText(result, t)`를 쓴다.
- [ ] **Step 9: 통과 확인.** `npm test` 전체 PASS, `npm run typecheck` PASS.
- [ ] **Step 10: 화면 확인.** Playwright로 한국어 설정에서 Step 1의 세 입력을 계산기와 워크시트에 넣고, 세 너비에서 한국어 문구가 보이고 넘치지 않는지 스크린샷으로 본다.
- [ ] **Step 11: 커밋**

  ```bash
  git add packages/engine apps/web/src/errorText.ts apps/web/src/i18n.ts apps/web/src/components/ResultView.tsx apps/web/src/calc/CalculatorTool.tsx apps/web/src/formulas/FormulasPanel.tsx apps/web/test/errorText.test.ts
  git commit -m "Engine errors read in Korean on the Korean screen"
  ```

### Task 2: 학생 식 묶음 테스트 (문제 8)

**Files:**
- Create: `apps/web/test/student-set/cases.ts`, `apps/web/test/studentSet.test.ts`

**Interfaces:**
- Consumes: `Workspace`(`@math/engine`), `explainGraph`(`@math/steps`), 그래프 곡선은 `problemGraph.ts`처럼 `w.graphables()`에서 꺼낸다.
- Produces:
  ```ts
  export interface StudentCase {
    src: string;              // 학생이 쓰는 그대로의 한 줄
    from: string;             // 출처: 'plan-students 5장 3번', '2024 수능 12번' 등
    graph?: { xIntercepts?: number[]; maxima?: [number, number][]; minima?: [number, number][]; vertical?: number[]; holes?: number[] };
    value?: string;           // 계산기 정확한 값, 출력 문자열 그대로
  }
  export const CASES: StudentCase[];
  ```

- [ ] **Step 1: 고친 18건을 사례로 옮긴다.** `docs/plan-students.md` 5·6장과 커밋 `a93d372..2249d9d`에서 고친 식을 읽고, 각 식이 지금 내는 값(절편, 극값, 점근선, 구멍, 정확한 값)을 기대값으로 적는다. 그래프 그림은 비교하지 않는다.
- [ ] **Step 2: 실행기 작성.** 사례마다 `it(c.src, …)` 하나. 수치 비교 허용 오차 1e-6. 기대값에 없는 항목은 검사하지 않는다.
- [ ] **Step 3: 실행.** Run: `npm test --workspace @math/web -- studentSet` / Expected: 18 PASS. 실패하면 그 건이 다시 깨진 것이므로 기대값을 고치지 말고 멈추고 보고한다.
- [ ] **Step 4: 커밋** `git commit -m "Student expression set: the 18 graph and calculator fixes"`
- [ ] **Step 5 (사용자 결정 뒤): 100개로 채우기.** 출처(교과서, 평가원 기출, 직접 작성)가 정해지면 82개를 더 넣고, 통과하지 않는 식은 버그로 따로 적는다. 완료 기준: `npm test`에 100개가 들어가고 모두 통과.

### Task 3: 오답 진단 (문제 2)

**Files:**
- Create: `packages/steps/src/mistakes.ts`
- Modify: `packages/steps/src/practice.ts:52-54` (`Verdict`), `:379-411` (`checkAnswer`), `:425-436` (`checkSolutions`)
- Modify: `packages/steps/src/index.ts` (내보내기)
- Modify: `apps/web/src/learn/strings.ts` (`mistake` 묶음, en·ko), `apps/web/src/learn/Practice.tsx:298-302`
- Test: `packages/steps/test/mistakes.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type Mistake =
    | 'chain-inner' | 'product-rule' | 'quotient-sign' | 'trig-sign'   // 미분
    | 'missing-root' | 'root-sign'                                       // 방정식
    | 'integral-sign' | 'power-rule' | 'substitution-factor';           // 적분
  export type Verdict =
    | { correct: true }
    | { correct: false; reason: 'empty' | 'unreadable' | 'names' | 'count' | 'wrong'; mistake?: Mistake };
  /** 학생 답이 흔한 오답 식과 값이 같으면 그 이름, 아니면 null. 정답 비교가 끝난 뒤에만 부른다. */
  export function diagnose(p: Problem, given: (v: number[]) => number): Mistake | null;      // 미분·적분
  export function diagnoseRoots(p: Problem, values: number[]): Mistake | null;              // 방정식
  ```
- 오답 식 만드는 법(결정 사항):
  - `chain-inner`: `diffSteps` 결과 트리에서 rule이 chain인 단계의 안쪽 미분 곱을 1로 바꾼 식.
  - `product-rule`: 곱 f·g에 대해 f′·g′.
  - `quotient-sign`: (f′g + fg′)/g².
  - `trig-sign`: sin/cos 미분의 부호를 뒤집은 식.
  - `missing-root`: 입력한 근이 정답의 진부분집합(지금 `reason: 'count'`인 경우).
  - `root-sign`: 입력한 근 집합이 정답 근 각각의 부호를 뒤집은 것과 같음.
  - `integral-sign`: 정답 원시함수의 sin/cos 항 부호를 뒤집은 것(값 비교는 기존 F(b)−F(a) 방식).
  - `power-rule`: xⁿ을 xⁿ⁺¹/n 또는 n·xⁿ⁻¹로 적분한 것.
  - `substitution-factor`: 치환 적분에서 안쪽 계수로 나누지 않은 것.
- 대상 템플릿: `LEVEL_TEMPLATES.basic`과 `.advanced`의 derivative·equation·integral 16개. 각 템플릿에 진단이 하나 이상 걸려야 한다. spec 표의 "부등식" 줄은 부등식 연습 유형이 없어 이번 범위에서 뺀다.

- [ ] **Step 1: 실패하는 테스트 작성**

  ```ts
  const chain = makeProblem('derivative-chain', SEED_WITH_POWER); // (ax+b)^n 꼴이 나오는 시드
  expect(checkAnswer(chain, WITHOUT_INNER)).toEqual({ correct: false, reason: 'wrong', mistake: 'chain-inner' });
  expect(checkAnswer(chain, chain.answer)).toEqual({ correct: true });
  expect(checkAnswer(chain, EQUIVALENT_FORM)).toEqual({ correct: true });   // Review Focus 3
  const quad = makeProblem('equation-quadratic', SEED_TWO_ROOTS);
  expect(checkAnswer(quad, `x = ${quad.solutions![0]}`)).toMatchObject({ reason: 'count', mistake: 'missing-root' });
  // 모든 대상 템플릿: 진단이 하나 이상 걸리는 오답이 있음
  for (const name of DRILLS) expect(someMistakeFires(name, 3)).toBe(true);   // seed 3
  // 전혀 다른 답에는 진단 없음
  expect(checkAnswer(chain, '0')).toEqual({ correct: false, reason: 'wrong' });
  ```
- [ ] **Step 2: 실패 확인.** Run: `npm test --workspace @math/steps -- mistakes` / Expected: FAIL
- [ ] **Step 3: `mistakes.ts` 구현, `checkAnswer`·`checkSolutions`에서 오답일 때만 `diagnose`를 부른다.**
- [ ] **Step 4: 통과 확인.** `npm test` 전체 PASS (`practice.test.ts`의 기존 `toEqual({correct:false, reason:'wrong'})`는 진단이 붙는 경우만 기대값을 고친다).
- [ ] **Step 5: 문구와 화면.** `strings.ts`에 `mistake: Record<Mistake, string>`. ko 문구는 spec 3장 표를 그대로 쓴다(예: `chain-inner` → "안쪽 함수의 미분을 곱했는지 확인하세요", `product-rule` → "곱의 미분은 f′g + fg′입니다", `missing-root` → "근이 하나 더 있습니다", `integral-sign` → "∫sin x dx = −cos x + C입니다"). 말투(설명형/질문형)는 사용자 결정 전까지 이 표 그대로 둔다. Practice.tsx 판정 줄 아래에 `verdict.mistake`가 있으면 한 줄 더 보인다.
- [ ] **Step 6: 화면 확인.** Playwright로 합성함수 미분 문제에 속미분을 뺀 답을 넣어 진단 문구가 보이는지 세 너비에서 확인.
- [ ] **Step 7: 커밋** `git commit -m "Practice names the common mistake behind a wrong answer"`
- 단원 문제의 "풀이 중간값과 같은 답" 진단은 이 Task에 넣지 않는다. Task 7(풀이 줄 연결)이 중간값을 식으로 붙인 뒤 BACKLOG 한 줄로 이어 간다.

### Task 4: 다음 한 줄 보기와 힌트 기록 (문제 3)

**Files:**
- Create: `packages/steps/src/hints.ts`
- Modify: `apps/web/src/learn/progress.ts` (`UnitRecord`, `Event`, `record`, `isRecord`, `clean`)
- Modify: `apps/web/src/learn/StepsView.tsx` (`maxSteps` prop)
- Modify: `apps/web/src/learn/Practice.tsx` (상태 `hints`, 버튼, `check`의 기록)
- Modify: `apps/web/src/learn/strings.ts` (`nextHint`, `hintsUsed`)
- Test: `packages/steps/test/hints.test.ts`, `apps/web/test/progress.test.ts`

**Interfaces:**
- Produces:
  ```ts
  // packages/steps/src/hints.ts — 문제가 힌트로 열 수 있는 줄 수. 0이면 버튼을 숨긴다.
  export function hintCount(p: Problem, lang: 'en' | 'ko'): number;
  // progress.ts
  export interface UnitRecord { tried: number; right: number; hinted?: number; diagnosedFixed?: number; missed: string[] }
  export type Event = 'tried' | 'right' | 'hinted' | 'diagnosed-fixed' | 'missed' | 'fixed';
  // 'diagnosed-fixed': 이 문제에서 오답 진단(Task 3의 verdict.mistake)이 한 번 뜬 뒤 맞힘. 문제당 한 번.
  // StepsView: maxSteps?: number — 펼친 단계 목록의 앞 maxSteps줄만 그린다
  ```
- 줄 수: 미분은 `flattenDiff(diffSteps(...))` 길이, 방정식은 `solveSteps(...).steps` 길이, 적분은 `integralSteps` 단계 수(`NoSteps`를 던지면 0), 단원 문제는 `solution[lang].length`.
- 기록 규칙: 힌트를 한 줄 이상 보고 답을 보지 않고 맞히면 `right` 대신 `hinted`. 정답률 표시는 지금처럼 `right/tried`이고, `hinted`는 따로 보인다.

- [ ] **Step 1: 실패하는 테스트 작성**

  ```ts
  expect(hintCount(makeProblem('derivative-chain', 3), 'ko')).toBeGreaterThan(1);
  expect(hintCount(integralWithoutJsSteps, 'ko')).toBe(0);                       // Review Focus 4
  // progress
  const p = record({}, 'basic', 'derivative', 'derivative-chain', 'hinted');
  expect(p['basic:derivative']).toEqual({ tried: 0, right: 0, hinted: 1, missed: [] });
  expect(record(p, 'basic', 'derivative', 'derivative-chain', 'diagnosed-fixed')['basic:derivative']!.diagnosedFixed).toBe(1);
  expect(readProgressFile(OLD_V1_FILE_WITHOUT_HINTED)).not.toBeNull();           // Review Focus 1
  ```
- [ ] **Step 2: 실패 확인.** Run: `npm test -- hints progress` / Expected: FAIL
- [ ] **Step 3: `hintCount`, progress 변경 구현.** `isRecord`는 `hinted`가 없거나 0 이상 정수면 받는다. 파일 version은 1 그대로.
- [ ] **Step 4: 통과 확인.** `npm test` PASS.
- [ ] **Step 5: Practice 화면.** "다음 한 줄 보기" 버튼은 답 보기 옆에 두고, 누를 때마다 `hints + 1`. 풀이 영역을 `maxSteps={hints}`(단원 문제는 `solution.slice(0, hints)`)로 연다. `hints === hintCount`면 버튼을 끈다. `check`에서 `v.correct && !revealed && hints > 0`이면 `tell('hinted')`. 이 문제에서 앞서 `verdict.mistake`가 있었고 이번에 맞히면 `tell('diagnosed-fixed')`(`told`에 `diagnosed` 플래그를 두어 한 번만). 새 문제·다시 풀기에서 `hints`를 0으로.
- [ ] **Step 6: 화면 확인(완료 기준).** Playwright: 미분 문제에서 한 줄 본 뒤 맞히고, localStorage의 `curvelet.practice.progress.v1`에서 `hinted: 1`을 확인. 세 너비 스크린샷.
- [ ] **Step 7: 커밋** `git commit -m "Practice opens the working one line at a time and records hint use"`

### Task 5: k 유형·수열·확률 문제의 그래프 (문제 1, 문제 9 첫 줄)

이 Task는 셋으로 나눠 각각 커밋한다. 셋 모두 `Problem`에 그래프 정보를 싣고 `problemGraph`가 그것을 먼저 본다.

**Files:**
- Modify: `packages/steps/src/exam.ts:16-24` (`ExamMade`), `packages/steps/src/practice.ts:31-50` (`Problem`)
- Modify: k·수열·확률 템플릿 파일들(`exam.ts`, `exam2.ts`, `exam4.ts`, `alg-calc.ts`, `calc2.ts`, `conditions.ts`, `situations.ts`)
- Modify: `apps/web/src/learn/problemGraph.ts`, `apps/web/src/learn/PracticePlot.tsx`
- Test: `packages/steps/test/coverage.test.ts`, `apps/web/test/problemGraph.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export interface ProblemPlot {
    lines: string[];                                  // 계산기 줄. k 유형은 'k = 값' 줄을 포함
    slider?: { name: string; value: number; min: number; max: number; step: number };
    watch?: 'intersections' | 'extrema';              // 슬라이더를 움직일 때 바뀌는 순간을 표시할 것
    sequence?: string;                                // 'a(n) = …'
    distribution?: { kind: 'binom'; n: number; p: number; shade?: [number, number] }
                 | { kind: 'normal'; mean: number; sd: number; shade?: [number, number] };
  }
  // ExamMade, Problem에 plot?: ProblemPlot 추가
  ```

- [ ] **Step 0 (문제 9): 슬라이더 교점 표시 확인.** Playwright로 `y = x^3 - 3x`, `y = k`, k 슬라이더를 움직여 교점 개수가 1→2→3→2→1로 바뀌는지 본다. 결과를 spec 3장 문제 9 표에 적는다. 표시가 틀리면 이 Task 전에 systematic-debugging으로 고친다.
- [ ] **Step 1: 현재 수 고정.** `coverage.test.ts`에 seed 3 기준 "그래프가 붙는 유형 수 = 21" 테스트(이미 있으면 그대로)를 두고, k·수열·확률 유형 이름 목록을 뽑아 `docs/plan-functional-edge.md` 문제 1에 적는다.
- [ ] **Step 2 (5a, k 유형): 테스트.** k 유형마다 `plot.slider.name === 'k'`, `plot.slider.value === 정답 k`, `watch`가 있고, `problemGraph`가 null이 아님. 슬라이더가 정답 k일 때 `watch`가 가리키는 개수가 문제 조건과 같음.
- [ ] **Step 3: 구현 → `npm test` PASS → 화면에 슬라이더와 "개수가 바뀌는 순간" 표시(PracticePlot에 슬라이더 입력과 교점·극값 개수 배지). 세 너비 확인 → 커밋** `"k problems open a graph with k on a slider"`
- [ ] **Step 4 (5b, 수열): 테스트.** 수열 유형마다 `plot.sequence`가 `a(n) = …` 꼴이고, 그 줄을 Workspace에 넣으면 점 그래프(plan-students 5장 3번)로 그려짐. 구현 → PASS → 커밋 `"Sequence problems show their terms as points"`
- [ ] **Step 5 (5c, 확률): 테스트.** 분포 유형마다 `plot.distribution`이 있고, `binompdf`/`normalcdf`로 계산한 칠한 넓이가 문제 답의 확률과 같음. PracticePlot에 막대와 넓이 칠하기를 더함. 구현 → PASS → 세 너비 확인 → 커밋 `"Probability problems show the distribution"`
- [ ] **Step 6: 완료 기준.** seed 3 기준 그래프가 붙는 유형 수를 다시 세서 테스트 값을 올리고 spec에 적는다(목표치는 5a 뒤 사용자가 정함).

### Task 6: 문제집 문제 다시 풀기 (문제 6)

**Files:**
- Modify: `packages/steps/src/bank.ts:9-21` (`BankProblem.like`), `:46-82` (`parseBank` 검사), `:84-110` (`loadBank`)
- Modify: `problems/bank.json` (30문제에 `like`)
- Modify: `apps/web/src/learn/Practice.tsx:121-137` (`retryMissed`, `told.retryOf`), `apps/web/src/learn/strings.ts` (`sameProblem`)
- Test: `packages/steps/test/bank.test.ts`, `apps/web/test/progress.test.ts`

**Interfaces:**
- Produces:
  ```ts
  // BankProblem에 like?: string  — 같은 유형의 템플릿 이름. TEMPLATES에 있고 unit이 같아야 parseBank가 받음
  export function retryTemplate(name: string): string | null;  // 'bank-a01' → like 템플릿, 없으면 null; bank-가 아니면 name
  ```

- [ ] **Step 1: 실패하는 테스트 작성**

  ```ts
  loadBank(bankWith({ id: 'a01', unit: 'algebra', like: 'exam-…' }));
  expect(retryTemplate('bank-a01')).toBe('exam-…');
  expect(retryTemplate('bank-a02')).toBeNull();                       // like 없음
  expect(parseBank(withLike('no-such-template')).skipped).toContain('a01');
  // 다른 유형으로 다시 풀어 맞히면 원래 bank 항목이 missed에서 빠짐 (Review Focus 5)
  let p = record({}, 'basic', 'algebra', 'bank-a01', 'missed');
  p = record(p, 'basic', 'algebra', 'bank-a01', 'fixed');
  expect(p['basic:algebra']!.missed).toEqual([]);
  ```
- [ ] **Step 2: 실패 확인 → Step 3: 구현.** `retryMissed`는 `retryTemplate(missedKind)`로 새 문제를 만들고, `told.current.retryOf = missedKind`를 남겨 `fixed`를 그 이름으로 기록한다. null이면 같은 문제를 내되 다시 풀기 줄에 "같은 문제"를 붙인다.
- [ ] **Step 4: `bank.json` 30문제에 `like`를 채운다.** 단위와 배점이 같고 풀이 핵심 단계가 같은 템플릿만 붙인다. 붙이지 못한 문제 id를 커밋 메시지와 spec 문제 6에 적는다.
- [ ] **Step 5: `npm test` PASS → Playwright(완료 기준: 문제집 문제를 틀린 뒤 다시 풀기에서 다른 문제가 나옴) → 커밋** `"Retrying a problem-set problem gives a new one of the same kind"`

### Task 7: 풀이 줄과 단계 풀이 연결 (문제 4)

**Files:**
- Create: `packages/steps/src/links.ts`
- Modify: 미적분Ⅰ 미분 응용 템플릿의 `solution` 문장(`unit: 'calculus'`이고 풀이에 f′(x)가 나오는 것; Step 1에서 목록을 뽑음)
- Modify: `apps/web/src/learn/Practice.tsx:318-327` (풀이 목록), `apps/web/src/learn/StepsView.tsx`
- Test: `packages/steps/test/links.test.ts`

**Interfaces:**
- Produces:
  ```ts
  // 풀이 문장 끝에 붙이는 표시. 화면에는 보이지 않는다.
  //   {{d:식}}   이 줄의 도함수는 식을 x로 미분한 것
  //   {{s:좌변=우변}}  이 줄의 방정식
  //   {{g:줄;줄}}  그래프로 볼 계산기 줄
  export type LineLink = { kind: 'diff'; expr: Node } | { kind: 'solve'; left: Node; right: Node } | { kind: 'graph'; lines: string[] };
  export function lineLinks(line: string): { text: string; links: LineLink[] };
  ```

- [ ] **Step 1: 대상 템플릿 목록을 뽑아 테스트 상수 `LINKED`로 둔다.**
- [ ] **Step 2: 실패하는 테스트 작성**

  ```ts
  expect(lineLinks('f′(x) = 3x² − 3이므로 {{d:x^3-3x}}')).toEqual({ text: 'f′(x) = 3x² − 3이므로', links: [{ kind: 'diff', expr: parse('x^3-3x') }] });
  for (const name of LINKED) {
    const p = makeProblem(name, 3);
    const diffs = p.solution!.ko.flatMap((l) => lineLinks(l).links).filter((l) => l.kind === 'diff');
    expect(diffs.length).toBeGreaterThan(0);
    // 표시한 식을 미분한 결과가 문장에 적힌 도함수와 값이 같음
  }
  ```
- [ ] **Step 3: 실패 확인 → Step 4: `lineLinks` 구현, 템플릿 풀이에 표시를 붙인다(ko·en 둘 다).**
- [ ] **Step 5: 화면.** 표시가 있는 줄에 "단계 보기" 버튼, 누르면 그 줄 아래에 `StepsView`(`call = { op: 'diff', args: [expr, x] }`)가 펼쳐진다. graph 표시는 그래프 버튼으로 `PracticePlot`을 연다.
- [ ] **Step 6: `npm test` PASS → Playwright(완료 기준: 미분 응용 문제 풀이에서 도함수 줄을 누르면 단계 풀이가 열림), 세 너비 → 커밋** `"Solution lines open their derivative steps"`

### Task 8: SymPy 없이 계산기 정적분·다항식 극한 (문제 7의 1번)

사용자 테스트에서 첫 로딩 반응을 본 뒤 시작한다(spec 4장 8번). "Wi-Fi에서 미리 받기"(2번)와 받는 양 표시(3번)는 기본값이 정해진 뒤 따로 계획한다.

**Files:**
- Create: `packages/cas/src/local.ts`
- Modify: `packages/cas/src/resolver.ts` (SymPy 전에 `localResolve` 시도)
- Test: `packages/cas/test/local.test.ts`

**Interfaces:**
- Consumes: `integralSteps(f, x)`(`@math/steps`, 못 하면 `NoSteps`를 던짐), 기존 resolver의 `resolve(op, args, settings)`와 그 반환 타입.
- Produces: `export function localResolve(op: string, args: Node[], settings: EvalSettings): Answer | null;` — `integrate(f, x, a, b)`는 원시함수 F로 F(b)−F(a)를 정확한 값으로, `limit(p/q, x, c)`는 다항식 비에서 공통인수 (x−c)를 약분해 값을 낸다. 그 밖은 null(SymPy로 넘김).

- [ ] **Step 1: 실패하는 테스트 작성**

  ```ts
  expect(text(localResolve('integrate', [parse('x^2'), x, num(0), num(2)], S))).toBe('8/3');
  expect(text(localResolve('limit', [parse('(x^2-1)/(x-1)'), x, num(1)], S))).toBe('2');
  expect(localResolve('integrate', [parse('abs(x)'), x, num(-1), num(1)], S)).toBeNull();
  ```
- [ ] **Step 2: 실패 확인 → Step 3: 구현 → Step 4: `npm test` PASS.**
- [ ] **Step 5: 완료 기준.** Playwright로 새 프로필에서 계산기에 `∫_0^2 x^2 dx`를 넣고, 결과 8/3과 Pyodide 요청 0건을 네트워크 목록으로 확인.
- [ ] **Step 6: 커밋** `"Definite integrals and 0/0 limits of polynomials run without SymPy"`

### Task 9: 미확인 학생 흐름 점검 (문제 9 나머지)

코드를 바꾸지 않는다. Playwright로 확인하고 결과를 spec 문제 9 표에 "확인" 표시와 함께 적는다. 문제가 나오면 BACKLOG에 한 줄씩 적고 이 계획에 Task를 더하지 않는다.

- [ ] 넓이 템플릿(Templates 메뉴): 두 곡선 사이 넓이를 학생 순서대로 구해 봄
- [ ] Deg 모드 `sin 30` = 1/2, Complex 모드 `x^2 + 1 = 0` → x = ±i
- [ ] 한국어 "말로 입력": "분산", "표준편차"가 함수로 읽히는지
- [ ] 커밋 `"Plan: record the unchecked student flows"`

---

## 순서와 측정

Task 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8, Task 9는 아무 때나(Task 5의 Step 0은 Task 5 전에). Task 3·4를 사용자 테스트 전에 끝내면 테스트에서 "힌트를 쓴 학생 수"(`hinted`)와 "오답 진단을 본 뒤 다시 맞힌 학생 수"(`diagnosedFixed`, Task 4)를 잴 수 있다.
