import { randomUUID } from 'node:crypto';
import { isEnabled } from '../flags/client.js';
import { paymentRequired, unavailable } from '../lib/errors.js';

const TOKEN_PATTERN = /^tok_\w+$/;

/** Simulated gateway call. Payments stop as soon as the switch is turned off. */
export function authorizePayment({ amountCents, paymentToken }) {
  if (!isEnabled('FLAG_08_PAYMENT_KILL_SWITCH')) {
    throw unavailable('Payments are temporarily disabled');
  }
  if (typeof paymentToken !== 'string' || !TOKEN_PATTERN.test(paymentToken)) {
    throw paymentRequired('A valid payment token is required');
  }
  return { id: randomUUID(), amountCents, status: 'authorized' };
}
