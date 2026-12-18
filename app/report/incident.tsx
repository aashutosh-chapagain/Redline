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
import { INCIDENT_CATEGORIES, SEVERITIES } from '@/db/types';
import { useIncidentForm } from '@/features/reports/incident/useIncidentForm';
import { usePhotosForReport } from '@/features/reports/shared/usePhotosForReport';

export default function IncidentReportScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const {
    reportId,
    category,
    setCategory,
    severity,
    setSeverity,
    description,
    setDescription,
    peopleInvolved,
    setPeopleInvolved,
    locationText,
    setLocationText,
    locationAccuracyM,
    locationStatus,
    errors,
    submit,
  } = useIncidentForm(id);
  const { photos, addFromGallery, canAddMore } = usePhotosForReport(reportId);

  const handleSubmit = async () => {
    const result = await submit();
    if (result.success) {
      router.back();
    }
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
            <Text style={styles.title}>{id ? 'Incident' : 'New Incident'}</Text>
          </View>
          <Text style={styles.subtitle} numberOfLines={1} ellipsizeMode="tail">
            {id
              ? `${category ?? 'No category yet'}${severity ? ` · ${severity}` : ''}`
              : 'Draft saved on this phone'}
          </Text>

          <Text style={styles.label}>Category</Text>
          <View style={styles.chipGrid}>
            {INCIDENT_CATEGORIES.map((value) => {
              const active = value === category;
              return (
                <Pressable
                  key={value}
                  onPress={() => setCategory(value)}
                  accessibilityRole="button"
                  accessibilityLabel={value}
                  accessibilityState={{ selected: active }}
                  style={[styles.chip, active ? styles.chipActive : styles.chipInactive]}
                >
                  <Text style={active ? styles.chipTextActive : styles.chipTextInactive}>
                    {value}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {errors.category && <Text style={styles.errorText}>{errors.category}</Text>}

          <Text style={styles.label}>Severity</Text>
          <View style={styles.chipGrid}>
            {SEVERITIES.map((value) => {
              const active = value === severity;
              return (
                <Pressable
                  key={value}
                  onPress={() => setSeverity(value)}
                  accessibilityRole="button"
                  accessibilityLabel={value}
                  accessibilityState={{ selected: active }}
                  style={[styles.chip, active ? styles.chipActive : styles.chipInactive]}
                >
                  <Text style={active ? styles.chipTextActive : styles.chipTextInactive}>
                    {value}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {errors.severity && <Text style={styles.errorText}>{errors.severity}</Text>}

          <Text style={styles.label}>Description</Text>
          <TextInput
            value={description}
            onChangeText={setDescription}
            multiline
            style={styles.textArea}
            accessibilityLabel="Description"
          />
          {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}

          <Text style={styles.label}>People involved (optional)</Text>
          <TextInput
            value={peopleInvolved}
            onChangeText={setPeopleInvolved}
            style={styles.input}
            accessibilityLabel="People involved"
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
            accessibilityLabel="Submit report"
            style={styles.primaryAction}
          >
            <Text style={styles.primaryActionText}>Submit report</Text>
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
