import { isEnabled } from '../flags/client.js';
import { percentOf } from '../lib/money.js';

const QUANTITY_TIERS = [
  { minQuantity: 50, percentOff: 15 },
  { minQuantity: 20, percentOff: 10 },
  { minQuantity: 10, percentOff: 5 },
];
const WHOLESALE_BONUS_PERCENT = 5;
const LOYALTY_POINTS_REQUIRED = 1000;
const LOYALTY_PERCENT = 3;

function tierPercent(quantity, customer) {
  const tier = QUANTITY_TIERS.find(({ minQuantity }) => quantity >= minQuantity);
  const basePercent = tier?.percentOff ?? 0;
  return customer.wholesale ? basePercent + WHOLESALE_BONUS_PERCENT : basePercent;
}

export function priceLines(lines, customer) {
  const priced = [];
  for (const line of lines) {
    const grossCents = line.unitPriceCents * line.quantity;
    let discountCents = 0;
    if (line.discountable) {
      discountCents = percentOf(grossCents, tierPercent(line.quantity, customer));
    }
    priced.push({ ...line, grossCents, discountCents, netCents: grossCents - discountCents });
  }
  return priced;
}

export function loyaltyDiscountCents(subtotalCents, customer) {
  const context = { userId: customer.id, segment: customer.segment };
  if (isEnabled('FLAG_11_BETA_OVERRIDE_PRICING', context)) {
    const qualifies = customer.loyaltyPoints >= LOYALTY_POINTS_REQUIRED;
    return qualifies ? percentOf(subtotalCents, LOYALTY_PERCENT) : 0;
  }
  return 0;
}
