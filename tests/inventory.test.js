import { afterEach, describe, expect, it } from 'vitest';
import { forceFlag, resetForcedFlags } from '../src/flags/client.js';
import { createStock, reserveStock } from '../src/services/inventory.js';

afterEach(resetForcedFlags);

const mugs = { productId: 'mug-classic', quantity: 2 };
const tooManyGrinders = { productId: 'grinder-hand', quantity: 9 };

describe('reserveStock', () => {
  it('takes the reserved quantities', () => {
    const stock = createStock();
    expect(reserveStock(stock, [mugs])).toEqual({ backordered: [] });
    expect(stock.get('mug-classic')).toBe(38);
  });

  it('reserves all lines or none', () => {
    const stock = createStock();
    expect(() => reserveStock(stock, [mugs, tooManyGrinders])).toThrow(
      'Insufficient stock: grinder-hand',
    );
    expect(stock).toEqual(createStock());
  });

  it('backorders short lines with FLAG_05_INVENTORY_RESERVATIONS off', () => {
    forceFlag('FLAG_05_INVENTORY_RESERVATIONS', false);
    const stock = createStock();
    const expected = { backordered: ['grinder-hand'] };

    expect(reserveStock(stock, [mugs, tooManyGrinders])).toEqual(expected);
    expect(stock.get('mug-classic')).toBe(38);
    expect(stock.get('grinder-hand')).toBe(0);

    expect(reserveStock(stock, [tooManyGrinders])).toEqual(expected);
    expect(stock.get('grinder-hand')).toBe(0);
  });
});
