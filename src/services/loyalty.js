const TIER_MULTIPLIERS = new Map([
  ['gold', 3],
  ['silver', 2],
]);

/** Calculates loyalty points earned on an order subtotal. */
export function loyaltyPointsForOrder({ subtotalCents, tier = 'standard', isBirthdayMonth = false }) {
  if (subtotalCents <= 0) {
    return 0;
  }
  const basePoints = Math.floor(subtotalCents / 100);
  const multiplier = TIER_MULTIPLIERS.get(tier) ?? 1;
  const bonus = isBirthdayMonth ? 50 : 0;
  return basePoints * multiplier + bonus;
}
