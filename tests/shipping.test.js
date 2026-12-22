import { afterEach, describe, expect, it, vi } from 'vitest';
import { forceFlag, resetForcedFlags } from '../src/flags/client.js';
import { estimateDeliveryDays, quoteShipping } from '../src/services/shipping.js';

afterEach(resetForcedFlags);

describe('quoteShipping', () => {
  it.each([
    ['US', 3500, false, 980],
    ['US', 3500, true, 1880],
    ['DE', 800, false, 2400],
    ['US', 0, true, 0],
  ])('quotes %s, %i g, express %s at %i cents', (country, weightGrams, express, expected) => {
    expect(quoteShipping({ country, weightGrams, express })).toBe(expected);
  });

  it.each([undefined, 'ZZ', 'constructor'])('rejects %j as a country', (country) => {
    expect(() => quoteShipping({ country, weightGrams: 100, express: false })).toThrow(
      'Unsupported country',
    );
  });

  it.each([
    ['US', 2000, 799],
    ['US', 8000, 1249],
    ['CA', 2000, 3099],
  ])('quotes the legacy flat rate to %s for %i g', (country, weightGrams, expected) => {
    forceFlag('FLAG_03_ZONE_SHIPPING', false);
    expect(quoteShipping({ country, weightGrams, express: false })).toBe(expected);
  });
});

describe('estimateDeliveryDays', () => {
  it('uses the zone estimate', () => {
    expect(estimateDeliveryDays({ country: 'US', express: false })).toBe(3);
    expect(estimateDeliveryDays({ country: 'US', express: true })).toBe(1);
  });

  it('falls back to a fixed estimate in staging', () => {
    vi.stubEnv('APP_ENV', 'staging');
    expect(estimateDeliveryDays({ country: 'US', express: true })).toBe(10);
  });
});
