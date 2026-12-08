import { Alert } from 'react-native';
import { router } from 'expo-router';
import { ne } from 'drizzle-orm';
import { db } from '@/db/client';
import { deviceSettings, reports, sites, users } from '@/db/schema';
import { supabase } from '@/lib/supabase';
import { useSessionStore } from '@/features/auth/sessionStore';
import { getSignOutWarning } from '@/features/auth/signOutWarning';

async function performSignOut(wipeLocalData: boolean): Promise<void> {
  // device_settings first: its current_site_id FK would block deleting
  // sites otherwise.
  await db.delete(deviceSettings);

  if (wipeLocalData) {
    await db.delete(reports); // cascades to photos
    await db.delete(users);
    await db.delete(sites);
  }

  await supabase.auth.signOut();
  useSessionStore.setState({ status: 'signed-out', userId: null, siteId: null });

  // performSignOut is called from an Alert button handler, not a component,
  // so there's no useRouter() available here — expo-router's imperative
  // `router` singleton is the documented way to navigate from outside the
  // render tree.
  router.replace('/(auth)/sign-in');
}

export async function confirmSignOut(): Promise<void> {
  const unsynced = await db.select().from(reports).where(ne(reports.status, 'synced'));
  const warning = getSignOutWarning(unsynced.length);

  Alert.alert(warning.title, warning.message, [
    { text: 'Cancel', style: 'cancel' },
    {
      text: warning.confirmLabel,
      style: 'destructive',
      onPress: () => performSignOut(warning.wipeLocalData),
    },
  ]);
}
