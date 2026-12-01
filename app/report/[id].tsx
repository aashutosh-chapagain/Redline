import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/lib/theme';
import { useReportDetail } from '@/features/reports/shared/useReportDetail';
import { STATUS_STYLES, isEditable } from '@/features/reports/shared/statusDisplay';
import { formatReportTimestamp } from '@/features/reports/shared/formatReportDate';
import { reportEditRoute } from '@/features/reports/shared/reportEditRoute';

function Field({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value}</Text>
      {hint && <Text style={styles.fieldHint}>{hint}</Text>}
    </View>
  );
}

export default function ReportDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { report, photos, retry } = useReportDetail(id);
  const [fullScreenUri, setFullScreenUri] = useState<string | null>(null);

  if (!report) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Text style={styles.notFound}>Report not found</Text>
      </SafeAreaView>
    );
  }

  const status = STATUS_STYLES[report.status];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.headerRow}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>‹</Text>
        </Pressable>
        <Text style={styles.title}>{report.type === 'incident' ? 'Incident' : 'Inspection'}</Text>
        <View style={[styles.statusPill, { backgroundColor: status.background }]}>
          <Text style={[styles.statusPillText, { color: status.text }]}>{status.label}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {report.type === 'incident' ? (
          <>
            <Field label="Category" value={report.category ?? '—'} />
            <Field label="Severity" value={report.severity ?? '—'} />
            <Field label="People involved" value={report.peopleInvolved ?? '—'} />
          </>
        ) : (
          <>
            <Field label="Area inspected" value={report.area ?? '—'} />
            <Field
              label="Result"
              value={report.inspectionResult === 'issues_found' ? 'Issues found' : 'No issues'}
            />
          </>
        )}
        <Field label="Occurred" value={formatReportTimestamp(report.occurredAt)} />
        <Field
          label={report.type === 'incident' ? 'Description' : 'Notes'}
          value={report.description ?? '—'}
        />
        <Field
          label="Location"
          value={report.locationText ?? '—'}
          hint={
            report.latitude != null && report.longitude != null
              ? `${report.latitude.toFixed(5)}, ${report.longitude.toFixed(5)}${
                  report.locationAccuracyM ? ` · ±${report.locationAccuracyM.toFixed(1)} m` : ''
                }`
              : undefined
          }
        />

        <Text style={styles.fieldLabel}>Photos ({photos.length})</Text>
        <View style={styles.photoRow}>
          {photos.map((photo) => (
            <Pressable
              key={photo.id}
              onPress={() => setFullScreenUri(photo.localUri)}
              accessibilityRole="button"
              accessibilityLabel="View photo full-screen"
              style={styles.photoThumb}
            >
              <Image source={{ uri: photo.localUri }} style={StyleSheet.absoluteFill} />
              {photo.lowQuality && (
                <View style={styles.lowQualityBadge}>
                  <Text style={styles.lowQualityBadgeText}>Low quality</Text>
                </View>
              )}
            </Pressable>
          ))}
        </View>

        <View style={styles.actionArea}>
          {report.status === 'failed' && (
            <>
              <Text style={styles.errorMessage}>{report.lastError ?? 'Upload failed.'}</Text>
              <Pressable
                onPress={retry}
                accessibilityRole="button"
                accessibilityLabel="Retry sync"
                style={styles.primaryAction}
              >
                <Text style={styles.primaryActionText}>Retry</Text>
              </Pressable>
            </>
          )}
          {report.status === 'syncing' && <Text style={styles.helper}>Syncing…</Text>}
          {report.status === 'synced' && report.syncedAt && (
            <Text style={styles.helper}>Synced {formatReportTimestamp(report.syncedAt)}</Text>
          )}
          {isEditable(report.status) && (
            <Pressable
              onPress={() =>
                router.push({ pathname: reportEditRoute(report), params: { id: report.id } })
              }
              accessibilityRole="button"
              accessibilityLabel="Edit report"
              style={styles.secondaryAction}
            >
              <Text style={styles.secondaryActionText}>Edit</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      <Modal
        visible={fullScreenUri != null}
        transparent
        onRequestClose={() => setFullScreenUri(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setFullScreenUri(null)}>
          {fullScreenUri && (
            <Image
              source={{ uri: fullScreenUri }}
              style={styles.fullScreenImage}
              resizeMode="contain"
            />
          )}
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  notFound: { padding: 24, fontSize: 15, color: colors.textMuted },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  backButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -12,
  },
  backButtonText: { fontSize: 28, color: colors.text },
  title: { flex: 1, fontSize: 24, fontWeight: '700', color: colors.text },
  statusPill: {
    minHeight: 28,
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderRadius: 14,
  },
  statusPillText: { fontSize: 13, fontWeight: '700' },
  content: { padding: 24, gap: 4 },
  field: { marginBottom: 16 },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: 4,
  },
  fieldValue: { fontSize: 16, color: colors.text },
  fieldHint: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  photoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8, marginBottom: 16 },
  photoThumb: { width: 72, height: 72, borderRadius: 8, overflow: 'hidden' },
  lowQualityBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: colors.errorBackground,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  lowQualityBadgeText: { fontSize: 10, fontWeight: '700', color: colors.errorText },
  actionArea: { marginTop: 8, gap: 12 },
  errorMessage: { fontSize: 14, color: colors.errorText },
  primaryAction: {
    minHeight: 48,
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionText: { color: colors.primaryText, fontSize: 16, fontWeight: '700' },
  secondaryAction: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.text,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionText: { color: colors.text, fontSize: 16, fontWeight: '700' },
  helper: { fontSize: 14, color: colors.textMuted },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullScreenImage: { width: '100%', height: '100%' },
});
