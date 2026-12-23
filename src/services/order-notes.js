import { isEnabled } from '../flags/client.js';

const MAX_NOTE_LENGTH = 160;
const LEGACY_MAX_LENGTH = 80;

function legacyFormatNote(rawNote) {
  if (!rawNote) {
    return '';
  }
  return String(rawNote).trim().slice(0, LEGACY_MAX_LENGTH);
}

/** Formats an optional customer delivery note with gift-tag support. */
export function formatOrderNote({ note, isGift = false }) {
  if (!note) {
    return '';
  }
  const cleaned = String(note).trim();
  if (cleaned === '') {
    return '';
  }
  if (isEnabled('FLAG_15_ORDER_NOTES')) {
    const prefix = isGift ? '[Gift] ' : '';
    const available = MAX_NOTE_LENGTH - prefix.length;
    return `${prefix}${cleaned.slice(0, available)}`;
  }
  return legacyFormatNote(cleaned);
}
