import type { Event } from './progress';

/** what a problem has already put in the record, so each counts once */
export type Told = {
  tried: boolean;
  right: boolean;
  missed: boolean;
  retry: boolean;
  retryOf: string | null;
  checked: boolean;
  diagnosed: boolean;
  diagnosedTold: boolean;
  /** the full working was opened before the problem was solved */
  aided: boolean;
};

export const freshTold = (retryOf: string | null = null): Told => ({
  tried: false,
  right: false,
  missed: false,
  retry: retryOf !== null,
  retryOf,
  checked: false,
  diagnosed: false,
  diagnosedTold: false,
  aided: false,
});

/**
 * What a check puts in the record, in order, and whether it counts as
 * right in the session score. A hint line, the full working or the answer
 * seen first means the problem is not solved on its own.
 */
export function settleEvents(a: { correct: boolean; revealed: boolean; hints: number; solved: boolean; told: Told }): { events: Event[]; scoreRight: boolean } {
  const { correct, revealed, hints, solved, told: t } = a;
  const helped = hints > 0 || t.aided;
  const events: Event[] = [];
  if (!t.tried) events.push('tried');
  if (correct && !revealed && !t.right) events.push(helped ? 'hinted' : 'right');
  if (correct && !revealed && t.diagnosed && !t.diagnosedTold) events.push('diagnosed-fixed');
  if (correct && t.retry && !t.checked && !revealed && !helped) events.push('fixed');
  if (!correct && !t.missed) events.push('missed');
  return { events, scoreRight: correct && !solved && !revealed && !helped };
}
