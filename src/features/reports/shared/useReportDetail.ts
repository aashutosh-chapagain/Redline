import { useCallback } from 'react';
import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { db } from '@/db/client';
import { reports } from '@/db/schema';
import { runSync } from '@/features/sync/runSync';
import { usePhotosForReport } from './usePhotosForReport';

export function useReportDetail(id: string) {
  const { data } = useLiveQuery(db.select().from(reports).where(eq(reports.id, id)));
  const report = data?.[0];
  const { photos } = usePhotosForReport(id);

  const retry = useCallback(async () => {
    await db
      .update(reports)
      .set({
        status: 'queued',
        lastError: null,
        syncAttempts: 0,
        nextSyncAttemptAt: null,
        updatedAt: new Date(),
      })
      .where(eq(reports.id, id));

    runSync();
  }, [id]);

  return { report, photos, retry };
}
