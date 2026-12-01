import { formatRelativeTime, formatReportTimestamp } from './formatReportDate';

describe('formatRelativeTime', () => {
  it('shows minutes for recent times', () => {
    const now = new Date(2026, 11, 1, 10, 30);
    expect(formatRelativeTime(new Date(2026, 11, 1, 10, 29, 40), now)).toBe('just now');
    expect(formatRelativeTime(new Date(2026, 11, 1, 10, 15), now)).toBe('15 min ago');
  });

  it('shows hours and days for older times', () => {
    const now = new Date(2026, 11, 1, 10, 30);
    expect(formatRelativeTime(new Date(2026, 11, 1, 7, 30), now)).toBe('3 hr ago');
    expect(formatRelativeTime(new Date(2026, 10, 29, 10, 30), now)).toBe('2 days ago');
  });
});

describe('formatReportTimestamp', () => {
  it('labels today and yesterday', () => {
    const now = new Date(2026, 11, 1, 18, 0);
    expect(formatReportTimestamp(new Date(2026, 11, 1, 9, 5), now)).toBe('Today 09:05');
    expect(formatReportTimestamp(new Date(2026, 10, 30, 9, 5), now)).toBe('Yesterday 09:05');
  });
});
