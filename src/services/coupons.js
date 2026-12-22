import { badRequest } from '../lib/errors.js';
import { formatCents, percentOf } from '../lib/money.js';

const COUPONS = new Map([
  ['WELCOME10', { percentOff: 10, minSubtotalCents: 2000 }],
  ['BULK15', { percentOff: 15, minSubtotalCents: 20_000 }],
]);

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
    message = `Coupon ${code} saved you ${formatCents(savedCents)}`;
  }
  return message;
}
