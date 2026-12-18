import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/lib/theme';
import { INSPECTION_RESULTS, type InspectionResult } from '@/db/types';
import { useCurrentSession } from '@/features/auth/useCurrentSession';
import { useInspectionForm } from '@/features/reports/inspection/useInspectionForm';
import { startIncidentFromInspection } from '@/features/reports/inspection/startIncidentFromInspection';
import { usePhotosForReport } from '@/features/reports/shared/usePhotosForReport';

const INSPECTION_RESULT_LABELS: Record<InspectionResult, string> = {
  no_issues: 'No issues',
  issues_found: 'Issues found',
};

export default function InspectionReportScreen() {
  const router = useRouter();
  const { siteId, userId } = useCurrentSession();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const {
    reportId,
    area,
    setArea,
    inspectionResult,
    setInspectionResult,
    description,
    setDescription,
    locationText,
    setLocationText,
    locationAccuracyM,
    locationStatus,
    errors,
    submit,
  } = useInspectionForm(id);
  const { photos, addFromGallery, canAddMore } = usePhotosForReport(reportId);

  const handleSubmit = async () => {
    const result = await submit();
    if (result.success) {
      router.back();
    }
  };

  const handleStartIncident = async () => {
    const incidentReportId = await startIncidentFromInspection({
      inspectionReportId: reportId,
      area,
      siteId,
      userId,
    });
    router.push({ pathname: '/report/incident', params: { id: incidentReportId } });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.headerRow}>
            <Pressable
              onPress={() => router.back()}
              accessibilityRole="button"
              accessibilityLabel="Back"
              style={styles.backButton}
            >
              <Text style={styles.backButtonText}>‹</Text>
            </Pressable>
            <Text style={styles.title}>{id ? 'Inspection' : 'New Inspection'}</Text>
          </View>
          <Text style={styles.subtitle} numberOfLines={1} ellipsizeMode="tail">
            {id ? area || 'Area not set yet' : 'Draft saved on this phone'}
          </Text>

          <Text style={styles.label}>Area inspected</Text>
          <TextInput
            value={area}
            onChangeText={setArea}
            style={styles.input}
            accessibilityLabel="Area inspected"
          />
          {errors.area && <Text style={styles.errorText}>{errors.area}</Text>}

          <Text style={styles.label}>Result</Text>
          <View style={styles.chipGrid}>
            {INSPECTION_RESULTS.map((value) => {
              const active = value === inspectionResult;
              return (
                <Pressable
                  key={value}
                  onPress={() => setInspectionResult(value)}
                  accessibilityRole="button"
                  accessibilityLabel={INSPECTION_RESULT_LABELS[value]}
                  accessibilityState={{ selected: active }}
                  style={[styles.chip, active ? styles.chipActive : styles.chipInactive]}
                >
                  <Text style={active ? styles.chipTextActive : styles.chipTextInactive}>
                    {INSPECTION_RESULT_LABELS[value]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {errors.inspectionResult && (
            <Text style={styles.errorText}>{errors.inspectionResult}</Text>
          )}

          {inspectionResult === 'issues_found' && (
            <View style={styles.calloutCard}>
              <Text style={styles.calloutTitle}>Issue found. Report it as an incident?</Text>
              <Text style={styles.calloutBody}>
                The area and photos will be copied into a new incident report.
              </Text>
              <Pressable
                onPress={handleStartIncident}
                accessibilityRole="button"
                accessibilityLabel="Start incident report"
                style={styles.primaryAction}
              >
                <Text style={styles.primaryActionText}>Start incident report</Text>
              </Pressable>
            </View>
          )}

          <Text style={styles.label}>Notes (optional)</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            multiline
            style={styles.textArea}
            accessibilityLabel="Notes"
          />

          <Text style={styles.label}>Location</Text>
          {locationStatus === 'available' && (
            <Text style={styles.helper}>
              GPS captured{locationAccuracyM ? ` . +/- ${locationAccuracyM.toFixed(1)} m` : ''}
            </Text>
          )}
          {locationStatus === 'unavailable' && (
            <Text style={styles.helper}>GPS unavailable - type a location below</Text>
          )}
          <TextInput
            value={locationText}
            onChangeText={setLocationText}
            placeholder="Location"
            style={styles.input}
            accessibilityLabel="Location"
          />

          <Text style={styles.label}>Photos ({photos.length}) of 5</Text>
          <View style={styles.photoRow}>
            {photos.map((photo) => (
              <Image key={photo.id} source={{ uri: photo.localUri }} style={styles.photoThumb} />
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

          <Pressable
            onPress={handleSubmit}
            accessibilityRole="button"
            accessibilityLabel="Submit inspection"
            style={styles.primaryAction}
          >
            <Text style={styles.primaryActionText}>Submit inspection</Text>
          </Pressable>
          <Text style={styles.footer}>
            No signal? It will send automatically when you&rsquo;re back online.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: 24, gap: 4 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  backButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -12,
  },
  backButtonText: { fontSize: 28, color: colors.text },
  title: { fontSize: 24, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 13, color: colors.textMuted, marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginTop: 16, marginBottom: 8 },
  helper: { fontSize: 13, color: colors.textMuted, marginBottom: 8 },
  errorText: { fontSize: 13, color: colors.errorText, marginTop: 4 },
  calloutCard: {
    borderWidth: 1,
    borderColor: colors.errorBorder,
    borderRadius: 10,
    padding: 16,
    marginTop: 12,
  },
  calloutTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginBottom: 4 },
  calloutBody: { fontSize: 13, color: colors.textMuted, marginBottom: 12 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 48,
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
  },
  chipActive: { backgroundColor: colors.chipBackground, borderColor: colors.chipBackground },
  chipInactive: { backgroundColor: colors.chipBackgroundInactive, borderColor: colors.border },
  chipTextActive: { color: colors.chipText, fontWeight: '600' },
  chipTextInactive: { color: colors.chipTextInactive, fontWeight: '600' },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 16,
    color: colors.text,
  },
  textArea: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: colors.text,
    textAlignVertical: 'top',
  },
  photoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  photoThumb: { width: 72, height: 72, borderRadius: 8 },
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
  primaryAction: {
    minHeight: 48,
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  primaryActionText: { color: colors.primaryText, fontSize: 16, fontWeight: '700' },
  footer: { fontSize: 13, color: colors.textMuted, textAlign: 'center', marginTop: 12 },
});
