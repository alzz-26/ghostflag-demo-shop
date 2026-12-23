import { describe, expect, it } from 'vitest';
import { formatOrderNote } from '../src/services/order-notes.js';

describe('formatOrderNote', () => {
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
});
