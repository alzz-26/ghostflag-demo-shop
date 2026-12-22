import { isEnabled } from '../flags/client.js';

const THEME_FLAGS = new Map([['dynamic', 'FLAG_12_DYNAMIC_THEME']]);
const DAY_STARTS = 7;
const DAY_ENDS = 19;

/** Picks the storefront theme for a preference and hour of day (0..23). */
export function resolveTheme(preference, hour) {
  const themeKey = THEME_FLAGS.get(preference);
  if (themeKey && isEnabled(themeKey)) {
    const isDaytime = hour >= DAY_STARTS && hour < DAY_ENDS;
    return { name: preference, palette: isDaytime ? 'light' : 'dark' };
  }
  return { name: 'classic', palette: 'light' };
}
