import type { FrameQualityScores } from 'react-native-photo-quality-analyzer';

export type QualityHint = 'too-dark' | 'too-bright' | 'blurry' | 'hold-still' | 'ready';

// Starting points only — ADR 005 and US-09's acceptance criteria require
// these to be tuned by logging real scores on a physical device, not guessed.
export const QUALITY_THRESHOLDS = {
  darkBrightness: 60,
  brightBrightness: 200,
  maxClippedFraction: 0.15,
  maxShake: 10,
  minSharpness: 15,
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
