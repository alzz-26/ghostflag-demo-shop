import { randomUUID } from 'node:crypto';
import { findCustomer } from '../data/customers.js';
import { findProduct } from '../data/products.js';
import { badRequest } from '../lib/errors.js';
import { sumBy } from '../lib/money.js';
import { couponDiscountCents, couponMessage } from './coupons.js';
import { reserveStock } from './inventory.js';
import { buildOrderConfirmation, invoiceTotalCents } from './notifications.js';
import { authorizePayment } from './payments.js';
import { loyaltyDiscountCents, priceLines } from './pricing.js';
import { estimateDeliveryDays, quoteShipping } from './shipping.js';

const MAX_LINE_QUANTITY = 500;

/** Lists the screens a customer walks through to complete the order. */
export function planCheckoutSteps(lines, customer) {
  const steps = ['cart'];
  if (lines.length > 0) {
    if (!customer.hasSavedAddress) {
      steps.push('address');
    }
    steps.push('review');
    steps.push('payment');
  }
  return steps;
}

/** Validates requested items and merges repeated products into one line. */
export function resolveLines(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw badRequest('items must be a non-empty array');
  }
  const quantities = new Map();
  for (const item of items) {
    const product = findProduct(item?.productId);
    const quantity = (quantities.get(product) ?? 0) + item.quantity;
    const isValid = Number.isInteger(item.quantity) && item.quantity > 0;
    if (!isValid || quantity > MAX_LINE_QUANTITY) {
      throw badRequest(`quantity must be an integer between 1 and ${MAX_LINE_QUANTITY}`);
    }
    quantities.set(product, quantity);
  }
  return Array.from(quantities, ([product, quantity]) => ({
    productId: product.id,
    category: product.category,
    discountable: product.discountable,
    unitPriceCents: product.priceCents,
    weightGrams: product.weightGrams,
    quantity,
  }));
}

/**
 * Prices the cart, authorizes payment, then reserves stock. Authorization has
 * no side effects here, so a failed reservation leaves nothing to undo.
 */
export function placeOrder(stock, request) {
  const { items, customerId, country, express = false, couponCode, paymentToken } = request;
  const customer = findCustomer(customerId);
  const lines = priceLines(resolveLines(items), customer);
  const subtotalCents = sumBy(lines, (line) => line.netCents);
  const couponCents = couponDiscountCents(couponCode, subtotalCents);
  const discountCents = couponCents + loyaltyDiscountCents(subtotalCents, customer);
  const weightGrams = sumBy(lines, (line) => line.weightGrams * line.quantity);
  const shippingCents = quoteShipping({ country, weightGrams, express });
  const totalCents = invoiceTotalCents({ lines, discountCents, shippingCents });

  const payment = authorizePayment({ amountCents: totalCents, paymentToken });
  const { backordered } = reserveStock(stock, lines);

  const order = {
    id: randomUUID(),
    customerId: customer.id,
    lines,
    subtotalCents,
    discountCents,
    shippingCents,
    totalCents,
    backordered,
    paymentId: payment.id,
    deliveryDays: estimateDeliveryDays({ country, express }),
    steps: planCheckoutSteps(lines, customer),
    couponMessage: couponMessage(couponCode, couponCents),
  };
  return { ...order, confirmation: buildOrderConfirmation(order, customer) };
}
