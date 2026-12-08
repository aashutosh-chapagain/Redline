import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { db } from '@/db/client';
import { reports } from '@/db/schema';

export function useQueuedCount(): number {
  const { data } = useLiveQuery(db.select().from(reports).where(eq(reports.status, 'queued')));
  return data?.length ?? 0;
}
