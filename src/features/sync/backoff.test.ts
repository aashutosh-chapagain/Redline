import { getBackoffDecision } from './backoff';

describe('getBackoffDecision', () => {
  const now = new Date('2026-01-01T00:00:00.000Z');

  it('schedules 10s after the 1st failed attempt', () => {
    const decision = getBackoffDecision(1, now);

    expect(decision).toEqual({
      outcome: 'retry',
      nextAttemptAt: new Date('2026-01-01T00:00:10.000Z'),
    });
  });

  it('schedules 30s after the 2nd failed attempt', () => {
    const decision = getBackoffDecision(2, now);

    expect(decision).toEqual({
      outcome: 'retry',
      nextAttemptAt: new Date('2026-01-01T00:00:30.000Z'),
    });
  });

  it('schedules 2min after the 3rd failed attempt', () => {
    const decision = getBackoffDecision(3, now);

    expect(decision).toEqual({
      outcome: 'retry',
      nextAttemptAt: new Date('2026-01-01T00:02:00.000Z'),
    });
  });

  it('schedules 10min after the 4th failed attempt', () => {
    const decision = getBackoffDecision(4, now);

    expect(decision).toEqual({
      outcome: 'retry',
      nextAttemptAt: new Date('2026-01-01T00:10:00.000Z'),
    });
  });

  it('gives up after the 5th failed attempt', () => {
    const decision = getBackoffDecision(5, now);

    expect(decision).toEqual({ outcome: 'failed' });
  });

  it('stays failed beyond the 5th attempt', () => {
    const decision = getBackoffDecision(9, now);

    expect(decision).toEqual({ outcome: 'failed' });
  });
});
