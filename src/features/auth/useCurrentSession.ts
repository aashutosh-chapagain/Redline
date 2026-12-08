import { useSessionStore } from '@/features/auth/sessionStore';

// Only rendered once the routing gate in app/index.tsx confirms a signed-in
// user with a chosen site, so both should always be present here — fail
// loudly if that invariant is ever broken rather than silently inserting a
// report with a null owner/site.
export function useCurrentSession(): { userId: string; siteId: string } {
  const userId = useSessionStore((state) => state.userId);
  const siteId = useSessionStore((state) => state.siteId);

  if (!userId || !siteId) {
    throw new Error('useCurrentSession called without a signed-in user and chosen site.');
  }

  return { userId, siteId };
}
