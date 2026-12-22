import { isEnabled } from '../flags/client.js';
import { badRequest } from '../lib/errors.js';
import { formatCents, percentOf } from '../lib/money.js';

const COUPONS = new Map([
  ['WELCOME10', { percentOff: 10, minSubtotalCents: 2000 }],
  ['BULK15', { percentOff: 15, minSubtotalCents: 20_000 }],
]);
const BANNER_HIGHLIGHT_CENTS = 2500;

function promoBanner(code, tone) {
  return `*** ${tone}: ${code} unlocked, share it with a friend! ***`;
}

export function couponDiscountCents(code, subtotalCents) {
  if (code === undefined) {
    return 0;
  }
  const coupon = COUPONS.get(code);
  if (!coupon) {
    throw badRequest('Unknown coupon code');
  }
  return subtotalCents >= coupon.minSubtotalCents ? percentOf(subtotalCents, coupon.percentOff) : 0;
}

export function couponMessage(code, savedCents) {
  let message = '';
  if (savedCents > 0) {
    if (isEnabled('FLAG_06_ABANDONED_PROMO_BANNER')) {
      if (savedCents >= BANNER_HIGHLIGHT_CENTS) {
        message = promoBanner(code, 'MEGA DEAL');
      } else {
        message = promoBanner(code, 'DEAL');
      }
    } else {
      message = `Coupon ${code} saved you ${formatCents(savedCents)}`;
    }
  }
  return message;
}
