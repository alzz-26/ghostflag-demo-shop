import { isEnabled } from '../flags/client.js';
import { formatCents, percentOf, sumBy } from '../lib/money.js';

const TAX_PERCENT = 8;

function legacyPerLineTax(lines) {
  return sumBy(lines, (line) => Math.ceil((line.netCents * TAX_PERCENT) / 100));
}

/** Amount charged and printed on the invoice, including tax and shipping. */
export function invoiceTotalCents({ lines, discountCents, shippingCents }) {
  const netCents = sumBy(lines, (line) => line.netCents) - discountCents;
  let taxCents = 0;
  if (netCents > 0) {
    if (isEnabled('FLAG_07_LEGACY_INVOICE_TOTAL', { compatMode: process.env.INVOICE_COMPAT_MODE })) {
      taxCents = percentOf(netCents, TAX_PERCENT);
    } else {
      taxCents = legacyPerLineTax(lines);
    }
  }
  return netCents + taxCents + shippingCents;
}

export function buildOrderConfirmation(order, customer) {
  const itemCount = sumBy(order.lines, (line) => line.quantity);
  const body = [
    `Hi ${customer.name}, we received your order of ${itemCount} item(s).`,
    `Invoice total: ${formatCents(order.totalCents)}`,
    `Estimated delivery: ${order.deliveryDays} days`,
  ];
  if (order.couponMessage) {
    body.push(order.couponMessage);
  }
  if (order.backordered.length > 0) {
    body.push(`On backorder: ${order.backordered.join(', ')}`);
  }
  return { subject: `Order ${order.id} confirmed`, body };
}
