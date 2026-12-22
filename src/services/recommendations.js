import { findProduct, products } from '../data/products.js';
import { isEnabled } from '../flags/client.js';

const SHARED_TAG_WEIGHT = 100;
const LEGACY_PREMIUM_CENTS = 5000;
const LEGACY_PREMIUM_PENALTY = 20;

function similarityScore(source, candidate) {
  const sharedTags = source.tags.filter((tag) => candidate.tags.includes(tag));
  return sharedTags.length > 0 ? sharedTags.length * SHARED_TAG_WEIGHT + candidate.popularity : 0;
}

function legacyBestsellerScore(candidate) {
  const isPremium = candidate.priceCents >= LEGACY_PREMIUM_CENTS;
  return isPremium ? candidate.popularity - LEGACY_PREMIUM_PENALTY : candidate.popularity;
}

export function recommendFor(productId, limit = 3) {
  const source = findProduct(productId);
  const ranked = [];
  for (const candidate of products) {
    if (candidate.id !== source.id) {
      if (isEnabled('FLAG_04_SMART_RECOMMENDATIONS')) {
        const score = similarityScore(source, candidate);
        if (score > 0) {
          ranked.push({ candidate, score });
        }
      } else {
        const score = legacyBestsellerScore(candidate);
        if (candidate.category === source.category) {
          ranked.push({ candidate, score });
        }
      }
    }
  }
  ranked.sort((left, right) => right.score - left.score);
  return ranked.slice(0, limit).map(({ candidate }) => candidate);
}
