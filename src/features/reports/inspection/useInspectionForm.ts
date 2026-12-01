import { useCallback, useEffect, useState } from 'react';
import { eq } from 'drizzle-orm';
import * as Crypto from 'expo-crypto';
import { db } from '@/db/client';
import { reports } from '@/db/schema';
import { useCurrentSession } from '@/features/auth/useCurrentSession';
import {
  validateInspectionForm,
  type InspectionFormErrors,
} from '@/features/reports/inspection/inspectionFormValidation';
import { useLocationCapture } from '@/features/reports/shared/useLocationCapture';
import type { InspectionResult } from '@/db/types';

export function useInspectionForm(existingReportId?: string) {
  const { siteId, userId } = useCurrentSession();
  const [reportId] = useState(() => existingReportId ?? Crypto.randomUUID());

  const [area, setArea] = useState('');
  const [inspectionResult, setInspectionResult] = useState<InspectionResult | null>(null);
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<InspectionFormErrors>({});
  const [locationText, setLocationText] = useState('');

  const { latitude, longitude, locationAccuracyM, locationStatus } = useLocationCapture(
    reportId,
    existingReportId,
  );

  useEffect(() => {
    if (existingReportId) {
      return;
    }

    (async () => {
      await db.insert(reports).values({
        id: reportId,
        type: 'inspection',
        siteId,
        userId,
        occurredAt: new Date(),
        status: 'draft',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    })();
  }, [reportId, siteId, userId, existingReportId]);

  useEffect(() => {
    if (!existingReportId) {
      return;
    }

    (async () => {
      const [existing] = await db
        .select()
        .from(reports)
        .where(eq(reports.id, existingReportId))
        .limit(1);

      if (!existing) {
        return;
      }

      setArea(existing.area ?? '');
      setInspectionResult(existing.inspectionResult);
      setDescription(existing.description ?? '');
      setLocationText(existing.locationText ?? '');
    })();
  }, [existingReportId]);

  useEffect(() => {
    const timeout = setTimeout(async () => {
      await db
        .update(reports)
        .set({
          area,
          inspectionResult,
          description,
          locationText,
          updatedAt: new Date(),
        })
        .where(eq(reports.id, reportId));
    }, 800);

    return () => clearTimeout(timeout);
  }, [area, inspectionResult, description, locationText, reportId]);

  const submit = useCallback(async () => {
    const validationErrors = validateInspectionForm({ area, inspectionResult });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return { success: false as const };
    }

    await db
      .update(reports)
      .set({
        area,
        inspectionResult,
        description,
        locationText,
        status: 'queued',
        updatedAt: new Date(),
      })
      .where(eq(reports.id, reportId));

    return { success: true as const };
  }, [area, inspectionResult, description, locationText, reportId]);

  return {
    reportId,
    area,
    setArea,
    inspectionResult,
    setInspectionResult,
    description,
    setDescription,
    locationText,
    setLocationText,
    latitude,
    longitude,
    locationAccuracyM,
    locationStatus,
    errors,
    submit,
  };
}
