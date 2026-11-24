# 001: Defer self-registration to v2

## Status

Accepted

## Context

The Figma wireframes included an invite-code self-registration flow (`redline-B-register.jpg`: invite code entry, name/email, terms acceptance) plus a "Register with an invite code" link on the sign-in screen. `docs/requirements.md` already scopes v1 to seeded users only — "admin user management (users and sites are seeded in the database)" is listed as out of scope, and there are no registration-related user stories.

## Decision

v1 ships only the plain sign-in flow: email → one-time code → select site (US-01, US-02, US-25). The wireframed Register screen and the sign-in page's "Register with an invite code" link are deferred to v2.

## Consequences

- `(auth)/sign-in` has no registration entry point in v1.
- No `invite_codes` table or registration endpoint in the v1 Supabase schema.
- Revisit `redline-B-register.jpg` when scoping v2.
