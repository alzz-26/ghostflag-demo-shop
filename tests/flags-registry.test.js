import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const registry = JSON.parse(readFileSync(new URL('../flags.json', import.meta.url), 'utf8'));
const ids = registry.map((flag) => flag.id);
const percentage = expect.toSatisfy(
  (value) => Number.isInteger(value) && value >= 0 && value <= 100,
);

describe('flags.json', () => {
  it('lists unique ids in sorted order', () => {
    const sortedIds = [...new Set(ids)].sort((left, right) => left.localeCompare(right));
    expect(ids).toEqual(sortedIds);
  });

  it.each(registry)('$id has every registry field', (flag) => {
    expect(flag).toEqual({
      id: expect.stringMatching(/^FLAG_\d{2}_[A-Z_]+$/),
      type: expect.stringMatching(/^(release|kill-switch)$/),
      environments: { dev: percentage, staging: percentage, prod: percentage },
      daysSinceLastChange: expect.any(Number),
      targetingRules: expect.any(Array),
      overrides: expect.any(Array),
      winningValue: expect.any(Boolean),
      owner: expect.stringMatching(/^team-/),
    });
  });
});
