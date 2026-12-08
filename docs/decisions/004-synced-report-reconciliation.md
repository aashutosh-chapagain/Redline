# 004: Reconcile deleted synced reports on pull-to-refresh

## Status

Accepted

## Context

Sync has been strictly one-way (phone → server) until now. If a `'synced'` report's server row is later deleted (a supervisor removing it, or manual cleanup during testing), the local copy has no way to find out — it just sits there forever, now representing data the server no longer has.

## Decision

`reconcileSyncedReports()` runs only from pull-to-refresh (not the automatic foreground/reconnect triggers `runSync` uses) and only ever touches reports already in `'synced'` status: it checks which of the worker's locally-`'synced'` report ids still exist server-side, and deletes the local row for any that don't.

This is deliberately narrow:

- **Only `'synced'` reports.** `draft`/`queued`/`syncing`/`failed` reports are *expected* to be absent from the server — they haven't uploaded yet. Reconciling those against server presence would delete real unsynced work, violating CLAUDE.md's "never lose a report" rule. A `'synced'` report is different: the server already confirmed it once, so the server is now the authority on whether it still exists.
- **Pull-to-refresh only.** A local delete is more consequential than an upload retry; it should only happen from a deliberate user gesture, not silently whenever the app comes to the foreground.
- **Reports only, no separate photo logic.** Deleting a local report row already cascade-deletes its local photos via the existing FK (`photos.reportId` → `reports.id`, `onDelete: 'cascade'`).

## Consequences

- A report deleted server-side won't disappear from the phone until the worker next pulls to refresh — not instantly.
- If this needs to extend to other server-driven local changes later (e.g. a supervisor editing a report), revisit the one-way assumption more broadly rather than bolting another narrow reconciliation on.
