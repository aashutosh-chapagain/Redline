import { useEffect, useState } from 'react';
import { eq } from 'drizzle-orm';
import * as Location from 'expo-location';
import { db } from '@/db/client';
import { reports } from '@/db/schema';

export function useLocationCapture(reportId: string, existingReportId?: string) {
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationAccuracyM, setLocationAccuracyM] = useState<number | null>(null);
  const [locationStatus, setLocationStatus] = useState<'pending' | 'available' | 'unavailable'>(
    'pending',
  );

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

      setLatitude(existing.latitude);
      setLongitude(existing.longitude);
      setLocationAccuracyM(existing.locationAccuracyM);
      setLocationStatus(existing.latitude !== null ? 'available' : 'unavailable');
    })();
  }, [existingReportId]);

  useEffect(() => {
    if (existingReportId) {
      return;
    }

    (async () => {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        setLocationStatus('unavailable');
        return;
      }

      try {
        const position = await Location.getCurrentPositionAsync();
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
        setLocationAccuracyM(position.coords.accuracy);
        setLocationStatus('available');

        await db
          .update(reports)
          .set({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            locationAccuracyM: position.coords.accuracy,
          })
          .where(eq(reports.id, reportId));
      } catch {
        setLocationStatus('unavailable');
      }
    })();
  }, [reportId, existingReportId]);

  return { latitude, longitude, locationAccuracyM, locationStatus };
}
