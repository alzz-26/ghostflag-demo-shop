import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const registryUrl = new URL('../../flags.json', import.meta.url);
const registry = JSON.parse(readFileSync(registryUrl, 'utf8'));
const flagsById = new Map(registry.map((flag) => [flag.id, flag]));
const forcedValues = new Map();

/** Maps a flag and user to a stable bucket in the range 0..99. */
function rolloutBucket(flagId, userId) {
  const digest = createHash('sha256').update(`${flagId}:${userId}`).digest();
  return digest.readUInt32BE(0) % 100;
}

/**
 * Evaluates a flag for the environment named by APP_ENV (default: prod).
 *
 * Unknown flags are off. Callers pinned to the v1 API contract
 * (`compatMode: 'v1'`) never receive flagged behaviour.
 *
 * @param {string} flagId
 * @param {{ userId?: string, segment?: string, compatMode?: string }} [context]
 * @returns {boolean}
 */
export function isEnabled(flagId, context = {}) {
  if (context.compatMode === 'v1') {
    return false;
  }
  if (forcedValues.has(flagId)) {
    return forcedValues.get(flagId);
  }
  const flag = flagsById.get(flagId);
  if (!flag) {
    return false;
  }
  if (flag.overrides.includes(context.segment)) {
    return true;
  }
  const rolloutPercent = flag.environments[process.env.APP_ENV ?? 'prod'] ?? 0;
  return rolloutBucket(flagId, context.userId ?? 'anonymous') < rolloutPercent;
}

/** Pins a flag to a value for the current process. Intended for tests. */
export function forceFlag(flagId, value) {
  forcedValues.set(flagId, value);
}

export function resetForcedFlags() {
  forcedValues.clear();
}
