/**
 * Korean particles after math. A template writes one form (를, 가, 는, 와,
 * 로, 라) whatever the math is, so "f'(1) = -1를" and "x = 3를" came out
 * wrong. Here the particle is chosen by how the math is read aloud: the
 * last syllable of "f'(1) = -1" is 일, which has a final consonant, so 을.
 *
 * What counts is the last thing read: the numerator of a fraction at the
 * end (4분의 3 → 삼), 제곱 for a power, the letter's name for a variable
 * (엑스, 엔, 엘), the number for digits (십, 백 for 10, 100).
 */

/** how the reading of a piece of LaTeX ends: no final consonant, ㄹ, or another one */
export type Ending = 'open' | 'rieul' | 'closed';

const DIGIT: Record<string, Ending> = { '0': 'closed', '1': 'rieul', '2': 'open', '3': 'closed', '4': 'open', '5': 'open', '6': 'closed', '7': 'rieul', '8': 'rieul', '9': 'open' };
/** letter names: 엘, 알 end in ㄹ; 엠, 엔 in another consonant; the rest are open */
const LETTER = (c: string): Ending => (/[lr]/i.test(c) ? 'rieul' : /[mn]/i.test(c) ? 'closed' : 'open');
/** Greek letters and signs read as words: 파이, 세타, 알파 … all open, 무한대 too */
const COMMAND: Record<string, Ending> = { pi: 'open', theta: 'open', alpha: 'open', beta: 'open', gamma: 'open', rho: 'open', sigma: 'open', mu: 'open', lambda: 'open', infty: 'open', circ: 'open', cdots: 'open', ldots: 'open' };

export function ending(tex: string): Ending {
  let t = tex.trim();
  for (let guard = 0; guard < 50; guard++) {
    const before = t;
    t = t
      .replace(/\\end\{(cases|array)\}$/, '')
      .replace(/\\(right|big|Big)?[)\]|.]$/, '')
      .replace(/\\\}$/, '')
      .replace(/[)\]|]$/, '')
      .replace(/\\right$/, '')
      .replace(/\s+$/, '');
    // a fraction at the end is read numerator last: \frac{3}{4} → 4분의 3
    const fr = t.match(/\\[dt]?frac\{((?:[^{}]|\{[^{}]*\})*)\}\{(?:[^{}]|\{[^{}]*\})*\}$/);
    if (fr) return ending(fr[1]!);
    // a power at the end: 제곱 (but ° is 도)
    if (/\^\{?\\circ\}?$/.test(t)) return 'open';
    if (/\^(\{[^{}]*\}|[0-9a-z])$/.test(t)) return 'closed';
    // a prime: 프라임
    if (/'$/.test(t)) return 'closed';
    // a factorial: 팩토리얼
    if (/!$/.test(t)) return 'rieul';
    if (/\}$/.test(t)) {
      // \text{합계}: the Korean word itself
      const word = t.match(/\\text\{([^{}]*)\}$/);
      if (word) return hangulEnding(word[1]!);
      t = t.slice(0, -1);
    }
    if (t === before) break;
  }
  const cmd = t.match(/\\([a-zA-Z]+)$/);
  if (cmd) return COMMAND[cmd[1]!] ?? 'open';
  const digits = t.match(/(\d+)$/);
  if (digits) {
    const d = digits[1]!;
    if (/^0+$/.test(d)) return 'closed'; // 영
    const zeros = d.match(/0+$/)?.[0].length ?? 0;
    // 십, 백, 천, 만: all closed, none ㄹ
    return zeros > 0 ? 'closed' : DIGIT[d[d.length - 1]!]!;
  }
  const last = t.match(/[a-zA-Z]$/);
  if (last) return LETTER(last[0]);
  const hangul = t.match(/[가-힣]$/);
  if (hangul) return hangulEnding(hangul[0]);
  return 'open';
}

function hangulEnding(word: string): Ending {
  const c = word.trim().slice(-1).charCodeAt(0) - 0xac00;
  if (c < 0 || c > 11171) return 'open';
  const jong = c % 28;
  return jong === 0 ? 'open' : jong === 8 ? 'rieul' : 'closed';
}

/** the pairs: [after a final consonant, after none] */
const PAIRS: [string, string][] = [
  ['을', '를'],
  ['이', '가'],
  ['은', '는'],
  ['과', '와'],
  ['이라', '라'],
];

/**
 * Korean text with each particle right after $$…$$ chosen by the math's
 * reading. Only particles standing alone are touched (followed by a space,
 * punctuation or the end), so 이다, 이고, 이므로 and words such as 제곱근
 * stay as they are.
 */
export function fixParticles(text: string): string {
  return text.replace(/\$\$([^$]+)\$\$(이라|으로|을|를|이|가|은|는|과|와|라|로)(?![가-힣])/g, (_, tex: string, p: string) => {
    const e = ending(tex);
    if (p === '으로' || p === '로') return `$$${tex}$$${e === 'closed' ? '으로' : '로'}`;
    const pair = PAIRS.find((pr) => pr.includes(p))!;
    return `$$${tex}$$${e === 'open' ? pair[1] : pair[0]}`;
  });
}

type Particle = '을' | '를' | '이' | '가' | '은' | '는' | '과' | '와' | '으로' | '로';
/** a word (a version, a name, a point) with the particle its reading takes: withParticle('0.2.5', '을') → '0.2.5를' */
export function withParticle(word: string, particle: Particle): string {
  const e = ending(word);
  if (particle === '으로' || particle === '로') return `${word}${e === 'closed' ? '으로' : '로'}`;
  const pair = PAIRS.find((pr) => pr.includes(particle))!;
  return `${word}${e === 'open' ? pair[1] : pair[0]}`;
}
