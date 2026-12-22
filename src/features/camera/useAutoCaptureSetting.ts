import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { db } from '@/db/client';
import { deviceSettings } from '@/db/schema';
import {
  AUTO_CAPTURE_ARMING_DEFAULT_MS,
  AUTO_CAPTURE_ARMING_MAX_MS,
  AUTO_CAPTURE_ARMING_MIN_MS,
} from './useAutoCapture';

const DEVICE_ROW_ID = 'device';

export function useAutoCaptureSetting() {
  const { data } = useLiveQuery(
    db.select().from(deviceSettings).where(eq(deviceSettings.id, DEVICE_ROW_ID)),
  );
  const enabled = data?.[0]?.autoCaptureEnabled ?? true;
  const armingMs = data?.[0]?.autoCaptureArmingMs ?? AUTO_CAPTURE_ARMING_DEFAULT_MS;

  const setEnabled = async (value: boolean) => {
    await db
      .insert(deviceSettings)
      .values({ id: DEVICE_ROW_ID, autoCaptureEnabled: value })
      .onConflictDoUpdate({ target: deviceSettings.id, set: { autoCaptureEnabled: value } });
  };

  const setArmingMs = async (value: number) => {
    const clamped = Math.min(
      AUTO_CAPTURE_ARMING_MAX_MS,
      Math.max(AUTO_CAPTURE_ARMING_MIN_MS, value),
    );
    await db
      .insert(deviceSettings)
      .values({ id: DEVICE_ROW_ID, autoCaptureArmingMs: clamped })
      .onConflictDoUpdate({ target: deviceSettings.id, set: { autoCaptureArmingMs: clamped } });
  };

  return { enabled, setEnabled, armingMs, setArmingMs };
}
