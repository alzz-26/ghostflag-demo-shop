import { isEnabled } from '../flags/client.js';

const TIER_MULTIPLIERS = new Map([
  ['gold', 3],
  ['silver', 2],
]);

function legacyPointsForOrder(subtotalCents) {
  if (subtotalCents <= 0) {
    return 0;
  }
  return Math.floor(subtotalCents / 100);
}

/** Calculates loyalty points earned on an order subtotal. */
export function loyaltyPointsForOrder({ subtotalCents, tier = 'standard', isBirthdayMonth = false }) {
  if (subtotalCents <= 0) {
    return 0;
  }
  const basePoints = Math.floor(subtotalCents / 100);
  if (isEnabled('FLAG_14_LOYALTY_PERKS')) {
    const multiplier = TIER_MULTIPLIERS.get(tier) ?? 1;
    const bonus = isBirthdayMonth ? 50 : 0;
    return basePoints * multiplier + bonus;
  }
  return legacyPointsForOrder(subtotalCents);
}
