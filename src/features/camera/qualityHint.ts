import type { FrameQualityScores } from 'react-native-photo-quality-analyzer';

export type QualityHint = 'too-dark' | 'too-bright' | 'blurry' | 'hold-still' | 'ready';

// Tuned from scores logged on a real iPhone (2026-12-22). Sharpness and
// shake came from real sharp/blurry/shaky segments and moved a lot from the
// original guesses: normal handheld sharpness read 1000-15000+ vs. ~4-5 for
// a deliberately blurred segment, and ordinary hand tremor alone reads
// shake 10-15, which the original maxShake: 10 would have misread as
// "hold still" during completely normal use. darkBrightness/brightBrightness
// are still closer to guesses — this run stayed in normal room lighting
// (brightness 61-158) and didn't cover genuinely dark/blown-out conditions.
export const QUALITY_THRESHOLDS = {
  darkBrightness: 60,
  brightBrightness: 200,
  maxClippedFraction: 0.15,
  maxShake: 25,
  minSharpness: 100,
};

export const QUALITY_HINT_LABELS: Record<QualityHint, string> = {
  'too-dark': 'Too dark',
  'too-bright': 'Too bright',
  blurry: 'Blurry',
  'hold-still': 'Hold still',
  ready: 'Ready',
};

// Platform-agnostic by design (ADR 005): native code only returns raw scores,
// this derives the Too dark / Too bright / Blurry / Hold still / Ready state
// shown to the user, so it runs identically on iOS and (later) Android.
export function deriveQualityHint(scores: FrameQualityScores): QualityHint {
  'worklet';
  if (scores.brightness < QUALITY_THRESHOLDS.darkBrightness) {
    return 'too-dark';
  }
  if (
    scores.brightness > QUALITY_THRESHOLDS.brightBrightness ||
    scores.clippedFraction > QUALITY_THRESHOLDS.maxClippedFraction
  ) {
    return 'too-bright';
  }
  if (scores.shake > QUALITY_THRESHOLDS.maxShake) {
    return 'hold-still';
  }
  if (scores.sharpness < QUALITY_THRESHOLDS.minSharpness) {
    return 'blurry';
  }
  return 'ready';
}
