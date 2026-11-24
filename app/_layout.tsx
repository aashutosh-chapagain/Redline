import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { Text } from 'react-native';
import { db } from '@/db/client';
import migrations from '@/db/migrations/migrations';
import { seedDevData } from '@/db/seedDevData';

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);

  useEffect(() => {
    if (success) {
      seedDevData();
    }
  }, [success]);

  if (error) {
    return <Text>Database migration failed: {error.message}</Text>;
  }

  if (!success) {
    return null;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
