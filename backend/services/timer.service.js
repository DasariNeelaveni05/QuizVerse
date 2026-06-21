// Timer enforcement service
// Checks if a quiz attempt has exceeded its allowed duration

/**
 * Returns remaining seconds for an active attempt.
 * Returns 0 or negative if time is up.
 */
const getRemainingSeconds = (startTime, durationSeconds) => {
  const elapsed = Math.floor((Date.now() - new Date(startTime).getTime()) / 1000);
  return durationSeconds - elapsed;
};

/**
 * Returns true if the attempt timer has expired.
 * Allows a 30-second grace window for network latency.
 */
const isTimerExpired = (startTime, durationSeconds, gracePeriodSeconds = 30) => {
  const remaining = getRemainingSeconds(startTime, durationSeconds);
  return remaining < -gracePeriodSeconds;
};

/**
 * Returns elapsed time in seconds.
 */
const getElapsedSeconds = (startTime) => {
  return Math.floor((Date.now() - new Date(startTime).getTime()) / 1000);
};

module.exports = { getRemainingSeconds, isTimerExpired, getElapsedSeconds };
