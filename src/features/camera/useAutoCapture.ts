import { useEffect, useRef } from 'react';
import type { QualityHint } from './qualityHint';

// US-10 (adapted per user feedback): capture fires once the scene reads
// Ready continuously for `armingMs`. This applies to every "became ready"
// streak, not just the first one after the camera screen opens — pointing
// at a new subject later in the same session gets the same
// intent-confirming wait as the very first shot, so auto-capture can't
// fire on whatever's in frame (gloves, legs) the instant something reads
// sharp/bright/still. The delay itself is user adjustable — see
// useAutoCaptureSetting for where it's stored, and these are its bounds.
export const AUTO_CAPTURE_ARMING_MIN_MS = 1000;
export const AUTO_CAPTURE_ARMING_MAX_MS = 10000;
export const AUTO_CAPTURE_ARMING_DEFAULT_MS = 5000;
export const AUTO_CAPTURE_ARMING_STEP_MS = 1000;

type UseAutoCaptureOptions = {
  hint: QualityHint;
  enabled: boolean;
  armingMs: number;
  onCapture: () => void;
};

export function useAutoCapture({
  hint,
  enabled,
  armingMs,
  onCapture,
}: UseAutoCaptureOptions): void {
  const onCaptureRef = useRef(onCapture);
  // One capture per continuous Ready streak — without this, the capture
  // effect below re-runs every time `enabled` toggles (it flips during each
  // capture's in-flight state), re-arming and firing again on an unchanged
  // scene instead of waiting for the worker to actually move off and
  // re-point at something.
  const firedForReadyStreakRef = useRef(false);

  useEffect(() => {
    onCaptureRef.current = onCapture;
  }, [onCapture]);

  useEffect(() => {
    if (hint !== 'ready') {
      firedForReadyStreakRef.current = false;
    }
  }, [hint]);

  useEffect(() => {
    if (!enabled || hint !== 'ready' || firedForReadyStreakRef.current) {
      return;
    }

    const timeout = setTimeout(() => {
      firedForReadyStreakRef.current = true;
      onCaptureRef.current();
    }, armingMs);

    return () => clearTimeout(timeout);
  }, [hint, enabled, armingMs]);
}
