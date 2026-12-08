import type { photos, reports } from '@/db/schema';

type Report = typeof reports.$inferSelect;
type Photo = typeof photos.$inferSelect;

// Maps the local (camelCase) report row to the Supabase reports table's
// (snake_case) columns. Deliberately excludes the phone-only sync-lifecycle
// fields (status, sync_attempts, last_error, synced_at, next_sync_attempt_at)
// — see supabase/migrations/0002_reports_and_photos.sql.
export function toReportPayload(report: Report) {
  return {
    id: report.id,
    type: report.type,
    site_id: report.siteId,
    user_id: report.userId,
    category: report.category,
    severity: report.severity,
    people_involved: report.peopleInvolved,
    area: report.area,
    inspection_result: report.inspectionResult,
    occurred_at: report.occurredAt.toISOString(),
    description: report.description,
    latitude: report.latitude,
    longitude: report.longitude,
    location_accuracy_m: report.locationAccuracyM,
    location_text: report.locationText,
    suggested_category: report.suggestedCategory,
    suggestion_confidence: report.suggestionConfidence,
    model_version: report.modelVersion,
    created_at: report.createdAt.toISOString(),
    updated_at: report.updatedAt.toISOString(),
  };
}

// Excludes local_uri and upload_status — phone-only fields.
export function toPhotoPayload(photo: Photo, remotePath: string) {
  return {
    id: photo.id,
    report_id: photo.reportId,
    remote_path: remotePath,
    width: photo.width,
    height: photo.height,
    brightness_score: photo.brightnessScore,
    sharpness_score: photo.sharpnessScore,
    low_quality: photo.lowQuality,
    created_at: photo.createdAt.toISOString(),
  };
}

// Matches the Storage RLS policy's folder-based ownership check:
// (storage.foldername(name))[1] = auth.uid()::text
export function getRemotePhotoPath(userId: string, photo: Photo): string {
  const lastSegment = photo.localUri.split('/').pop() ?? '';
  const dotIndex = lastSegment.lastIndexOf('.');
  const extension = dotIndex > 0 ? lastSegment.slice(dotIndex + 1).toLowerCase() : 'jpg';
  return `${userId}/${photo.id}.${extension}`;
}
