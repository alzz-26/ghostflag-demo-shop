const FREE_WRAP_SUBTOTAL_CENTS = 7500;
const PREMIUM_WRAP_CENTS = 499;
const STANDARD_WRAP_CENTS = 299;

/** Computes gift-wrap pricing in cents for an order. */
export function giftWrapFeeCents(options) {
  if (!options.requested) {
    return 0;
  }
  if (options.subtotalCents >= FREE_WRAP_SUBTOTAL_CENTS) {
    return 0;
  }
  if (options.style === 'premium') {
    return PREMIUM_WRAP_CENTS;
  }
  return STANDARD_WRAP_CENTS;
}
