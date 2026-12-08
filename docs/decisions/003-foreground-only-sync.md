# 003: Foreground-only sync, no OS background task

## Status

Accepted

## Context

US-17 says queued reports "upload in the background, oldest first" once the phone is back online. That could mean either "automatically, without the user tapping anything" or literally an OS-level background task (`expo-background-fetch`/`expo-task-manager`) that keeps uploading while the app is closed or killed.

## Decision

Foreground-only. Sync (`runSync`) fires automatically via `useSyncTriggers` on:

- the app becoming signed-in and ready (cold launch with a persisted session, or right after sign-in/site selection)
- the app returning to the foreground (`AppState` → `'active'`)
- connectivity coming back while the app is open (`@react-native-community/netinfo`)
- pull-to-refresh on the report list
- an immediate call right after tapping Retry on a failed report

No `expo-background-fetch`/`expo-task-manager`. Both platforms throttle and schedule background tasks unpredictably (iOS in particular offers no latency guarantee at all), the extra permissions and native configuration are significant, and it's materially harder to test. Reports are never lost either way — they just wait in `queued` until the app is next opened, which satisfies "I don't have to remember" without needing true background execution.

## Consequences

- A report queued while the app is closed won't upload until the worker next opens Redline (or it happens to still be open when the connection returns) — not the instant connectivity returns on a closed app.
- If a future requirement genuinely needs closed-app uploads (e.g. a supervisor-facing SLA on freshness), revisit with `expo-background-fetch`, which would need its own permission/testing plan.
