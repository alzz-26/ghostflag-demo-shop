/** All amounts in this service are integer cents. */
export function percentOf(cents, percent) {
  return Math.round((cents * percent) / 100);
}

export function sumBy(items, select) {
  return items.reduce((total, item) => total + select(item), 0);
}

export function formatCents(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}
