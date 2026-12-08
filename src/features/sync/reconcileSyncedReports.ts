import { eq } from 'drizzle-orm';
import { db } from '@/db/client';
import { reports } from '@/db/schema';
import { supabase } from '@/lib/supabase';

// A 'synced' report is a cache of confirmed server state — if its server
// row is gone (deleted by a supervisor, or during testing), the local copy
// is stale and should go too. Local photos cascade-delete automatically
// via the existing FK, so there's nothing separate to do for those.
//
// Never touches draft/queued/syncing/failed: those legitimately don't
// exist on the server yet, and deleting them on that basis would violate
// "never lose a report."
export async function reconcileSyncedReports(): Promise<void> {
  const syncedReports = await db.select().from(reports).where(eq(reports.status, 'synced'));
  if (syncedReports.length === 0) {
    return;
  }

  const localIds = syncedReports.map((report) => report.id);
  const { data, error } = await supabase.from('reports').select('id').in('id', localIds);

  if (error) {
    return;
  }

  const stillOnServer = new Set((data ?? []).map((row) => row.id as string));
  const deletedIds = localIds.filter((id) => !stillOnServer.has(id));

  for (const id of deletedIds) {
    await db.delete(reports).where(eq(reports.id, id));
  }
}
