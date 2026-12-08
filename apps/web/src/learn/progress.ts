import type { Level, Topic } from '@math/steps';

/**
 * A student's record, per level and unit: how many problems they tried, how
 * many they got right without looking at the answer, and the kinds of
 * problem (templates) they missed, to try again with new numbers. Kept on
 * this device only; a file carries it to another one.
 */
export interface UnitRecord {
  tried: number;
  right: number;
  /** solved after opening some of the working line by line, so not counted in `right` */
  hinted?: number;
  /** solved after a wrong answer that showed what likely went wrong */
  diagnosedFixed?: number;
  /** templates missed, the latest last, each once */
  missed: string[];
}
export type Progress = Record<string, UnitRecord>;

export const MISSED_KEEP = 30;
const KEY = 'curvelet.practice.progress.v1';
const FILE_KIND = 'curvelet-progress';

export const unitKey = (level: Level, topic: Topic) => `${level}:${topic}`;
const empty = (): UnitRecord => ({ tried: 0, right: 0, missed: [] });

/**
 * What one problem did to the record, told once it is settled or once it changes:
 * - `tried`: the first answer that was checked (an empty one doesn't count)
 * - `right`: solved without having looked at the answer
 * - `hinted`: solved without looking at the answer, after opening one or more lines of the working
 * - `diagnosed-fixed`: solved after a wrong answer that came with a diagnosis (once per problem)
 * - `missed`: a wrong answer, or the answer shown before solving it
 * - `fixed`: a problem brought back to try again, solved at the first check
 */
export type Event = 'tried' | 'right' | 'hinted' | 'diagnosed-fixed' | 'missed' | 'fixed';

export function record(p: Progress, level: Level, topic: Topic, template: string, event: Event): Progress {
  const key = unitKey(level, topic);
  const u = p[key] ?? empty();
  const without = u.missed.filter((t) => t !== template);
  const next: UnitRecord =
    event === 'tried'
      ? { ...u, tried: u.tried + 1 }
      : event === 'right'
        ? { ...u, right: u.right + 1 }
        : event === 'hinted'
          ? { ...u, hinted: (u.hinted ?? 0) + 1 }
          : event === 'diagnosed-fixed'
            ? { ...u, diagnosedFixed: (u.diagnosedFixed ?? 0) + 1 }
            : event === 'missed'
          ? { ...u, missed: [...without, template].slice(-MISSED_KEEP) }
          : { ...u, missed: without };
  return { ...p, [key]: next };
}

/** the kind of problem to bring back: the latest one missed that still exists */
export function nextMissed(p: Progress, level: Level, topic: Topic, exists: (template: string) => boolean): string | null {
  const list = p[unitKey(level, topic)]?.missed ?? [];
  for (let k = list.length - 1; k >= 0; k--) if (exists(list[k]!)) return list[k]!;
  return null;
}

const count = (n: unknown) => n === undefined || (Number.isInteger(n) && (n as number) >= 0);

function isRecord(v: unknown): v is UnitRecord {
  const u = v as UnitRecord;
  return (
    !!u &&
    Number.isInteger(u.tried) &&
    Number.isInteger(u.right) &&
    u.tried >= 0 &&
    u.right >= 0 &&
    u.right <= u.tried &&
    count(u.hinted) &&
    count(u.diagnosedFixed) &&
    Array.isArray(u.missed) &&
    u.missed.every((t) => typeof t === 'string')
  );
}

/** the optional counts a unit has */
const extras = (u: UnitRecord) => ({
  ...(u.hinted ? { hinted: u.hinted } : {}),
  ...(u.diagnosedFixed ? { diagnosedFixed: u.diagnosedFixed } : {}),
});

/** the units that read correctly; anything else is left out */
function clean(v: unknown): Progress {
  const out: Progress = {};
  if (!v || typeof v !== 'object') return out;
  for (const [k, u] of Object.entries(v as Record<string, unknown>)) {
    if (/^(basic|advanced|exam):[\w-]+$/.test(k) && isRecord(u)) out[k] = { tried: u.tried, right: u.right, ...extras(u), missed: u.missed.slice(-MISSED_KEEP) };
  }
  return out;
}

export const progressFile = (p: Progress, savedAt = new Date()): string =>
  JSON.stringify({ kind: FILE_KIND, version: 1, savedAt: savedAt.toISOString(), units: p }, null, 2);

/** a record file's units, or null when the text is not one */
export function readProgressFile(text: string): Progress | null {
  try {
    const d = JSON.parse(text) as { kind?: unknown; units?: unknown };
    return d?.kind === FILE_KIND ? clean(d.units) : null;
  } catch {
    return null;
  }
}

/**
 * Puts a record file into this device's record. A unit takes whichever side
 * has tried more problems (the same file opened twice changes nothing, and an
 * older copy doesn't undo newer work); the missed kinds of both are kept.
 */
export function mergeProgress(here: Progress, from: Progress): Progress {
  const out: Progress = { ...here };
  for (const [k, u] of Object.entries(from)) {
    const h = here[k];
    if (!h) {
      out[k] = u;
      continue;
    }
    const base = u.tried > h.tried ? u : h;
    const other = base === u ? h : u;
    const missed = [...other.missed.filter((t) => !base.missed.includes(t)), ...base.missed].slice(-MISSED_KEEP);
    out[k] = { tried: base.tried, right: base.right, ...extras(base), missed };
  }
  return out;
}

// ---- this device

let store: Progress = (() => {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY) ?? '{}'));
  } catch {
    return {};
  }
})();
const listeners = new Set<() => void>();

export const progress = (): Progress => store;

export function setProgress(p: Progress): boolean {
  store = p;
  for (const fn of listeners) fn();
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
    return true;
  } catch {
    // kept for this visit
    return false;
  }
}

export function onProgress(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
