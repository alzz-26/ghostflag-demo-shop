import { afterEach, describe, expect, it } from 'vitest';
import { forceFlag, resetForcedFlags } from '../src/flags/client.js';
import { formatOrderNote } from '../src/services/order-notes.js';

describe('formatOrderNote', () => {
  afterEach(() => {
    resetForcedFlags();
  });

  it('returns empty string for blank or missing notes', () => {
    expect(formatOrderNote({ note: '' })).toBe('');
    expect(formatOrderNote({ note: '   ' })).toBe('');
  });

  it('formats standard and gift notes up to 160 characters', () => {
    expect(formatOrderNote({ note: '  Leave at front porch  ' })).toBe('Leave at front porch');
    expect(formatOrderNote({ note: 'Happy birthday!', isGift: true })).toBe('[Gift] Happy birthday!');
    const longText = 'a'.repeat(200);
    expect(formatOrderNote({ note: longText, isGift: true })).toHaveLength(160);
  });

  it('truncates to 80 characters without gift prefix when FLAG_15_ORDER_NOTES is off', () => {
    forceFlag('FLAG_15_ORDER_NOTES', false);
    const longText = 'b'.repeat(120);
    expect(formatOrderNote({ note: longText, isGift: true })).toBe('b'.repeat(80));
  });
});
