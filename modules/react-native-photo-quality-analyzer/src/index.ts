import { NitroModules } from 'react-native-nitro-modules';
import type { PhotoQualityAnalyzer as PhotoQualityAnalyzerSpec } from './specs/photo-quality-analyzer.nitro';

export type { FrameQualityScores } from './specs/photo-quality-analyzer.nitro';

export const PhotoQualityAnalyzer =
  NitroModules.createHybridObject<PhotoQualityAnalyzerSpec>('PhotoQualityAnalyzer');
