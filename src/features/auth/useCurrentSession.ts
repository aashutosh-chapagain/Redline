import { DEV_SITE_ID, DEV_USER_ID } from '@/db/seedDevData';

export function useCurrentSession() {
  return { siteId: DEV_SITE_ID, userId: DEV_USER_ID };
}
