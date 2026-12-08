import type { IntegralStep } from '@math/engine';
import { flattenDiff, NoSteps } from './derivative';
import { integralSteps } from './integral';
import { problemSteps, type Problem } from './practice';

/** the lines of an integral's working as the screen lists them (SymPy's first alternative is the one it used) */
function integralLines(step: IntegralStep): number {
  if (step.rule === 'AlternativeRule' && step.parts?.[0]) return integralLines(step.parts[0]);
  return 1 + (step.parts ?? []).reduce((n, p) => n + integralLines(p), 0);
}

/**
 * How many lines of working a problem can open one at a time. 0 when there is
 * nothing to open line by line (an integral our own steps don't cover is shown
 * whole, from SymPy), and the hint button stays hidden.
 */
export function hintCount(p: Problem, lang: 'en' | 'ko'): number {
  if (p.solution) return p.solution[lang].length;
  try {
    if (p.topic === 'integral') return integralLines(integralSteps(p.target[0]!, 'x'));
    const s = problemSteps(p);
    if (!s) return 0;
    return s.kind === 'derivative' ? flattenDiff(s.steps).length : s.steps.steps.length;
  } catch (e) {
    if (e instanceof NoSteps) return 0;
    throw e;
  }
}

/**
 * The rows of a derivative or integral's working to show. In full they run
 * top-down, the first row being the final result; one hint at a time they run
 * from the innermost step up, so the result is the last line opened.
 */
export function hintRows<T>(rows: T[], max?: number): T[] {
  return max === undefined ? rows : [...rows].reverse().slice(0, max);
}
