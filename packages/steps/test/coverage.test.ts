import { describe, expect, it } from 'vitest';
import { LEVEL_TEMPLATES, TEMPLATES } from '../src/practice';

describe('template units', () => {
  it('every template is offered in some level and unit', () => {
    const offered = new Set(Object.values(LEVEL_TEMPLATES).flatMap((byTopic) => Object.values(byTopic).flat()));
    const missing = Object.keys(TEMPLATES).filter((name) => !offered.has(name));
    expect(missing).toEqual([]);
  });
});
