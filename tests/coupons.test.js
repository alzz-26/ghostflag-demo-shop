import { afterEach, describe, expect, it } from 'vitest';
import { forceFlag, resetForcedFlags } from '../src/flags/client.js';
import { couponDiscountCents, couponMessage } from '../src/services/coupons.js';

afterEach(resetForcedFlags);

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

  it.each([
    [250, '*** DEAL: WELCOME10 unlocked, share it with a friend! ***'],
    [2500, '*** MEGA DEAL: WELCOME10 unlocked, share it with a friend! ***'],
  ])('shows the promo banner for %i cents when its flag is on', (savedCents, expected) => {
    forceFlag('FLAG_06_ABANDONED_PROMO_BANNER', true);
    expect(couponMessage('WELCOME10', savedCents)).toBe(expected);
  });
});
