const MAX_NOTE_LENGTH = 160;

/** Formats an optional customer delivery note with gift-tag support. */
export function formatOrderNote({ note, isGift = false }) {
  if (!note) {
    return '';
  }
  const cleaned = String(note).trim();
  if (cleaned === '') {
    return '';
  }
  const prefix = isGift ? '[Gift] ' : '';
  const available = MAX_NOTE_LENGTH - prefix.length;
  return `${prefix}${cleaned.slice(0, available)}`;
}
