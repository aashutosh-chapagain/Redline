import { useCallback, useEffect, useState } from 'react';
import { eq } from 'drizzle-orm';
import * as Crypto from 'expo-crypto';
import { db } from '@/db/client';
import { reports } from '@/db/schema';
import { useCurrentSession } from '@/features/auth/useCurrentSession';
import {
  validateIncidentForm,
  type IncidentFormErrors,
} from '@/features/reports/incident/incidentFormValidation';
import { useLocationCapture } from '@/features/reports/shared/useLocationCapture';
import type { IncidentCategory, Severity } from '@/db/types';

export function useIncidentForm(existingReportId?: string) {
  const { siteId, userId } = useCurrentSession();
  const [reportId] = useState(() => existingReportId ?? Crypto.randomUUID());

  const [category, setCategory] = useState<IncidentCategory | null>(null);
  const [severity, setSeverity] = useState<Severity | null>(null);
  const [description, setDescription] = useState('');
  const [peopleInvolved, setPeopleInvolved] = useState('');
  const [errors, setErrors] = useState<IncidentFormErrors>({});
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
        type: 'incident',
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

      setCategory(existing.category);
      setSeverity(existing.severity);
      setDescription(existing.description ?? '');
      setPeopleInvolved(existing.peopleInvolved ?? '');
      setLocationText(existing.locationText ?? '');
    })();
  }, [existingReportId]);

  useEffect(() => {
    const timeout = setTimeout(async () => {
      await db
        .update(reports)
        .set({
          category,
          severity,
          description,
          peopleInvolved,
          locationText,
          updatedAt: new Date(),
        })
        .where(eq(reports.id, reportId));
    }, 800);

    return () => clearTimeout(timeout);
  }, [category, severity, description, peopleInvolved, locationText, reportId]);

  const submit = useCallback(async () => {
    const validationErrors = validateIncidentForm({ category, severity, description });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return { success: false as const };
    }

    await db
      .update(reports)
      .set({
        category,
        severity,
        description,
        peopleInvolved,
        locationText,
        status: 'queued',
        updatedAt: new Date(),
      })
      .where(eq(reports.id, reportId));

    return { success: true as const };
  }, [category, severity, description, peopleInvolved, locationText, reportId]);

  return {
    reportId,
    category,
    setCategory,
    severity,
    setSeverity,
    description,
    setDescription,
    peopleInvolved,
    setPeopleInvolved,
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
