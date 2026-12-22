import { describe, expect, it } from 'vitest';
import { recommendFor } from '../src/services/recommendations.js';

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
});
