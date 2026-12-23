import { describe, expect, it } from 'vitest';
import { giftWrapFeeCents } from '../src/services/gift-wrap.js';

describe('giftWrapFeeCents', () => {
  it('returns zero when gift wrap is not requested', () => {
    expect(giftWrapFeeCents({ requested: false, subtotalCents: 2000, style: 'standard' })).toBe(0);
  });

  it('offers free gift wrap on orders of $75 or more', () => {
    expect(giftWrapFeeCents({ requested: true, subtotalCents: 7500, style: 'premium' })).toBe(0);
  });

  it('charges tiered rates below the free threshold', () => {
    expect(giftWrapFeeCents({ requested: true, subtotalCents: 3000, style: 'standard' })).toBe(299);
    expect(giftWrapFeeCents({ requested: true, subtotalCents: 3000, style: 'premium' })).toBe(499);
  });
});
