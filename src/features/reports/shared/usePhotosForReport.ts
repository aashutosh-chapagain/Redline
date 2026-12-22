import { useCallback } from 'react';
import * as ImagePicker from 'expo-image-picker';
import * as Crypto from 'expo-crypto';
import { eq } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { db } from '@/db/client';
import { photos } from '@/db/schema';

const MAX_PHOTOS = 5;

type CapturedPhoto = {
  path: string;
  width: number;
  height: number;
};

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

  // low_quality is set by the caller once the live-guidance hint system
  // (US-09/US-10) exists; manual captures from before that lands default
  // to the schema's false rather than guessing.
  const addFromCapture = useCallback(
    async (photo: CapturedPhoto, lowQuality = false) => {
      if (photoList.length >= MAX_PHOTOS) {
        return;
      }

      await db.insert(photos).values({
        id: Crypto.randomUUID(),
        reportId,
        localUri: `file://${photo.path}`,
        width: photo.width,
        height: photo.height,
        lowQuality,
        createdAt: new Date(),
      });
    },
    [photoList.length, reportId],
  );

  const deletePhoto = useCallback(async (photoId: string) => {
    await db.delete(photos).where(eq(photos.id, photoId));
  }, []);

  return {
    photos: photoList,
    addFromGallery,
    addFromCapture,
    deletePhoto,
    canAddMore: photoList.length < MAX_PHOTOS,
  };
}
