import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { getCurrentSiteId } from '@/features/auth/currentSite';

type SessionStatus = 'loading' | 'signed-out' | 'ready';

type SessionState = {
  status: SessionStatus;
  userId: string | null;
  siteId: string | null;
  initialize: () => Promise<void>;
  setSiteId: (siteId: string) => void;
};

// Read once at launch (session from SecureStore, current site from SQLite)
// and shared from here rather than re-derived per screen — the routing
// gate and useCurrentSession both need the same answer at the same time.
export const useSessionStore = create<SessionState>((set) => ({
  status: 'loading',
  userId: null,
  siteId: null,

  initialize: async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      set({ status: 'signed-out', userId: null, siteId: null });
      return;
    }

    const siteId = await getCurrentSiteId();
    set({ status: 'ready', userId: session.user.id, siteId });
  },

  setSiteId: (siteId) => set({ siteId }),
}));
