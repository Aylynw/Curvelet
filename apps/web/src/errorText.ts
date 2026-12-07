import type { ErrorCode } from '@math/engine';
import { withParticle } from '@math/steps/src/particles';
import type { Strings } from './i18n';

type Particle = Parameters<typeof withParticle>[1];

/** how a sign is read aloud: the syllable that ends its Korean name decides the particle */
const SIGN_PROXY = { open: '가', closed: '각', rieul: '달' } as const;
const SIGN_ENDING: Record<string, keyof typeof SIGN_PROXY> = {
  // 이퀄, 캐럿, 슬래시 read: = ends in ㄹ, ^ in ㅅ
  '=': 'rieul',
  '^': 'closed',
  '<': 'open',
  '>': 'open',
  '!': 'open',
  '|': 'open',
  '%': 'open',
};

/** a quoted token followed by its particle: "]" + 가, "_" + 는. Signs default to an open ending (괄호, 쉼표, 플러스 …). */
export function quoted(token: string, particle: Particle): string {
  const word = /^[A-Za-z0-9가-힣]/.test(token) ? token : SIGN_PROXY[SIGN_ENDING[token] ?? 'open'];
  return `"${token}"${withParticle(word, particle).slice(word.length)}`;
}

/** The text of an engine error for the screen's language: coded errors are worded in the screen's language, the rest show their English message after a prefix (none in English). */
export function errorText(r: { message: string; code?: ErrorCode; args?: Record<string, string> }, t: Strings): string {
  const word = r.code ? t.errors.byCode?.[r.code] : undefined;
  if (word) return word(r.args ?? {});
  return t.errors.prefix ? `${t.errors.prefix}${r.message}` : r.message;
}
