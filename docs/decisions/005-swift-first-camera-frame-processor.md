# 005: Swift first for the smart photo capture frame processor

## Status

Accepted

## Context

CLAUDE.md states "Android is the primary platform until week 7" and "Native modules with the Expo Modules API: Kotlin first, Swift from week 7." Smart photo capture (US-09 to US-11) falls inside that Android-first window on the build plan's timeline.

In practice, there's no Android test device available — only an iPhone (device/simulator), which is what every feature this session has been verified on. US-09's acceptance criteria explicitly calls for thresholds "tuned by logging scores on a real phone." An Android emulator's synthetic camera feed can't substitute for that — brightness/blur/shake thresholds tuned against emulated frames are unlikely to hold on real camera hardware. Writing Kotlin that's never run against a real sensor defeats the point of the native-depth story this portfolio project is built around.

## Decision

For this feature only, build the frame processor in Swift first, tuned and tested on the available iPhone, and add the Kotlin counterpart once Android hardware access exists. This reverses CLAUDE.md's general Kotlin-first ordering for smart photo capture specifically — not a change to the stated platform priority elsewhere in the project.

The frame-processor plugin interface, the TypeScript hint state machine (Too dark / Too bright / Blurry / Hold still / Ready), and the camera screen UI are all platform-agnostic and get built once; only the native pixel-analysis implementation is per-platform.

## Consequences

- Smart photo capture (live hints, auto-capture) ships on iOS only until Android hardware is available. Android gets the camera screen and manual capture (US-11) from the shared vision-camera setup, but no live hints or auto-capture until the Kotlin plugin exists.
- When Android access is available, re-tune rather than port blindly — thresholds derived from the iPhone's sensor/ISP characteristics aren't guaranteed to transfer directly to Android camera hardware.
