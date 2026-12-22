import { deriveQualityHint } from './qualityHint';

// Representative of a real sharp, stable, well-lit frame (see qualityHint.ts
// tuning note) rather than numbers near the thresholds.
const READY_SCORES = { brightness: 120, clippedFraction: 0, sharpness: 5000, shake: 5 };

describe('deriveQualityHint', () => {
  it('returns ready when every score is within range', () => {
    expect(deriveQualityHint(READY_SCORES)).toBe('ready');
  });

  it('returns too-dark when brightness is low', () => {
    expect(deriveQualityHint({ ...READY_SCORES, brightness: 10 })).toBe('too-dark');
  });

  it('returns too-bright when brightness is high', () => {
    expect(deriveQualityHint({ ...READY_SCORES, brightness: 240 })).toBe('too-bright');
  });

  it('returns too-bright when highlights are clipped even at moderate brightness', () => {
    expect(deriveQualityHint({ ...READY_SCORES, clippedFraction: 0.5 })).toBe('too-bright');
  });

  it('returns hold-still when shake is high', () => {
    expect(deriveQualityHint({ ...READY_SCORES, shake: 50 })).toBe('hold-still');
  });

  it('returns blurry when sharpness is low', () => {
    expect(deriveQualityHint({ ...READY_SCORES, sharpness: 2 })).toBe('blurry');
  });

  it('prioritizes darkness over blur and shake', () => {
    expect(deriveQualityHint({ brightness: 10, clippedFraction: 0, sharpness: 1, shake: 50 })).toBe(
      'too-dark',
    );
  });

  it('prioritizes shake over blur', () => {
    expect(deriveQualityHint({ ...READY_SCORES, sharpness: 2, shake: 50 })).toBe('hold-still');
  });
});
