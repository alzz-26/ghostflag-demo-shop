import { products } from '../data/products.js';
import { isEnabled } from '../flags/client.js';
import { conflict } from '../lib/errors.js';

export function createStock() {
  return new Map(products.map((product) => [product.id, product.stock]));
}

function assertAvailable(stock, lines) {
  const missing = lines.filter((line) => stock.get(line.productId) < line.quantity);
  if (missing.length > 0) {
    const productIds = missing.map((line) => line.productId).join(', ');
    throw conflict(`Insufficient stock: ${productIds}`);
  }
}

function takeStock(stock, { productId, quantity }) {
  stock.set(productId, stock.get(productId) - quantity);
}

function legacyDrainStock(stock, { productId }) {
  stock.set(productId, 0);
}

/** Mutates `stock`; returns the product ids that could not be fully supplied. */
export function reserveStock(stock, lines) {
  const backordered = [];
  if (isEnabled('FLAG_05_INVENTORY_RESERVATIONS')) {
    assertAvailable(stock, lines);
    for (const line of lines) {
      takeStock(stock, line);
    }
  } else {
    for (const line of lines) {
      const available = stock.get(line.productId);
      if (available >= line.quantity) {
        takeStock(stock, line);
      } else {
        backordered.push(line.productId);
        if (available > 0) {
          legacyDrainStock(stock, line);
        }
      }
    }
  }
  return { backordered };
}
