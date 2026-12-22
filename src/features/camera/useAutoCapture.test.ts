import { act, renderHook } from '@testing-library/react-native';
import { AUTO_CAPTURE_ARMING_DEFAULT_MS, useAutoCapture } from './useAutoCapture';
import type { QualityHint } from './qualityHint';

function renderAutoCapture(
  initialHint: QualityHint,
  options: { enabled?: boolean; armingMs?: number; onCapture: () => void },
) {
  const { enabled = true, armingMs = AUTO_CAPTURE_ARMING_DEFAULT_MS, onCapture } = options;
  return renderHook(
    ({ hint }: { hint: QualityHint }) => useAutoCapture({ hint, enabled, armingMs, onCapture }),
    { initialProps: { hint: initialHint } },
  );
}

describe('useAutoCapture', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('does not capture before the delay elapses', async () => {
    const onCapture = jest.fn();
    await renderAutoCapture('ready', { onCapture });

    await act(async () => {
      jest.advanceTimersByTime(AUTO_CAPTURE_ARMING_DEFAULT_MS - 1);
    });

    expect(onCapture).not.toHaveBeenCalled();
  });

  it('captures once the delay elapses', async () => {
    const onCapture = jest.fn();
    await renderAutoCapture('ready', { onCapture });

    await act(async () => {
      jest.advanceTimersByTime(AUTO_CAPTURE_ARMING_DEFAULT_MS);
    });

    expect(onCapture).toHaveBeenCalledTimes(1);
  });

  it('applies the same delay to a later ready streak, not just the first', async () => {
    const onCapture = jest.fn();
    const { rerender } = await renderAutoCapture('blurry', { onCapture });

    await rerender({ hint: 'ready' });
    await act(async () => {
      jest.advanceTimersByTime(AUTO_CAPTURE_ARMING_DEFAULT_MS);
    });
    expect(onCapture).toHaveBeenCalledTimes(1);

    // Point at a new subject: leaves ready, then reads ready again. This
    // second streak must wait out the full delay too, not fire instantly —
    // that was the bug (arming only applied to the very first streak).
    await rerender({ hint: 'blurry' });
    await rerender({ hint: 'ready' });
    await act(async () => {
      jest.advanceTimersByTime(AUTO_CAPTURE_ARMING_DEFAULT_MS - 1);
    });
    expect(onCapture).toHaveBeenCalledTimes(1);

    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(onCapture).toHaveBeenCalledTimes(2);
  });

  it('does not capture again while the scene stays continuously ready', async () => {
    const onCapture = jest.fn();
    const { rerender } = await renderHook(
      ({ hint, enabled }: { hint: QualityHint; enabled: boolean }) =>
        useAutoCapture({ hint, enabled, armingMs: AUTO_CAPTURE_ARMING_DEFAULT_MS, onCapture }),
      { initialProps: { hint: 'ready' as const, enabled: true } },
    );
    await act(async () => {
      jest.advanceTimersByTime(AUTO_CAPTURE_ARMING_DEFAULT_MS);
    });
    expect(onCapture).toHaveBeenCalledTimes(1);

    // `enabled` toggling off/on mid-capture (capturing state flipping) is
    // exactly what re-ran this effect in the real bug — hint never changed.
    await rerender({ hint: 'ready', enabled: false });
    await rerender({ hint: 'ready', enabled: true });
    await act(async () => {
      jest.advanceTimersByTime(AUTO_CAPTURE_ARMING_DEFAULT_MS * 2);
    });

    expect(onCapture).toHaveBeenCalledTimes(1);
  });

  it('cancels if the hint changes away before the delay elapses', async () => {
    const onCapture = jest.fn();
    const { rerender } = await renderAutoCapture('ready', { onCapture });

    await act(async () => {
      jest.advanceTimersByTime(AUTO_CAPTURE_ARMING_DEFAULT_MS / 2);
    });
    await rerender({ hint: 'blurry' });
    await act(async () => {
      jest.advanceTimersByTime(AUTO_CAPTURE_ARMING_DEFAULT_MS);
    });

    expect(onCapture).not.toHaveBeenCalled();
  });

  it('does nothing when disabled', async () => {
    const onCapture = jest.fn();
    await renderAutoCapture('ready', { enabled: false, onCapture });

    await act(async () => {
      jest.advanceTimersByTime(AUTO_CAPTURE_ARMING_DEFAULT_MS * 2);
    });

    expect(onCapture).not.toHaveBeenCalled();
  });

  it('respects a custom arming delay', async () => {
    const onCapture = jest.fn();
    await renderAutoCapture('ready', { armingMs: 1000, onCapture });

    await act(async () => {
      jest.advanceTimersByTime(999);
    });
    expect(onCapture).not.toHaveBeenCalled();

    await act(async () => {
      jest.advanceTimersByTime(1);
    });
    expect(onCapture).toHaveBeenCalledTimes(1);
  });
});
