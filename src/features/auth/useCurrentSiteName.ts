import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { db } from '@/db/client';
import { sites } from '@/db/schema';
import { useCurrentSession } from '@/features/auth/useCurrentSession';

export function useCurrentSiteName(): string | null {
  const { siteId } = useCurrentSession();
  const { data } = useLiveQuery(db.select().from(sites).where(eq(sites.id, siteId)));
  return data?.[0]?.name ?? null;
}
