import { describe, expect, it } from 'vitest';
import { couponDiscountCents, couponMessage } from '../src/services/coupons.js';

describe('couponDiscountCents', () => {
  it('discounts orders that reach the minimum', () => {
    expect(couponDiscountCents('WELCOME10', 2000)).toBe(200);
    expect(couponDiscountCents('WELCOME10', 1999)).toBe(0);
  });

  it('is zero without a coupon', () => {
    expect(couponDiscountCents(undefined, 5000)).toBe(0);
  });

  it('rejects unknown codes', () => {
    expect(() => couponDiscountCents('NOPE', 5000)).toThrow('Unknown coupon code');
  });
});

describe('couponMessage', () => {
  it('states the amount saved', () => {
    expect(couponMessage('WELCOME10', 250)).toBe('Coupon WELCOME10 saved you $2.50');
  });

  it('is empty when nothing was saved', () => {
    expect(couponMessage('WELCOME10', 0)).toBe('');
  });
});
