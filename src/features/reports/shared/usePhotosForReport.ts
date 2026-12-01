import { useCallback } from 'react';
import * as ImagePicker from 'expo-image-picker';
import * as Crypto from 'expo-crypto';
import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { db } from '@/db/client';
import { photos } from '@/db/schema';

const MAX_PHOTOS = 5;

export function usePhotosForReport(reportId: string) {
  const { data } = useLiveQuery(db.select().from(photos).where(eq(photos.reportId, reportId)));
  const photoList = data ?? [];

  const addFromGallery = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return;
    }

    const remaining = MAX_PHOTOS - photoList.length;
    if (remaining <= 0) {
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsMultipleSelection: true,
      selectionLimit: remaining,
    });

    if (result.canceled) {
      return;
    }

    for (const asset of result.assets) {
      await db.insert(photos).values({
        id: Crypto.randomUUID(),
        reportId,
        localUri: asset.uri,
        width: asset.width,
        height: asset.height,
        createdAt: new Date(),
      });
    }
  }, [photoList.length, reportId]);

  return { photos: photoList, addFromGallery };
}
