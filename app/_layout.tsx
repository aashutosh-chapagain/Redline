import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Text } from 'react-native';
import { db } from '@/db/client';
import migrations from '@/db/migrations/migrations';
import { useSessionStore } from '@/features/auth/sessionStore';
import { useSyncTriggers } from '@/features/sync/useSyncTriggers';

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);
  const sessionStatus = useSessionStore((state) => state.status);
  useSyncTriggers();

  useEffect(() => {
    if (success) {
      useSessionStore.getState().initialize();
    }
  }, [success]);

  if (error) {
    return <Text>Database migration failed: {error.message}</Text>;
  }

  if (!success || sessionStatus === 'loading') {
    return null;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
