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

const LEGACY_CATEGORY_PERCENT = new Map([
  ['kitchen', 4],
  ['office', 6],
]);
const LEGACY_DOZEN = 12;

function tierPercent(quantity, customer) {
  const tier = QUANTITY_TIERS.find(({ minQuantity }) => quantity >= minQuantity);
  const basePercent = tier?.percentOff ?? 0;
  return customer.wholesale ? basePercent + WHOLESALE_BONUS_PERCENT : basePercent;
}

function legacyWholesaleDiscount(grossCents, category) {
  return percentOf(grossCents, LEGACY_CATEGORY_PERCENT.get(category) ?? 0);
}

function legacyDozenDiscount(line) {
  return Math.floor(line.quantity / LEGACY_DOZEN) * line.unitPriceCents;
}

export function priceLines(lines, customer) {
  const priced = [];
  for (const line of lines) {
    const grossCents = line.unitPriceCents * line.quantity;
    let discountCents = 0;
    if (line.discountable) {
      if (isEnabled('FLAG_02_TIERED_PRICING')) {
        discountCents = percentOf(grossCents, tierPercent(line.quantity, customer));
      } else {
        const wholesaleCents = legacyWholesaleDiscount(grossCents, line.category);
        if (customer.wholesale) {
          discountCents = wholesaleCents;
        } else if (line.quantity >= LEGACY_DOZEN) {
          discountCents = legacyDozenDiscount(line);
        }
      }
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
