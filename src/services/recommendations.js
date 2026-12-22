import { findProduct, products } from '../data/products.js';

const SHARED_TAG_WEIGHT = 100;

function similarityScore(source, candidate) {
  const sharedTags = source.tags.filter((tag) => candidate.tags.includes(tag));
  return sharedTags.length > 0 ? sharedTags.length * SHARED_TAG_WEIGHT + candidate.popularity : 0;
}

export function recommendFor(productId, limit = 3) {
  const source = findProduct(productId);
  const ranked = [];
  for (const candidate of products) {
    if (candidate.id !== source.id) {
      const score = similarityScore(source, candidate);
      if (score > 0) {
        ranked.push({ candidate, score });
      }
    }
  }
  ranked.sort((left, right) => right.score - left.score);
  return ranked.slice(0, limit).map(({ candidate }) => candidate);
}
