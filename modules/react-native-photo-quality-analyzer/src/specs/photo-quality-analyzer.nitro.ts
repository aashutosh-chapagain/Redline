import type { HybridObject } from 'react-native-nitro-modules';
import type { Frame } from 'react-native-vision-camera';

// Raw scores only — the Too dark / Too bright / Blurry / Hold still / Ready
// hint state machine stays in TypeScript (platform-agnostic, built once per
// ADR 005), so it can run the same thresholds on both platforms.
export interface FrameQualityScores {
  /** Mean luma (0-255) of the downscaled Y plane. */
  brightness: number;
  /** Fraction (0-1) of sampled pixels at or near full black/white. */
  clippedFraction: number;
  /** Variance of the Laplacian (3x3 edge filter) of the downscaled Y plane — low means blurry. */
  sharpness: number;
  /** Mean absolute difference (0-255) from the previous analyzed frame — high means camera shake. */
  shake: number;
}

export interface PhotoQualityAnalyzer extends HybridObject<{ ios: 'swift' }> {
  /**
   * Analyzes the Y (luma) plane of a camera Frame, downscaled to ~160x120
   * and throttled to ~10fps internally. Calling this more often than that
   * just returns the last computed scores.
   */
  analyze(frame: Frame): FrameQualityScores;
}
