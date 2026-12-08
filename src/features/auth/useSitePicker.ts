import { useEffect, useState } from 'react';
import { eq, inArray } from 'drizzle-orm';
import { db } from '@/db/client';
import { sites, users } from '@/db/schema';
import { supabase } from '@/lib/supabase';
import { setCurrentSiteId } from '@/features/auth/currentSite';
import { useSessionStore } from '@/features/auth/sessionStore';

type Site = typeof sites.$inferSelect;

export function useSitePicker() {
  const [siteList, setSiteList] = useState<Site[]>([]);
  const [selectedSiteId, setSelectedSiteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setLoading(false);
        return;
      }

      const [localUser] = await db
        .select()
        .from(users)
        .where(eq(users.id, session.user.id))
        .limit(1);

      if (!localUser || localUser.siteIds.length === 0) {
        setLoading(false);
        return;
      }

      const matchedSites = await db
        .select()
        .from(sites)
        .where(inArray(sites.id, localUser.siteIds));

      setSiteList(matchedSites);
      setSelectedSiteId(matchedSites[0]?.id ?? null);
      setLoading(false);
    })();
  }, []);

  const confirmSelection = async (): Promise<{ success: boolean }> => {
    if (!selectedSiteId) {
      return { success: false };
    }

    await setCurrentSiteId(selectedSiteId);
    useSessionStore.getState().setSiteId(selectedSiteId);
    return { success: true };
  };

  return { sites: siteList, loading, selectedSiteId, setSelectedSiteId, confirmSelection };
}
