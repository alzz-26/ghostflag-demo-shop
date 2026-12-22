import { afterEach, describe, expect, it } from 'vitest';
import { forceFlag, resetForcedFlags } from '../src/flags/client.js';
import { searchProducts } from '../src/services/search.js';

afterEach(resetForcedFlags);

const searchIds = (query) => searchProducts(query).map((product) => product.id);

describe('searchProducts', () => {
  it('matches names and tags, ranked by relevance', () => {
    expect(searchIds(' MUG ')).toEqual(['mug-classic', 'mug-travel']);
    expect(searchIds('steel')).toEqual(['grinder-hand', 'mug-travel', 'desk-lamp']);
    expect(searchIds('sofa')).toEqual([]);
  });

  it('sorts alphabetically without the ranker', () => {
    forceFlag('FLAG_10_FRESH_SEARCH_RANKER', false);
    expect(searchIds('steel')).toEqual(['desk-lamp', 'grinder-hand', 'mug-travel']);
  });
});
