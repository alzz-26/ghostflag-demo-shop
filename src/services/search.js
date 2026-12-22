import { products } from '../data/products.js';
import { isEnabled } from '../flags/client.js';

const NAME_MATCH_WEIGHT = 100;

function relevance(product, term) {
  const nameScore = product.name.toLowerCase().includes(term) ? NAME_MATCH_WEIGHT : 0;
  return nameScore + product.popularity;
}

export function searchProducts(query) {
  const term = query.trim().toLowerCase();
  const matches = products.filter(
    (product) => product.name.toLowerCase().includes(term) || product.tags.includes(term),
  );
  if (isEnabled('FLAG_10_FRESH_SEARCH_RANKER')) {
    matches.sort((left, right) => relevance(right, term) - relevance(left, term));
  } else {
    matches.sort((left, right) => left.name.localeCompare(right.name));
  }
  return matches;
}
