import { afterEach, describe, expect, it } from 'vitest';
import { forceFlag, resetForcedFlags } from '../src/flags/client.js';
import { recommendFor } from '../src/services/recommendations.js';

afterEach(resetForcedFlags);

const recommendedIds = (...args) => recommendFor(...args).map((product) => product.id);

describe('recommendFor', () => {
  it('ranks products by shared tags, then popularity', () => {
    expect(recommendedIds('mug-travel')).toEqual(['grinder-hand', 'mug-classic', 'desk-lamp']);
  });

  it('honours the limit', () => {
    expect(recommendedIds('mug-travel', 1)).toEqual(['grinder-hand']);
  });

  it('returns nothing when no tags are shared', () => {
    expect(recommendedIds('gift-card')).toEqual([]);
  });

  it('ranks by category bestsellers with FLAG_04_SMART_RECOMMENDATIONS off', () => {
    forceFlag('FLAG_04_SMART_RECOMMENDATIONS', false);
    expect(recommendedIds('mug-travel')).toEqual(['mug-classic', 'grinder-hand']);
  });
});
