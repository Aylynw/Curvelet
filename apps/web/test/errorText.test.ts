import { describe, expect, it } from 'vitest';
import { errorText, quoted } from '../src/errorText';
import { STRINGS } from '../src/i18n';

const ko = STRINGS.ko;
const en = STRINGS.en;

describe('errorText', () => {
  it('words the three 2026-12-07 messages in Korean', () => {
    expect(errorText({ message: 'x is not defined', code: 'undefined-name', args: { name: 'x' } }, ko)).toBe('x가 정의되지 않았습니다. 슬라이더로 만들거나 let x = …로 정해 주세요');
    expect(errorText({ message: 'Unexpected character "_"', code: 'unexpected-char', args: { char: '_' } }, ko)).toBe('"_"는 식에 쓸 수 없는 문자입니다');
    expect(errorText({ message: 'Expected "]" but found "="', code: 'expected-found', args: { expected: ']', found: '=' } }, ko)).toBe('"=" 앞에 "]"가 있어야 합니다');
  });
  it('words the other codes', () => {
    expect(errorText({ message: 'c, m, x are not defined', code: 'undefined-name', args: { names: 'c, m, x' } }, ko)).toBe('c, m, x가 정의되지 않았습니다. 슬라이더로 만들거나 let으로 정해 주세요');
    expect(errorText({ message: 'n is not defined', code: 'undefined-name', args: { name: 'n' } }, ko)).toBe('n이 정의되지 않았습니다. 슬라이더로 만들거나 let n = …로 정해 주세요');
    expect(errorText({ message: 'Missing ")"', code: 'missing', args: { token: ')' } }, ko)).toBe('")"가 빠졌습니다');
    expect(errorText({ message: 'Unmatched ")"', code: 'unmatched', args: { token: ')' } }, ko)).toBe('짝이 없는 ")"입니다');
    expect(errorText({ message: 'mod by 0 is undefined', code: 'domain', args: { fn: 'mod' } }, ko)).toBe('mod에 쓸 수 없는 값입니다');
    expect(errorText({ message: 'diff needs the symbolic engine', code: 'needs-symbolic', args: { op: 'diff' } }, ko)).toBe('diff는 기호 계산 엔진이 있어야 풀 수 있습니다');
  });
  it('adds the did-you-mean hint in Korean', () => {
    expect(errorText({ message: 'sinx is not defined. Did you mean sin(x)?', code: 'undefined-name', args: { name: 'sinx', hint: 'sin(x)' } }, ko)).toBe('sinx가 정의되지 않았습니다. 슬라이더로 만들거나 let sinx = …로 정해 주세요 sin(x)를 뜻했나요?');
  });
  it('picks the particle of a sign by how it is read', () => {
    expect(quoted('=', '는')).toBe('"="은');
    expect(quoted('^', '은')).toBe('"^"은');
    expect(quoted(')', '가')).toBe('")"가');
    expect(quoted('x', '가')).toBe('"x"가');
  });
  it('puts a Korean prefix before an uncoded English message', () => {
    expect(errorText({ message: 'Could not integrate' }, ko)).toBe('식을 읽지 못했습니다: Could not integrate');
  });
  it('shows the English message as it is on the English screen', () => {
    expect(errorText({ message: 'x is not defined', code: 'undefined-name', args: { name: 'x' } }, en)).toBe('x is not defined');
    expect(errorText({ message: 'Could not integrate' }, en)).toBe('Could not integrate');
  });
});
