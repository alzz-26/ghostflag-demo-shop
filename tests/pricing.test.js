import { afterEach, describe, expect, it } from 'vitest';
import { findCustomer } from '../src/data/customers.js';
import { forceFlag, resetForcedFlags } from '../src/flags/client.js';
import { loyaltyDiscountCents, priceLines } from '../src/services/pricing.js';

afterEach(resetForcedFlags);

const retail = findCustomer('cust-ada');
const wholesale = findCustomer('cust-bulk');

function discountFor(customer, line) {
  const [priced] = priceLines([{ discountable: true, ...line }], customer);
  expect(priced.netCents).toBe(priced.grossCents - priced.discountCents);
  return priced.discountCents;
}

describe('priceLines', () => {
  it.each([
    [9, 0],
    [10, 500],
    [20, 2000],
    [50, 7500],
  ])('discounts %i units by %i cents', (quantity, expected) => {
    expect(discountFor(retail, { unitPriceCents: 1000, quantity })).toBe(expected);
  });

  it('adds the wholesale bonus to the tier', () => {
    expect(discountFor(wholesale, { unitPriceCents: 1000, quantity: 1 })).toBe(50);
    expect(discountFor(wholesale, { unitPriceCents: 1000, quantity: 10 })).toBe(1000);
  });

  it('never discounts excluded products', () => {
    const line = { unitPriceCents: 5000, quantity: 50, discountable: false };
    expect(discountFor(wholesale, line)).toBe(0);
  });

  it.each([
    ['wholesale office', wholesale, 'office', 10, 600],
    ['wholesale uncategorised', wholesale, 'other', 10, 0],
    ['retail below a dozen', retail, 'kitchen', 11, 0],
    ['retail two dozen', retail, 'kitchen', 24, 2000],
  ])(
    'applies legacy category pricing: %s',
    (_label, customer, category, quantity, expected) => {
      forceFlag('FLAG_02_TIERED_PRICING', false);
      expect(discountFor(customer, { category, unitPriceCents: 1000, quantity })).toBe(expected);
    },
  );
});

describe('loyaltyDiscountCents', () => {
  it('rewards customers with enough points', () => {
    expect(loyaltyDiscountCents(10_000, retail)).toBe(300);
    expect(loyaltyDiscountCents(10_000, wholesale)).toBe(0);
  });

  it('gives nothing while the programme is off', () => {
    forceFlag('FLAG_11_BETA_OVERRIDE_PRICING', false);
    expect(loyaltyDiscountCents(10_000, retail)).toBe(0);
  });
});
