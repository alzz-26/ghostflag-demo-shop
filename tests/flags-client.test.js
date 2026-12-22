import { afterEach, describe, expect, it, vi } from 'vitest';
import { forceFlag, isEnabled, resetForcedFlags } from '../src/flags/client.js';

afterEach(resetForcedFlags);

describe('isEnabled', () => {
  it('treats unknown flags as off', () => {
    expect(isEnabled('FLAG_99_UNKNOWN')).toBe(false);
  });

  it('uses the rollout of the current environment', () => {
    expect(isEnabled('FLAG_09_STAGING_MISMATCH')).toBe(true);
    vi.stubEnv('APP_ENV', 'staging');
    expect(isEnabled('FLAG_09_STAGING_MISMATCH')).toBe(false);
  });

  it('is on for overridden segments whatever the rollout', () => {
    vi.stubEnv('APP_ENV', 'unlisted-environment');
    expect(isEnabled('FLAG_11_BETA_OVERRIDE_PRICING', { segment: 'beta-testers' })).toBe(true);
    expect(isEnabled('FLAG_11_BETA_OVERRIDE_PRICING', { segment: 'public' })).toBe(false);
  });

  it('returns forced values until they are reset', () => {
    forceFlag('FLAG_09_STAGING_MISMATCH', false);
    expect(isEnabled('FLAG_09_STAGING_MISMATCH')).toBe(false);
    resetForcedFlags();
    expect(isEnabled('FLAG_09_STAGING_MISMATCH')).toBe(true);
  });
});
