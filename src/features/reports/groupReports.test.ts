import { groupReports, type Report } from './groupReports';

function makeReport(overrides: Partial<Report>): Report {
  return {
    id: 'report-1',
    type: 'incident',
    siteId: 'site-1',
    userId: 'user-1',
    category: null,
    severity: null,
    peopleInvolved: null,
    area: null,
    inspectionResult: null,
    occurredAt: new Date('2026-11-01T10:00:00Z'),
    description: null,
    latitude: null,
    longitude: null,
    locationAccuracyM: null,
    locationText: null,
    suggestedCategory: null,
    suggestionConfidence: null,
    modelVersion: null,
    status: 'draft',
    syncAttempts: 0,
    lastError: null,
    nextSyncAttemptAt: null,
    createdAt: new Date('2026-11-01T10:00:00Z'),
    updatedAt: new Date('2026-11-01T10:00:00Z'),
    syncedAt: null,
    ...overrides,
  };
}

describe('groupReports', () => {
  it('separates drafts from everything else', () => {
    const draft = makeReport({ id: 'draft', status: 'draft' });
    const synced = makeReport({ id: 'synced', status: 'synced' });

    const { drafts, recent } = groupReports([draft, synced], 'all');

    expect(drafts).toEqual([draft]);
    expect(recent).toEqual([synced]);
  });

  it('filters to not-synced reports, excluding drafts from the "recent" bucket only by status', () => {
    const queued = makeReport({ id: 'queued', status: 'queued' });
    const synced = makeReport({ id: 'synced', status: 'synced' });

    const { recent } = groupReports([queued, synced], 'not_synced');

    expect(recent).toEqual([queued]);
  });

  it('filters by report type', () => {
    const incident = makeReport({ id: 'incident', status: 'synced', type: 'incident' });
    const inspection = makeReport({ id: 'inspection', status: 'synced', type: 'inspection' });

    expect(groupReports([incident, inspection], 'incidents').recent).toEqual([incident]);
    expect(groupReports([incident, inspection], 'inspections').recent).toEqual([inspection]);
  });

  it('returns empty groups for an empty input', () => {
    expect(groupReports([], 'all')).toEqual({ drafts: [], recent: [] });
  });
});
