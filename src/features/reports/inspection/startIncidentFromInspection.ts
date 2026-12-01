import { eq } from 'drizzle-orm';
import * as Crypto from 'expo-crypto';
import { db } from '@/db/client';
import { photos, reports } from '@/db/schema';

type StartIncidentFromInspectionParams = {
  inspectionReportId: string;
  area: string;
  siteId: string;
  userId: string;
};

export async function startIncidentFromInspection({
  inspectionReportId,
  area,
  siteId,
  userId,
}: StartIncidentFromInspectionParams): Promise<string> {
  const incidentReportId = Crypto.randomUUID();
  const now = new Date();

  await db.insert(reports).values({
    id: incidentReportId,
    type: 'incident',
    siteId,
    userId,
    occurredAt: now,
    locationText: area,
    status: 'draft',
    createdAt: now,
    updatedAt: now,
  });

  const inspectionPhotos = await db
    .select()
    .from(photos)
    .where(eq(photos.reportId, inspectionReportId));

  if (inspectionPhotos.length > 0) {
    await db.insert(photos).values(
      inspectionPhotos.map((photo) => ({
        id: Crypto.randomUUID(),
        reportId: incidentReportId,
        localUri: photo.localUri,
        width: photo.width,
        height: photo.height,
        brightnessScore: photo.brightnessScore,
        sharpnessScore: photo.sharpnessScore,
        lowQuality: photo.lowQuality,
        createdAt: now,
      })),
    );
  }

  return incidentReportId;
}
