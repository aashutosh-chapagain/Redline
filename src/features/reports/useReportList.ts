import { useCallback, useMemo, useState } from 'react';
import { desc, eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { db } from '@/db/client';
import { reports } from '@/db/schema';
import { groupReports, REPORT_LIST_FILTERS, type ReportListFilter } from './groupReports';

export function useReportList() {
  const [filter, setFilter] = useState<ReportListFilter>('all');

  const { data } = useLiveQuery(db.select().from(reports).orderBy(desc(reports.occurredAt)));

  const { drafts, recent } = useMemo(() => groupReports(data ?? [], filter), [data, filter]);

  const deleteReport = useCallback(async (id: string) => {
    await db.delete(reports).where(eq(reports.id, id));
  }, []);

  return { filters: REPORT_LIST_FILTERS, filter, setFilter, drafts, recent, deleteReport };
}
