import { colors } from '@/lib/theme';
import type { ReportStatus } from '@/db/types';

export const STATUS_STYLES: Record<
  ReportStatus,
  { background: string; text: string; label: string }
> = {
  draft: { background: colors.statusDraftBackground, text: colors.statusDraftText, label: 'Draft' },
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

export function isEditable(status: ReportStatus): boolean {
  return status === 'draft' || status === 'queued' || status === 'failed';
}
