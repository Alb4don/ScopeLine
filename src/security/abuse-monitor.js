const WINDOW_MS = 30000;
const RESTRICTION_MS = 30000;
const THRESHOLD = 6;
const WEIGHTS = Object.freeze({ malformed: 1, payload: 3 });

const bucketLength = (length) => {
  if (length <= 48) return '1-48';
  if (length <= 120) return '49-120';
  if (length <= 512) return '121-512';
  return 'over-512';
};

const isRepeat = (result, previousReason) =>
  result.severity === 'malformed' && result.reason === previousReason;

export const createAbuseMonitor = ({ onEvent }) => {
  let strikes = [];
  let previousReason = null;
  let restrictedUntil = 0;

  const isRestricted = (now) => now < restrictedUntil;
  const remaining = (now) => Math.max(0, restrictedUntil - now);

  const score = (now) => {
    strikes = strikes.filter((strike) => now - strike.at < WINDOW_MS);
    return strikes.reduce((total, strike) => total + strike.weight, 0);
  };

  const restrict = (now) => {
    restrictedUntil = now + RESTRICTION_MS;
    strikes = [];
    onEvent('input-restricted', { durationMs: RESTRICTION_MS });
  };

  const observe = (result, length, now) => {
    if (result.status !== 'invalid') {
      previousReason = null;
      return;
    }
    if (isRepeat(result, previousReason)) return;
    previousReason = result.reason;
    strikes.push({ at: now, weight: WEIGHTS[result.severity] });
    onEvent('input-rejected', { reason: result.reason, lengthBucket: bucketLength(length) });
    if (score(now) >= THRESHOLD) restrict(now);
  };

  return { observe, isRestricted, remaining };
};
