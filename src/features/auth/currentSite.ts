import { eq } from 'drizzle-orm';
import { db } from '@/db/client';
import { deviceSettings } from '@/db/schema';

const DEVICE_ROW_ID = 'device';

export async function getCurrentSiteId(): Promise<string | null> {
  const [row] = await db
    .select()
    .from(deviceSettings)
    .where(eq(deviceSettings.id, DEVICE_ROW_ID))
    .limit(1);

  return row?.currentSiteId ?? null;
}

export async function setCurrentSiteId(siteId: string): Promise<void> {
  await db
    .insert(deviceSettings)
    .values({ id: DEVICE_ROW_ID, currentSiteId: siteId })
    .onConflictDoUpdate({ target: deviceSettings.id, set: { currentSiteId: siteId } });
}
