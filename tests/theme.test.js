import { afterEach, describe, expect, it } from 'vitest';
import { forceFlag, resetForcedFlags } from '../src/flags/client.js';
import { resolveTheme } from '../src/services/theme.js';

afterEach(resetForcedFlags);

describe('resolveTheme', () => {
  it.each([
    [6, 'dark'],
    [7, 'light'],
    [18, 'light'],
    [19, 'dark'],
  ])('at hour %i uses the %s dynamic palette', (hour, palette) => {
    expect(resolveTheme('dynamic', hour)).toEqual({ name: 'dynamic', palette });
  });

  it('defaults to the classic theme', () => {
    expect(resolveTheme('classic', 22)).toEqual({ name: 'classic', palette: 'light' });
  });

  it('falls back to classic when the theme is switched off', () => {
    forceFlag('FLAG_12_DYNAMIC_THEME', false);
    expect(resolveTheme('dynamic', 22)).toEqual({ name: 'classic', palette: 'light' });
  });
});
