// US-19: "Automatic retries with exponential backoff (for example 10 s,
// 30 s, 2 min, 10 min)... After 5 failures the report shows Failed."
const BACKOFF_SCHEDULE_MS = [10_000, 30_000, 120_000, 600_000];
const MAX_ATTEMPTS = 5;

export type BackoffDecision = { outcome: 'retry'; nextAttemptAt: Date } | { outcome: 'failed' };

// attemptCount is 1-based and includes the attempt that just failed.
export function getBackoffDecision(attemptCount: number, now: Date = new Date()): BackoffDecision {
  if (attemptCount >= MAX_ATTEMPTS) {
    return { outcome: 'failed' };
  }

  const delayMs = BACKOFF_SCHEDULE_MS[attemptCount - 1];
  return { outcome: 'retry', nextAttemptAt: new Date(now.getTime() + delayMs) };
}
