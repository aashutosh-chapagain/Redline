import { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Camera,
  CommonResolutions,
  useCameraDevice,
  useCameraPermission,
  useFrameOutput,
  usePhotoOutput,
} from 'react-native-vision-camera';
import { PhotoQualityAnalyzer } from 'react-native-photo-quality-analyzer';
import { runOnJS, useAnimatedReaction, useSharedValue } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/lib/theme';
import { usePhotosForReport } from '@/features/reports/shared/usePhotosForReport';
import {
  deriveQualityHint,
  QUALITY_HINT_LABELS,
  type QualityHint,
} from '@/features/camera/qualityHint';
import { useAutoCapture } from '@/features/camera/useAutoCapture';
import { useAutoCaptureSetting } from '@/features/camera/useAutoCaptureSetting';

const MAX_PHOTOS = 5;
const CAPTURED_FLASH_MS = 1200;

export default function CameraScreen() {
  const router = useRouter();
  const { reportId } = useLocalSearchParams<{ reportId: string }>();
  const { photos, addFromGallery, addFromCapture, canAddMore } = usePhotosForReport(reportId);
  const { hasPermission, requestPermission } = useCameraPermission();
  const { enabled: autoCaptureEnabled, armingMs: autoCaptureArmingMs } = useAutoCaptureSetting();
  const device = useCameraDevice('back');
  const [capturing, setCapturing] = useState(false);
  const [hint, setHint] = useState<QualityHint>('hold-still');
  const [justCaptured, setJustCaptured] = useState(false);

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  const photoOutput = usePhotoOutput();
  const hintValue = useSharedValue<QualityHint>('hold-still');
  // TEMPORARY for US-09 threshold tuning — remove once real cutoffs are set
  // in qualityHint.ts from scores logged on this phone.
  const lastLogTimeValue = useSharedValue(0);

  const frameOutput = useFrameOutput({
    targetResolution: CommonResolutions.VGA_4_3,
    pixelFormat: 'yuv',
    enablePreviewSizedOutputBuffers: true,
    onFrame(frame) {
      'worklet';
      const scores = PhotoQualityAnalyzer.analyze(frame);
      hintValue.value = deriveQualityHint(scores);

      const now = Date.now();
      if (now - lastLogTimeValue.value > 1000) {
        lastLogTimeValue.value = now;
        console.log('[quality-tuning]', JSON.stringify(scores));
      }

      frame.dispose();
    },
  });

  useAnimatedReaction(
    () => hintValue.value,
    (current: QualityHint, previous: QualityHint | null) => {
      if (current !== previous) {
        runOnJS(setHint)(current);
      }
    },
  );

  const performCapture = async (navigateBack: boolean) => {
    if (capturing || !canAddMore) {
      return;
    }

    setCapturing(true);
    try {
      const photo = await photoOutput.capturePhotoToFile({}, {});
      await addFromCapture(
        { path: photo.filePath, width: photo.width, height: photo.height },
        hint !== 'ready',
      );
      if (navigateBack) {
        router.back();
      } else {
        // Auto-capture stays on screen — closing it mid-framing would be
        // more surprising than the capture itself. The flash plus the
        // photo-count header update are the worker's cue to check/delete it
        // from the report form if it fired on the wrong thing.
        setJustCaptured(true);
        setTimeout(() => setJustCaptured(false), CAPTURED_FLASH_MS);
      }
    } finally {
      setCapturing(false);
    }
  };

  const handleManualCapture = () => performCapture(true);

  useAutoCapture({
    hint,
    enabled: autoCaptureEnabled && canAddMore && !capturing,
    armingMs: autoCaptureArmingMs,
    onCapture: () => performCapture(false),
  });

  const handlePickFromGallery = async () => {
    await addFromGallery();
    router.back();
  };

  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.messageContainer}>
        <Text style={styles.messageText}>Camera access is needed to take photos.</Text>
        <Pressable
          onPress={requestPermission}
          accessibilityRole="button"
          accessibilityLabel="Grant camera access"
          style={styles.primaryAction}
        >
          <Text style={styles.primaryActionText}>Grant access</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  if (!device) {
    return (
      <SafeAreaView style={styles.messageContainer}>
        <Text style={styles.messageText}>No camera available on this device.</Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.flex}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        outputs={[photoOutput, frameOutput]}
      />

      <SafeAreaView style={styles.overlay}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Close camera"
            style={styles.headerButton}
          >
            <Ionicons name="close" size={26} color="#fff" />
          </Pressable>
          <Text style={styles.headerTitle}>
            Photo {Math.min(photos.length + 1, MAX_PHOTOS)} of {MAX_PHOTOS}
          </Text>
          <View style={styles.headerButton} />
        </View>

        {justCaptured && (
          <View style={styles.capturedBanner} pointerEvents="none">
            <Text style={styles.capturedBannerText}>Captured</Text>
          </View>
        )}

        <View style={styles.frameGuide} pointerEvents="none">
          <View style={[styles.hintPill, hint === 'ready' && styles.hintPillReady]}>
            <Text style={styles.hintText}>{QUALITY_HINT_LABELS[hint]}</Text>
          </View>
        </View>

        <View style={styles.bottomBar}>
          {!canAddMore && <Text style={styles.limitText}>Photo limit reached (5)</Text>}
          <View style={styles.bottomBarRow}>
            <Pressable
              onPress={handlePickFromGallery}
              disabled={!canAddMore}
              accessibilityRole="button"
              accessibilityLabel="Add from gallery"
              style={[styles.galleryButton, !canAddMore && styles.controlDisabled]}
            >
              <Ionicons name="images-outline" size={24} color="#fff" />
            </Pressable>

            <Pressable
              onPress={handleManualCapture}
              disabled={capturing || !canAddMore}
              accessibilityRole="button"
              accessibilityLabel="Take photo"
              style={({ pressed }) => [
                styles.shutter,
                pressed && styles.shutterPressed,
                (capturing || !canAddMore) && styles.shutterDisabled,
              ]}
            />

            <View style={styles.galleryButton} />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#000' },
  messageContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  messageText: { fontSize: 15, color: colors.text, textAlign: 'center' },
  primaryAction: {
    minHeight: 48,
    minWidth: 160,
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  primaryActionText: { color: colors.primaryText, fontSize: 16, fontWeight: '700' },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  headerButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#fff' },
  capturedBanner: {
    alignSelf: 'center',
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(34,197,94,0.9)',
  },
  capturedBannerText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  frameGuide: {
    position: 'absolute',
    top: 72,
    left: 20,
    right: 20,
    bottom: 140,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.4)',
    borderRadius: 12,
    alignItems: 'center',
    paddingTop: 12,
  },
  hintPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  hintPillReady: {
    backgroundColor: 'rgba(34,197,94,0.85)',
  },
  hintText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  bottomBar: {
    alignItems: 'center',
    paddingBottom: 24,
    gap: 12,
  },
  limitText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  bottomBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
  },
  galleryButton: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlDisabled: { opacity: 0.4 },
  shutter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#fff',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  shutterPressed: { opacity: 0.8 },
  shutterDisabled: { opacity: 0.4 },
});
