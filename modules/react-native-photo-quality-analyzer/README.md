# react-native-photo-quality-analyzer

Native frame processor plugin for smart photo capture (US-09 to US-11). Scores
the Y (luma) plane of camera Frames for brightness, blur and shake, downscaled
to ~160x120 and throttled to ~10fps.

Built with [Nitro Modules](https://nitro.margelo.com) as a local, unpublished
package consumed via `file:./modules/react-native-photo-quality-analyzer` in
the root `package.json` — not meant to be published.

iOS only for now (see `docs/decisions/005-swift-first-camera-frame-processor.md`
for why); the Kotlin counterpart lands once Android hardware is available to
tune thresholds against.

## What it returns

`PhotoQualityAnalyzer.analyze(frame)` returns raw scores only — `brightness`,
`clippedFraction`, `sharpness`, `shake` — never a hint string. The
Too dark / Too bright / Blurry / Hold still / Ready state machine lives in
`src/features/camera/qualityHint.ts` in the app, so it runs identically on
whichever platform calls it.

## After changing the spec

```bash
npm run codegen   # regenerates nitrogen/generated/** from src/specs/*.nitro.ts
cd ../../ios && pod install
```
