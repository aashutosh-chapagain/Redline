# 002: No reverse geocoding on captured GPS coordinates

## Status

Accepted

## Context

`expo-location`'s `reverseGeocodeAsync` could turn captured latitude/longitude into a human-readable address, as an alternative or supplement to the manual `locationText` field from US-07.

## Decision

Not adding it. Two reasons:

- Reverse geocoding requires network connectivity (both Android's `Geocoder` and iOS's `CLGeocoder`, which `expo-location` wraps, call out to a remote service in virtually all real-world cases). That directly conflicts with the offline-first rule in `CLAUDE.md` — the primary scenario this app exists for is a worker filing a report with no signal.
- Even with signal, the result would be low-value for this app's terrain: mine sites, haul roads and workshop bays mostly have no street address, so a reverse geocode would resolve to the nearest named town, many km from the actual location.

`locationText` already covers the intended use case deliberately: the worker types a site-specific label ("Workshop bay 3," "Haul road north") that no geocoding service would know regardless of GPS success.

## Consequences

- GPS capture stays limited to coordinates + accuracy, exactly as `useIncidentForm.ts` already implements it.
- If this comes up again, re-litigate only if a genuinely offline, pre-downloaded site-local gazetteer becomes relevant — not generic reverse geocoding.
