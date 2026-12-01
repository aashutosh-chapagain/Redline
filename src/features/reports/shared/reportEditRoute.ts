import type { Report } from '@/features/reports/groupReports';

export function reportEditRoute(report: Report): '/report/incident' | '/report/inspection' {
  return report.type === 'inspection' ? '/report/inspection' : '/report/incident';
}
