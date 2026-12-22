import { describe, expect, it } from 'vitest';
import { findCustomer } from '../src/data/customers.js';
import { placeOrder, planCheckoutSteps, resolveLines } from '../src/services/checkout.js';
import { createStock } from '../src/services/inventory.js';

const guest = findCustomer('guest');
const ada = findCustomer('cust-ada');
const mugs = resolveLines([{ productId: 'mug-classic', quantity: 2 }]);

describe('planCheckoutSteps', () => {
  it('skips the address step when one is saved', () => {
    expect(planCheckoutSteps(mugs, ada)).toEqual(['cart', 'review', 'payment']);
    expect(planCheckoutSteps(mugs, guest)).toEqual(['cart', 'address', 'review', 'payment']);
  });

  it('stays on the cart when it is empty', () => {
    expect(planCheckoutSteps([], guest)).toEqual(['cart']);
  });
});

describe('resolveLines', () => {
  it('merges repeated products', () => {
    const lines = resolveLines([
      { productId: 'mug-classic', quantity: 1 },
      { productId: 'desk-lamp', quantity: 1 },
      { productId: 'mug-classic', quantity: 3 },
    ]);
    expect(lines.map(({ productId, quantity }) => [productId, quantity])).toEqual([
      ['mug-classic', 4],
      ['desk-lamp', 1],
    ]);
  });

  it.each([undefined, [], 'mug-classic'])('rejects %j as an item list', (items) => {
    expect(() => resolveLines(items)).toThrow('items must be a non-empty array');
  });

  it.each([0, -1, 1.5, '2', undefined, 501])('rejects a quantity of %j', (quantity) => {
    expect(() => resolveLines([{ productId: 'mug-classic', quantity }])).toThrow(
      'quantity must be an integer between 1 and 500',
    );
  });

  it('rejects unknown products', () => {
    expect(() => resolveLines([null])).toThrow('Unknown product');
  });
});

describe('placeOrder', () => {
  const request = {
    items: [
      { productId: 'mug-classic', quantity: 10 },
      { productId: 'gift-card', quantity: 1 },
    ],
    customerId: 'cust-ada',
    country: 'US',
    couponCode: 'WELCOME10',
    paymentToken: 'tok_demo',
  };

  it('prices, charges and reserves the order', () => {
    const stock = createStock();
    const order = placeOrder(stock, request);

    expect(order).toMatchObject({
      customerId: 'cust-ada',
      subtotalCents: 16_875,
      discountCents: 2194,
      shippingCents: 980,
      totalCents: 16_835,
      backordered: [],
      deliveryDays: 3,
      steps: ['cart', 'review', 'payment'],
    });
    expect(order.confirmation.body).toContain('Invoice total: $168.35');
    expect(stock.get('mug-classic')).toBe(30);
    expect(stock.get('gift-card')).toBe(999);
  });

  it('leaves stock untouched when payment is refused', () => {
    const stock = createStock();
    expect(() => placeOrder(stock, { ...request, paymentToken: undefined })).toThrow(
      'A valid payment token is required',
    );
    expect(stock).toEqual(createStock());
  });
});
