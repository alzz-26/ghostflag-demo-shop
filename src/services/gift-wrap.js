import { isEnabled } from '../flags/client.js';

const FREE_WRAP_SUBTOTAL_CENTS = 7500;
const PREMIUM_WRAP_CENTS = 499;
const STANDARD_WRAP_CENTS = 299;
const LEGACY_FLAT_WRAP_CENTS = 599;

function legacyGiftWrapFeeCents(options) {
  if (!options.requested) {
    return 0;
  }
  if (options.includeCard) {
    return LEGACY_FLAT_WRAP_CENTS + 100;
  }
  return LEGACY_FLAT_WRAP_CENTS;
}

/** Computes gift-wrap pricing in cents for an order. */
export function giftWrapFeeCents(options) {
  if (!options.requested) {
    return 0;
  }
  if (isEnabled('FLAG_13_GIFT_WRAP')) {
    if (options.subtotalCents >= FREE_WRAP_SUBTOTAL_CENTS) {
      return 0;
    }
    if (options.style === 'premium') {
      return PREMIUM_WRAP_CENTS;
    }
    return STANDARD_WRAP_CENTS;
  }
  return legacyGiftWrapFeeCents(options);
}
