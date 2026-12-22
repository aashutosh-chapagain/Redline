# 006: Upgrade react-native-vision-camera to v5 (Nitro Modules)

## Status

Accepted

## Context

The camera screen (manual capture, US-11) was built against vision-camera
v4.7.3. Starting the frame processor plugin for US-09/US-10 surfaced a
blocker: v4's `useFrameProcessor` requires `react-native-worklets-core` as a
peer dependency, which isn't installed, and this project's Expo SDK 58
already bundles the newer, unrelated `react-native-worklets` package (used
internally by `react-native-reanimated`) — adding `-core` on top would mean
two separate worklet runtimes coexisting.

vision-camera v5 is a ground-up rewrite onto Nitro Modules. Its frame
processors use `react-native-worklets` (the same package Expo SDK 58 already
bundles) instead of `-core`, so there is no second runtime. The tradeoff:
v5 also changes the whole `Camera` component API (`outputs`/`constraints`
instead of `photo`/`video` props, `capturePhoto`/`capturePhotoToFile` instead
of a ref-based `takePhoto`, `useFrameOutput` instead of `useFrameProcessor`),
so the already-built manual capture screen needed a rewrite, not just an
addition — and the official migration docs were incomplete on the native
plugin codegen steps at the time of writing (v5.2.5).

## Decision

Upgrade to `react-native-vision-camera@5` and build the frame processor
plugin as a local Nitro module (`modules/react-native-photo-quality-analyzer`,
scaffolded with `create-nitro-module`, consumed via a `file:` dependency)
rather than adding `react-native-worklets-core` to stay on v4.

The plugin returns raw scores only (`brightness`, `clippedFraction`,
`sharpness`, `shake`) from a Swift `HybridObject`; the Too dark / Too bright /
Blurry / Hold still / Ready hint state machine stays in TypeScript
(`src/features/camera/qualityHint.ts`), consistent with ADR 005's
platform-agnostic-by-design split.

## Consequences

- `app/camera.tsx` was rewritten against v5's `outputs`/`usePhotoOutput`/
  `useFrameOutput` API; `capturePhotoToFile` keeps the same file-based
  capture flow `usePhotosForReport.addFromCapture` already expected.
- The Android counterpart (when hardware is available) also builds its
  Nitro `HybridObject` in Kotlin inside the same local module, rather than
  a separate v4-style Kotlin frame processor plugin.
- Threshold tuning (brightness/clipped/sharpness/shake cutoffs in
  `qualityHint.ts`) is still a placeholder pending logging real scores on
  the physical iPhone, per US-09's acceptance criteria.
