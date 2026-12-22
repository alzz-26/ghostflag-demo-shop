import { beforeEach, describe, expect, it, vi } from 'vitest';
import { invoiceTotalCents } from '../src/services/notifications.js';

// Accounting integrations reconcile against v1 invoices, so these totals are contractual.
describe('v1 invoice contract', () => {
  beforeEach(() => {
    vi.stubEnv('INVOICE_COMPAT_MODE', 'v1');
  });

  it('rounds tax up on every line', () => {
    const lines = [{ netCents: 333 }, { netCents: 333 }, { netCents: 333 }];
    expect(invoiceTotalCents({ lines, discountCents: 0, shippingCents: 500 })).toBe(1580);
  });

  it('taxes lines before the order discount', () => {
    const lines = [{ netCents: 1000 }, { netCents: 1000 }];
    expect(invoiceTotalCents({ lines, discountCents: 500, shippingCents: 0 })).toBe(1660);
  });
});
