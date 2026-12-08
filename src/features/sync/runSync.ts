import { and, asc, eq, isNull, lte, or } from 'drizzle-orm';
import { db } from '@/db/client';
import { reports } from '@/db/schema';
import { uploadReport } from '@/features/sync/uploadReport';
import { getBackoffDecision } from '@/features/sync/backoff';

let isSyncing = false;

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong while syncing.';
}

// Processes queued reports one at a time, oldest first (US-17). A single
// in-flight guard avoids overlapping runs when foreground/reconnect/pull-to-
// refresh triggers land close together (step 5).
export async function runSync(): Promise<void> {
  if (isSyncing) {
    return;
  }

  isSyncing = true;

  try {
    const now = new Date();
    const eligible = await db
      .select()
      .from(reports)
      .where(
        and(
          eq(reports.status, 'queued'),
          or(isNull(reports.nextSyncAttemptAt), lte(reports.nextSyncAttemptAt, now)),
        ),
      )
      .orderBy(asc(reports.createdAt));

    for (const report of eligible) {
      await db
        .update(reports)
        .set({ status: 'syncing', updatedAt: new Date() })
        .where(eq(reports.id, report.id));

      try {
        await uploadReport(report);

        await db
          .update(reports)
          .set({
            status: 'synced',
            syncedAt: new Date(),
            lastError: null,
            nextSyncAttemptAt: null,
            updatedAt: new Date(),
          })
          .where(eq(reports.id, report.id));
      } catch (error) {
        const attemptCount = report.syncAttempts + 1;
        const decision = getBackoffDecision(attemptCount);

        await db
          .update(reports)
          .set({
            status: decision.outcome === 'retry' ? 'queued' : 'failed',
            syncAttempts: attemptCount,
            lastError: errorMessage(error),
            nextSyncAttemptAt: decision.outcome === 'retry' ? decision.nextAttemptAt : null,
            updatedAt: new Date(),
          })
          .where(eq(reports.id, report.id));
      }
    }
  } finally {
    isSyncing = false;
  }
}
