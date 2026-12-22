import { useRouter } from 'expo-router';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/lib/theme';
import { usePhotosForReport } from '@/features/reports/shared/usePhotosForReport';

const MAX_PHOTOS = 5;

type PhotoRowProps = {
  reportId: string;
};

export function PhotoRow({ reportId }: PhotoRowProps) {
  const router = useRouter();
  const { photos, addFromGallery, deletePhoto, canAddMore } = usePhotosForReport(reportId);

  const confirmDeletePhoto = (photoId: string) => {
    Alert.alert('Delete photo?', 'This photo will be permanently deleted.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deletePhoto(photoId) },
    ]);
  };

  return (
    <>
      <Text style={styles.label}>
        Photos ({photos.length}) of {MAX_PHOTOS}
      </Text>
      <View style={styles.photoRow}>
        {photos.map((photo) => (
          <View key={photo.id} style={styles.photoThumbContainer}>
            <Image source={{ uri: photo.localUri }} style={styles.photoThumb} />
            <Pressable
              onPress={() => confirmDeletePhoto(photo.id)}
              accessibilityRole="button"
              accessibilityLabel="Delete photo"
              hitSlop={10}
              style={styles.photoDeleteButton}
            >
              <Ionicons name="close-circle" size={22} color={colors.errorBorder} />
            </Pressable>
          </View>
        ))}
        <Pressable
          onPress={() => router.push({ pathname: '/camera', params: { reportId } })}
          disabled={!canAddMore}
          accessibilityRole="button"
          accessibilityLabel="Take photo"
          style={[styles.secondaryAction, !canAddMore && styles.secondaryActionDisabled]}
        >
          <Text style={styles.secondaryActionText}>Take photo</Text>
        </Pressable>
        <Pressable
          onPress={addFromGallery}
          disabled={!canAddMore}
          accessibilityRole="button"
          accessibilityLabel="Add from gallery"
          style={[styles.secondaryAction, !canAddMore && styles.secondaryActionDisabled]}
        >
          <Text style={styles.secondaryActionText}>From gallery</Text>
        </Pressable>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginTop: 16, marginBottom: 8 },
  photoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginBottom: 8, marginTop: 6 },
  photoThumbContainer: { width: 72, height: 72 },
  photoThumb: { width: 72, height: 72, borderRadius: 8 },
  photoDeleteButton: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderRadius: 14,
  },
  secondaryAction: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.text,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  secondaryActionDisabled: { opacity: 0.4 },
  secondaryActionText: { color: colors.text, fontSize: 16, fontWeight: '700' },
});
