import type { Node } from '@math/engine';
import { diffSteps } from '@math/steps';

/**
 * f'(x) for drawing and evaluating before SymPy has answered (or when it can't
 * load, offline): the step-by-step rules for sums, products, quotients, the
 * chain rule, powers, exponentials, logs and trig. Null outside those rules.
 */
export function quickDerivative(formula: Node, x: string, order: number): Node | null {
  let node = formula;
  try {
    for (let k = 0; k < order; k++) node = diffSteps(node, x).result;
  } catch {
    return null;
  }
  return node;
}
