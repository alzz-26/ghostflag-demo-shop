import { afterEach, describe, expect, it } from 'vitest';
import { forceFlag, resetForcedFlags } from '../src/flags/client.js';
import { authorizePayment } from '../src/services/payments.js';

afterEach(resetForcedFlags);

describe('authorizePayment', () => {
  it('authorizes a valid token', () => {
    expect(authorizePayment({ amountCents: 1500, paymentToken: 'tok_demo' })).toEqual({
      id: expect.any(String),
      amountCents: 1500,
      status: 'authorized',
    });
  });

  it.each([undefined, 42, 'demo', 'tok_'])('refuses %j as a token', (paymentToken) => {
    expect(() => authorizePayment({ amountCents: 1500, paymentToken })).toThrow(
      'A valid payment token is required',
    );
  });

  it('stops all payments when switched off', () => {
    forceFlag('FLAG_08_PAYMENT_KILL_SWITCH', false);
    expect(() => authorizePayment({ amountCents: 1500, paymentToken: 'tok_demo' })).toThrow(
      'Payments are temporarily disabled',
    );
  });
});
