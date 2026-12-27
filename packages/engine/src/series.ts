/**
 * Infinite sums worked out numerically, fast enough to draw: Σ 1/(x + kπ), Σ x^k/k!, Σ sin(kx)/k.
 *
 * Terms are added under a smooth cutoff of growing width N instead of a sharp one. That
 * quiets oscillating tails (Fourier series) and leaves an error in powers of 1/N for
 * tails like 1/k², which Richardson extrapolation then removes. Sharp partial sums are
 * extrapolated alongside, and whichever settles first is the answer.
 */

const FIRST = 32;
const LAST = 8192; // more when the largest term is far out
/** by here a sum whose steps have stopped shrinking counts as divergent, so a divergent line stays cheap to draw */
const GIVE_UP = 1024;

/** weights falling smoothly from 1 to 0 over N terms, for each N used */
const WINDOWS = new Map<number, Float64Array>();
function windowOf(n: number): Float64Array {
  let w = WINDOWS.get(n);
  if (!w) {
    w = new Float64Array(n);
    w[0] = 1;
    for (let k = 1; k < n; k++) w[k] = 1 / (1 + Math.exp(n / (n - k) - n / k));
    WINDOWS.set(n, w);
  }
  return w;
}

/** the next row of Romberg's table: errors in 1/N, 1/N², … removed one after another as N doubles */
function richardson(s: number, row: number[]): number[] {
  const next = [s];
  for (let m = 1; m <= Math.min(row.length, 6); m++) next.push(next[m - 1]! + (next[m - 1]! - row[m - 1]!) / (2 ** m - 1));
  return next;
}

/** Aitken's step on the last three values: removes an error that shrinks by a steady ratio */
function aitken(v: number[]): number {
  const [a, b, c] = v.slice(-3) as [number, number, number];
  const [d1, d2] = [b - a, c - b];
  return d1 === d2 || d2 === 0 ? c : c - (d2 * d2) / (d2 - d1);
}

/**
 * term(0) + term(1) + …, or NaN when the sum doesn't settle on a number. `rough` is the
 * error allowed when the terms run out before it settles further: a graph can take 10^-5,
 * a shown value can't.
 */
export function infiniteSum(term: (j: number) => number, rough = 1e-5): number {
  const fine = rough > 1e-9 ? 1e-10 : 1e-11;
  const terms: number[] = [];
  let plain = 0;
  let largest = 0;
  /** where the largest term is: Σ 1/(x + kπ) at x = 600 only settles well past k = 191 */
  let peak = 0;
  let quiet = 0;
  let blockMax = Infinity;
  let steps: number[] = [];
  let smooth: number[] = [];
  let row: number[] = [];
  let sharp: number[] = [];
  let best = NaN;
  let bestSharp = NaN;
  /** Aitken's step once, twice, three times: for tails like 1/k^1.5, whose errors aren't whole powers of 1/N */
  let columns: number[][] = [[], [], []];
  let growing = 0;
  let agreed = 0;
  let loose = NaN;

  for (let n = FIRST; n <= Math.max(LAST, Math.min(128 * peak, 8 * LAST)); n *= 2) {
    const before = blockMax;
    blockMax = 0;
    for (let j = terms.length; j < n; j++) {
      const t = term(j);
      if (!Number.isFinite(t)) return NaN;
      const size = Math.abs(t);
      terms.push(t);
      plain += t;
      if (size > blockMax) blockMax = size;
      if (size > largest) {
        largest = size;
        peak = j;
      }
      // the terms have died out (x^k/k!): the plain sum is complete. All zeros so far may be
      // underflow before a far-off peak (e^(-(x - k)^2)), so those are given longer.
      quiet = size <= 1e-17 * Math.abs(plain) ? quiet + 1 : 0;
      if (quiet >= (plain === 0 ? 512 : 16)) return settled(plain, largest);
    }

    // terms that don't shrink can't add up to anything, whatever the smoothing says: Σ (-1)^k, Σ cos(kx)
    const shrinking = blockMax < 0.9 * before;
    if (n >= 4 * GIVE_UP && !shrinking) return NaN;
    // up to the largest term the sum has no tail to extrapolate, and those rows would spoil the later ones
    if (n < 2 * peak) {
      row = [];
      sharp = [];
      smooth = [];
      steps = [];
      columns = [[], [], []];
      best = bestSharp = NaN;
      growing = agreed = 0;
      continue;
    }

    const w = windowOf(n);
    let s = 0;
    for (let j = 0; j < n; j++) s += terms[j]! * w[j]!;
    row = richardson(s, row);
    // for a tail like 1/k² the sharp partial sum (its last term halved) gets there with fewer terms
    sharp = richardson(plain + term(n) / 2, sharp);
    smooth.push(s);
    const c = smooth.length;
    if (c < 2) continue;
    steps.push(Math.abs(s - smooth[c - 2]!));

    const scale = Math.max(1, Math.abs(s));
    const ratio = steps.length > 1 ? steps[steps.length - 1]! / steps[steps.length - 2]! : 0;
    // one step can be larger than the last when the error changes sign; two in a row are growth
    growing = ratio > 0.9 ? growing + 1 : 0;
    if (n >= Math.max(GIVE_UP, 64 * peak) && growing >= 2 && steps[steps.length - 1]! > 1e-9 * scale) return NaN;

    const now = row[row.length - 1]!;
    const gap = Math.abs(now - best);
    best = now;
    let err = gap;
    let value = now;
    const cut = sharp[sharp.length - 1]!;
    const cutGap = Math.abs(cut - bestSharp);
    bestSharp = cut;
    if (cutGap < err) [err, value] = [cutGap, cut];
    let from = smooth;
    for (const col of columns) {
      if (from.length < 3 || ratio >= 0.9) break;
      const a = aitken(from);
      const jump = col.length ? Math.abs(a - col[col.length - 1]!) : Infinity;
      col.push(a);
      if (jump < err) [err, value] = [jump, a];
      from = col;
    }
    agreed = shrinking && err <= fine * scale ? agreed + 1 : 0;
    if (agreed >= 2) return settled(value, largest);
    loose = shrinking && err <= rough * scale ? value : NaN;
  }
  return settled(loose, largest);
}

/** Σ (-40)^k/k! cancels terms of 10^16: past a double's precision only noise is left, so no value */
function settled(value: number, largest: number): number {
  return largest * 1e-16 > 1e-4 * Math.max(1, Math.abs(value)) ? NaN : value;
}

/** term(0) · term(1) · …, or NaN when the product doesn't settle on a number */
export function infiniteProduct(term: (j: number) => number, rough = 1e-5): number {
  let sign = 1;
  let zero = false;
  const log = infiniteSum((j) => {
    const t = term(j);
    if (t === 0) zero = true;
    if (t < 0) sign = -sign;
    return zero ? 0 : Math.log(Math.abs(t));
  }, rough);
  return zero ? 0 : sign * Math.exp(log);
}

/** how many terms a finite sum may have */
export const MAX_TERMS = 10000;

/**
 * Σ or Π of term(k) for k = from, from + step, …, to, where either end may be infinite.
 * From -∞ to ∞ the terms are taken in pairs, k = j with k = -j (the principal value):
 * Σ 1/(x + kπ) = cot x only holds that way.
 */
export function series(op: 'sum' | 'prod', term: (k: number) => number, from: number, to: number, step = 1, rough = 1e-5): number {
  const join = op === 'sum' ? (a: number, b: number) => a + b : (a: number, b: number) => a * b;
  const all = (t: (j: number) => number) => (op === 'sum' ? infiniteSum(t, rough) : infiniteProduct(t, rough));
  if (from === -Infinity && to === Infinity && step > 0) return all((j) => (j === 0 ? term(0) : join(term(j * step), term(-j * step))));
  if (to === Infinity && Number.isFinite(from) && step > 0) return all((j) => term(from + j * step));
  if (from === -Infinity && Number.isFinite(to) && step > 0) return all((j) => term(to - j * step));
  if (!Number.isFinite(from) || !Number.isFinite(to) || !step || (to - from) * step < 0) return NaN;
  const count = Math.floor((to - from) / step + 1e-9) + 1;
  if (count > MAX_TERMS) return NaN;
  let out = op === 'sum' ? 0 : 1;
  for (let j = 0; j < count; j++) out = join(out, term(from + j * step));
  return out;
}
