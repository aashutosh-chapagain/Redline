import { eq } from 'drizzle-orm';
import { db } from '@/db/client';
import { photos, reports } from '@/db/schema';
import { supabase } from '@/lib/supabase';
import {
  getRemotePhotoPath,
  toPhotoPayload,
  toReportPayload,
} from '@/features/sync/payloadMapping';

type Report = typeof reports.$inferSelect;
type Photo = typeof photos.$inferSelect;

async function uploadPhotoFile(path: string, localUri: string): Promise<void> {
  const response = await fetch(localUri);
  const blob = await response.blob();

  const { error } = await supabase.storage.from('report-photos').upload(path, blob, {
    upsert: true,
  });

  if (error) {
    throw error;
  }
}

async function uploadPhoto(userId: string, photo: Photo): Promise<void> {
  const path = getRemotePhotoPath(userId, photo);

  await db.update(photos).set({ uploadStatus: 'uploading' }).where(eq(photos.id, photo.id));
  await uploadPhotoFile(path, photo.localUri);

  const { error: photoError } = await supabase.from('photos').upsert(toPhotoPayload(photo, path));
  if (photoError) {
    throw photoError;
  }

  await db
    .update(photos)
    .set({ uploadStatus: 'uploaded', remotePath: path })
    .where(eq(photos.id, photo.id));
}

// Uploads one report and its not-yet-uploaded photos. Resolves on full
// success; throws if the report row or any photo fails, so the sync
// orchestrator (runSync) treats the whole attempt as failed and schedules a
// retry — both the report upsert and each photo upload are idempotent by
// UUID, so retrying is always safe.
export async function uploadReport(report: Report): Promise<void> {
  const { error: reportError } = await supabase.from('reports').upsert(toReportPayload(report));
  if (reportError) {
    throw reportError;
  }

  const localPhotos = await db.select().from(photos).where(eq(photos.reportId, report.id));
  const pendingPhotos = localPhotos.filter((photo) => photo.uploadStatus !== 'uploaded');

  let anyPhotoFailed = false;

  for (const photo of pendingPhotos) {
    try {
      await uploadPhoto(report.userId, photo);
    } catch {
      anyPhotoFailed = true;
      await db.update(photos).set({ uploadStatus: 'failed' }).where(eq(photos.id, photo.id));
    }
  }

  if (anyPhotoFailed) {
    throw new Error('One or more photos failed to upload.');
  }
}
