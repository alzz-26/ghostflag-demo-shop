import { afterEach, describe, expect, it } from 'vitest';
import { resetForcedFlags } from '../src/flags/client.js';
import { loyaltyPointsForOrder } from '../src/services/loyalty.js';

describe('loyaltyPointsForOrder', () => {
  afterEach(() => {
    resetForcedFlags();
  });

  it('returns zero for non-positive subtotals', () => {
    expect(loyaltyPointsForOrder({ subtotalCents: 0, tier: 'gold' })).toBe(0);
  });

  it('applies tier multipliers and birthday bonus', () => {
    expect(loyaltyPointsForOrder({ subtotalCents: 5000, tier: 'standard' })).toBe(50);
    expect(loyaltyPointsForOrder({ subtotalCents: 5000, tier: 'silver' })).toBe(100);
    expect(loyaltyPointsForOrder({ subtotalCents: 5000, tier: 'gold', isBirthdayMonth: true })).toBe(200);
  });
});
