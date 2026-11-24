import type { reports } from '@/db/schema';

export type Report = typeof reports.$inferSelect;

export const REPORT_LIST_FILTERS = ['all', 'not_synced', 'incidents', 'inspections'] as const;
export type ReportListFilter = (typeof REPORT_LIST_FILTERS)[number];

export const REPORT_LIST_FILTER_LABELS: Record<ReportListFilter, string> = {
  all: 'All',
  not_synced: 'Not synced',
  incidents: 'Incidents',
  inspections: 'Inspections',
};

function matchesFilter(report: Report, filter: ReportListFilter): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'not_synced':
      return report.status !== 'synced';
    case 'incidents':
      return report.type === 'incident';
    case 'inspections':
      return report.type === 'inspection';
  }
}

export function groupReports(allReports: Report[], filter: ReportListFilter) {
  const filtered = allReports.filter((report) => matchesFilter(report, filter));

  return {
    drafts: filtered.filter((report) => report.status === 'draft'),
    recent: filtered.filter((report) => report.status !== 'draft'),
  };
}
