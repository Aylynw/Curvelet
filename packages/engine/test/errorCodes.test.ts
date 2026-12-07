import { describe, expect, it } from 'vitest';
import { EMPTY_ENV, evaluate, MathError, parseExpression, Workspace } from '../src';

function resultOf(src: string) {
  const w = new Workspace();
  w.set('0', src);
  return w.result('0');
}

describe('error codes', () => {
  it('undefined name carries its code', () => {
    expect(resultOf('x + 1')).toMatchObject({ status: 'error', code: 'undefined-name', args: { name: 'x' } });
  });
  it('several undefined names are joined', () => {
    expect(resultOf('x + y')).toMatchObject({ code: 'undefined-name', args: { names: 'x, y' } });
  });
  it('unexpected character carries the character', () => {
    expect(resultOf('1 + _')).toMatchObject({ code: 'unexpected-char', args: { char: '_' } });
  });
  it('expected-found carries both tokens', () => {
    expect(resultOf('[1, 2 = 3]')).toMatchObject({ code: 'expected-found', args: { expected: ']', found: '=' } });
  });
  it('missing carries the token', () => {
    expect(resultOf('(1 + 2')).toMatchObject({ code: 'missing', args: { token: ')' } });
  });
  it('unmatched carries the token', () => {
    expect(resultOf('1 + 2)')).toMatchObject({ code: 'unmatched', args: { token: ')' } });
  });
  it('domain errors carry the function', () => {
    expect(resultOf('mod(5, 0)')).toMatchObject({ code: 'domain', args: { fn: 'mod' } });
  });
  it('English message is unchanged', () => {
    expect(resultOf('x + 1')).toMatchObject({ message: 'x is not defined' });
    expect(resultOf('1 + _')).toMatchObject({ message: 'Unexpected character "_"' });
    expect(resultOf('[1, 2 = 3]')).toMatchObject({ message: 'Expected "]" but found "="' });
  });
});

describe('did-you-mean hint', () => {
  const thrown = (src: string) => {
    try {
      evaluate(parseExpression(src), EMPTY_ENV, { angle: 'rad', complex: false });
    } catch (e) {
      return e as MathError;
    }
    throw new Error('did not throw');
  };
  it('carries the suggested call', () => {
    expect(thrown('sinx')).toMatchObject({ code: 'undefined-name', args: { name: 'sinx', hint: 'sin(x)' } });
  });
  it('has no hint when nothing is close', () => {
    expect(thrown('qq').args).toEqual({ name: 'qq' });
  });
});
