import { loadBank, parseBank, type Bank } from '@math/steps';
import BUNDLED from '../../../../problems/bank.json?raw';
import { readZip } from './zip';

/**
 * The exam-style problem set. The app ships with the one in the repository
 * (problems/bank.json); "Get the latest set" downloads that file again from
 * GitHub, and a set can also be read from a file. The set in use is kept on
 * this device in IndexedDB (a pack is too big for localStorage), so it works
 * offline.
 */
export const BANK_URL = 'https://raw.githubusercontent.com/aylynuw/curvelet/main/problems/bank.json';
/** where 0.2.4 and earlier kept the set; moved to IndexedDB on first start */
const OLD_KEY = 'curvelet.bank.v1';

export type BankSource = 'bundled' | 'download' | 'file';
export interface BankState {
  bank: Bank;
  source: BankSource;
}
/** what a load did: problems in the set, problems that did not read, and whether the set is kept for next time */
export interface BankResult {
  count: number;
  skipped: number;
  kept: boolean;
  /** when adding to the set: how many problems came in */
  added?: number;
}

interface Kept {
  source: BankSource;
  text: string;
}

// ---- IndexedDB: one record, the set in use

const DB = 'curvelet-bank';
const STORE = 'bank';
const ID = 'current';
let dbPromise: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error);
    };
  });
  return dbPromise;
}
async function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction(STORE, mode);
    const req = f(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}
const readKept = () => run<Kept | undefined>('readonly', (s) => s.get(ID) as IDBRequest<Kept | undefined>);
const writeKept = (k: Kept | null) => run<unknown>('readwrite', (s) => (k ? s.put(k, ID) : s.delete(ID)) as IDBRequest<unknown>);

function read(text: string): Bank {
  return parseBank(JSON.parse(text)).bank;
}

let state: BankState = { bank: read(BUNDLED), source: 'bundled' };
loadBank(state.bank);
const listeners = new Set<() => void>();
const use = (bank: Bank, source: BankSource) => {
  loadBank(bank);
  state = { bank, source };
  listeners.forEach((l) => l());
};

/** the kept set comes back once the database answers; a set kept by an older version moves over */
export const bankReady: Promise<void> = (async () => {
  try {
    let kept = await readKept();
    let old: string | null = null;
    try {
      old = localStorage.getItem(OLD_KEY);
    } catch {
      // no storage: nothing to bring over
    }
    if (!kept && old) {
      kept = JSON.parse(old) as Kept;
      await writeKept(kept);
    }
    if (old) localStorage.removeItem(OLD_KEY);
    if (kept) use(read(kept.text), kept.source);
  } catch {
    // no database, or a kept set that no longer reads: the built-in set stays
  }
})();

export const bankState = () => state;
export function onBank(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Uses a set given as JSON text. Throws if it isn't a problem set or has no problems that read. */
export async function setBankText(text: string, source: BankSource): Promise<BankResult> {
  const { bank, skipped } = parseBank(JSON.parse(text));
  if (bank.problems.length === 0) throw new Error('No problems in this set');
  await bankReady;
  use(bank, source);
  let kept = true;
  try {
    await writeKept(source === 'bundled' ? null : { source, text });
  } catch {
    kept = source === 'bundled';
  }
  return { count: bank.problems.length, skipped: skipped.length, kept };
}

/** Downloads the latest set from the repository. */
export async function downloadBank(): Promise<BankResult> {
  const res = await fetch(BANK_URL, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return setBankText(await res.text(), 'download');
}

/** Goes back to the set the app came with. */
export const resetBank = () => setBankText(BUNDLED, 'bundled');

type SetFile = { format: string; title?: unknown; problems: unknown[] };

/** the problem sets in a file: one set (.json), or a pack (.zip) of them */
async function setsIn(file: File): Promise<SetFile[]> {
  const texts = /\.zip$/i.test(file.name)
    ? (await readZip(await file.arrayBuffer())).filter((f) => /\.json$/i.test(f.name) && !/(^|\/)(__MACOSX|\.)/.test(f.name)).map((f) => f.text)
    : [await file.text()];
  const sets = texts
    .map((t) => {
      try {
        return JSON.parse(t) as Partial<SetFile>;
      } catch {
        return null;
      }
    })
    .filter((s): s is SetFile => s?.format === 'curvelet-problems' && Array.isArray(s.problems));
  if (sets.length === 0) throw new Error('No problem sets in this file');
  return sets;
}

/**
 * Uses a set from a file: one set (.json), or a pack (.zip) of sets whose
 * problems are put together into one. "replace" puts it in place of the set
 * in use; "add" adds its problems to it, a problem with the same id taking
 * the place of the old one.
 */
export async function openBankFile(file: File, mode: 'replace' | 'add' = 'replace'): Promise<BankResult> {
  const sets = await setsIn(file);
  const incoming = sets.flatMap((s) => s.problems);
  const name = file.name.replace(/\.(zip|json)$/i, '');
  if (mode === 'replace') {
    const title = sets.length === 1 && sets[0]!.title ? sets[0]!.title : { ko: `문제집 묶음 (${name})`, en: `Problem pack (${name})` };
    return setBankText(JSON.stringify({ format: 'curvelet-problems', version: 1, title, problems: incoming }), 'file');
  }
  await bankReady;
  const { bank } = state;
  // only the problems that read count as added
  const fresh = parseBank({ format: 'curvelet-problems', title: bank.title, problems: incoming });
  if (fresh.bank.problems.length === 0) throw new Error('No problems in this file');
  const ids = new Set(fresh.bank.problems.map((p) => p.id));
  const problems = [...bank.problems.filter((p) => !ids.has(p.id)), ...fresh.bank.problems];
  const title = state.source === 'bundled' ? { ko: '내 문제집', en: 'My problem set' } : bank.title;
  const r = await setBankText(JSON.stringify({ format: 'curvelet-problems', version: 1, title, problems }), 'file');
  return { ...r, skipped: fresh.skipped.length, added: fresh.bank.problems.length };
}
