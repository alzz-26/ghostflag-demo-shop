import { describe, expect, it } from 'vitest';
import { buildOrderConfirmation, invoiceTotalCents } from '../src/services/notifications.js';

describe('invoiceTotalCents', () => {
  it('taxes the discounted order total once', () => {
    const lines = [{ netCents: 333 }, { netCents: 333 }, { netCents: 333 }];
    expect(invoiceTotalCents({ lines, discountCents: 0, shippingCents: 500 })).toBe(1579);
    expect(invoiceTotalCents({ lines, discountCents: 99, shippingCents: 500 })).toBe(1472);
  });

  it('charges only shipping when the order is free', () => {
    const lines = [{ netCents: 100 }];
    expect(invoiceTotalCents({ lines, discountCents: 100, shippingCents: 500 })).toBe(500);
  });
});

describe('buildOrderConfirmation', () => {
  const customer = { name: 'Ada' };
  const order = {
    id: 'order-1',
    lines: [{ quantity: 2 }, { quantity: 1 }],
    totalCents: 1579,
    deliveryDays: 3,
    couponMessage: '',
    backordered: [],
  };

  it('summarises the order', () => {
    expect(buildOrderConfirmation(order, customer)).toEqual({
      subject: 'Order order-1 confirmed',
      body: [
        'Hi Ada, we received your order of 3 item(s).',
        'Invoice total: $15.79',
        'Estimated delivery: 3 days',
      ],
    });
  });

  it('mentions coupons and backorders when present', () => {
    const detailed = { ...order, couponMessage: 'You saved $1.00', backordered: ['desk-lamp'] };
    const { body } = buildOrderConfirmation(detailed, customer);
    expect(body.slice(3)).toEqual(['You saved $1.00', 'On backorder: desk-lamp']);
  });
});
