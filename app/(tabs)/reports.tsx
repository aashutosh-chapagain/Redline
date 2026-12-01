import { FlashList } from '@shopify/flash-list';
import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/lib/theme';
import { useReportList } from '@/features/reports/useReportList';
import { REPORT_LIST_FILTER_LABELS } from '@/features/reports/groupReports';
import type { Report } from '@/features/reports/groupReports';
import { useRouter } from 'expo-router';

type ListEntry =
  { kind: 'header'; key: string; title: string } | { kind: 'report'; key: string; report: Report };

const STATUS_STYLES: Record<Report['status'], { background: string; text: string; label: string }> =
  {
    draft: {
      background: colors.statusDraftBackground,
      text: colors.statusDraftText,
      label: 'Draft',
    },
    queued: {
      background: colors.statusQueuedBackground,
      text: colors.statusQueuedText,
      label: 'Queued',
    },
    syncing: {
      background: colors.statusQueuedBackground,
      text: colors.statusQueuedText,
      label: 'Syncing',
    },
    synced: {
      background: colors.statusSyncedBackground,
      text: colors.statusSyncedText,
      label: 'Synced',
    },
    failed: {
      background: colors.statusFailedBackground,
      text: colors.statusFailedText,
      label: 'Failed',
    },
  };

function formatRelativeTime(date: Date, now = new Date()): string {
  const diffMin = Math.round((now.getTime() - date.getTime()) / 60000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) return `${diffHours} hr ago`;
  const diffDays = Math.round(diffHours / 24);
  return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
}

function formatReportTimestamp(date: Date, now = new Date()): string {
  const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  if (date.toDateString() === now.toDateString()) return `Today ${time}`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return `Yesterday ${time}`;
  return `${date.toLocaleDateString([], { weekday: 'short' })} ${time}`;
}

function reportTitle(report: Report): string {
  if (report.type === 'inspection') {
    return `Inspection · ${report.inspectionResult === 'issues_found' ? 'Issues found' : 'No issues'}`;
  }
  return `${report.category ?? 'Incident · no category yet'}${report.severity ? ` · ${report.severity}` : ''}`;
}

function reportEditRoute(report: Report): '/report/incident' | '/report/inspection' {
  return report.type === 'inspection' ? '/report/inspection' : '/report/incident';
}

export default function ReportsScreen() {
  const { filters, filter, setFilter, drafts, recent, deleteReport } = useReportList();
  const router = useRouter();

  const confirmDeleteDraft = (report: Report) => {
    Alert.alert(
      'Delete draft?',
      `"${reportTitle(report)}" will be permanently deleted. This can't be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteReport(report.id) },
      ],
    );
  };

  const listData: ListEntry[] = [];
  if (drafts.length > 0) {
    listData.push({ kind: 'header', key: 'header-drafts', title: 'DRAFTS' });
    drafts.forEach((report) => listData.push({ kind: 'report', key: report.id, report }));
  }
  if (recent.length > 0) {
    listData.push({ kind: 'header', key: 'header-recent', title: 'RECENT' });
    recent.forEach((report) => listData.push({ kind: 'report', key: report.id, report }));
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>My reports</Text>
          <View
            style={styles.settingsIcon}
            accessibilityLabel="Settings"
            accessibilityRole="button"
          />
        </View>
        <Text style={styles.subtitle}>Site: [SITE NAME] · change in Settings</Text>
      </View>

      <View style={styles.filters}>
        {filters.map((value) => {
          const active = value === filter;
          return (
            <Pressable
              key={value}
              onPress={() => setFilter(value)}
              accessibilityRole="button"
              accessibilityLabel={`Filter: ${REPORT_LIST_FILTER_LABELS[value]}`}
              accessibilityState={{ selected: active }}
              style={[
                styles.filterChip,
                active ? styles.filterChipActive : styles.filterChipInactive,
              ]}
            >
              <Text style={active ? styles.filterChipTextActive : styles.filterChipTextInactive}>
                {REPORT_LIST_FILTER_LABELS[value]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlashList<ListEntry>
        data={listData}
        keyExtractor={(item) => item.key}
        getItemType={(item) => item.kind}
        contentContainerStyle={styles.listContent}
        maintainVisibleContentPosition={{ disabled: true }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              No reports yet. Create your first incident or inspection report below.
            </Text>
          </View>
        }
        ListFooterComponent={
          listData.length > 0 ? <Text style={styles.pullToSync}>Pull down to sync now</Text> : null
        }
        renderItem={({ item }) => {
          if (item.kind === 'header') {
            return <Text style={styles.sectionHeader}>{item.title}</Text>;
          }

          const { report } = item;
          const status = STATUS_STYLES[report.status];

          if (report.status === 'draft') {
            return (
              <Pressable
                onPress={() =>
                  router.push({ pathname: reportEditRoute(report), params: { id: report.id } })
                }
                accessibilityRole="button"
                accessibilityLabel={`Continue draft: ${reportTitle(report)}`}
                style={styles.draftCard}
              >
                <View style={styles.draftCardBody}>
                  <Text style={styles.reportTitle}>{reportTitle(report)}</Text>
                  <Text style={styles.reportSubtitle}>
                    Edited {formatRelativeTime(report.updatedAt)}
                  </Text>
                </View>
                <View style={[styles.statusPill, { backgroundColor: status.background }]}>
                  <Text style={[styles.statusPillText, { color: status.text }]}>
                    {status.label}
                  </Text>
                </View>
                <Pressable
                  onPress={() => confirmDeleteDraft(report)}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete draft: ${reportTitle(report)}`}
                  style={styles.deleteButton}
                >
                  <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
                </Pressable>
              </Pressable>
            );
          }

          const accentColor =
            report.severity === 'High' || report.severity === 'Critical'
              ? colors.severityHigh
              : colors.severityNeutral;

          const rowContent = (
            <>
              <View style={[styles.accentBar, { backgroundColor: accentColor }]} />
              <View style={styles.reportBody}>
                <Text style={styles.reportTitle}>{reportTitle(report)}</Text>
                <Text style={styles.reportSubtitle}>
                  {formatReportTimestamp(report.occurredAt)}
                  {report.locationText ? ` · ${report.locationText}` : ''}
                </Text>
              </View>
              <View style={[styles.statusPill, { backgroundColor: status.background }]}>
                <Text style={[styles.statusPillText, { color: status.text }]}>{status.label}</Text>
              </View>
            </>
          );

          const isEditable = report.status === 'queued' || report.status === 'failed';

          if (isEditable) {
            return (
              <Pressable
                onPress={() =>
                  router.push({ pathname: reportEditRoute(report), params: { id: report.id } })
                }
                accessibilityRole="button"
                accessibilityLabel={`Edit report: ${reportTitle(report)}`}
                style={styles.reportRow}
              >
                {rowContent}
              </Pressable>
            );
          }

          return <View style={styles.reportRow}>{rowContent}</View>;
        }}
      />

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Report incident"
          style={styles.primaryAction}
          onPress={() => router.push('/report/incident')}
        >
          <Text style={styles.primaryActionText}>+ Report incident</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Inspection"
          style={styles.secondaryAction}
          onPress={() => router.push('/report/inspection')}
        >
          <Text style={styles.secondaryActionText}>Inspection</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
  },
  settingsIcon: {
    width: 32,
    height: 32,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  filterChip: {
    minHeight: 40,
    paddingHorizontal: 16,
    justifyContent: 'center',
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipActive: {
    backgroundColor: colors.chipBackground,
    borderColor: colors.chipBackground,
  },
  filterChipInactive: {
    backgroundColor: colors.chipBackgroundInactive,
    borderColor: colors.border,
  },
  filterChipTextActive: {
    color: colors.chipText,
    fontWeight: '600',
  },
  filterChipTextInactive: {
    color: colors.chipTextInactive,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textMuted,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyState: {
    paddingVertical: 48,
    alignItems: 'center',
  },
  emptyStateText: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 20,
  },
  draftCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
  },
  draftCardBody: {
    flex: 1,
    marginRight: 12,
  },
  deleteButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  accentBar: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: 2,
    marginRight: 12,
  },
  reportBody: {
    flex: 1,
    marginRight: 12,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  reportSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
  },
  statusPill: {
    minHeight: 28,
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderRadius: 14,
  },
  statusPillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  pullToSync: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 16,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  primaryAction: {
    flex: 1,
    minHeight: 48,
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionText: {
    color: colors.primaryText,
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryAction: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.text,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
});
