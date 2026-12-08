import { getRemotePhotoPath, toPhotoPayload, toReportPayload } from './payloadMapping';
import type { photos, reports } from '@/db/schema';

type Report = typeof reports.$inferSelect;
type Photo = typeof photos.$inferSelect;

function makeReport(overrides: Partial<Report> = {}): Report {
  return {
    id: 'report-1',
    type: 'incident',
    siteId: 'site-1',
    userId: 'user-1',
    category: 'Near miss',
    severity: 'Low',
    peopleInvolved: null,
    area: null,
    inspectionResult: null,
    occurredAt: new Date('2026-11-01T10:00:00.000Z'),
    description: 'Loader reversed without a spotter.',
    latitude: -30.7489,
    longitude: 121.4656,
    locationAccuracyM: 5,
    locationText: null,
    suggestedCategory: null,
    suggestionConfidence: null,
    modelVersion: null,
    status: 'queued',
    syncAttempts: 0,
    lastError: null,
    nextSyncAttemptAt: null,
    createdAt: new Date('2026-11-01T10:00:00.000Z'),
    updatedAt: new Date('2026-11-01T10:05:00.000Z'),
    syncedAt: null,
    ...overrides,
  };
}

function makePhoto(overrides: Partial<Photo> = {}): Photo {
  return {
    id: 'photo-1',
    reportId: 'report-1',
    localUri: 'file:///var/mobile/photo.jpg',
    remotePath: null,
    width: 1920,
    height: 1080,
    brightnessScore: 0.6,
    sharpnessScore: 0.8,
    lowQuality: false,
    uploadStatus: 'pending',
    createdAt: new Date('2026-11-01T10:01:00.000Z'),
    ...overrides,
  };
}

describe('toReportPayload', () => {
  it('maps local fields to the Supabase column names, dates as ISO strings', () => {
    const payload = toReportPayload(makeReport());

    expect(payload).toEqual({
      id: 'report-1',
      type: 'incident',
      site_id: 'site-1',
      user_id: 'user-1',
      category: 'Near miss',
      severity: 'Low',
      people_involved: null,
      area: null,
      inspection_result: null,
      occurred_at: '2026-11-01T10:00:00.000Z',
      description: 'Loader reversed without a spotter.',
      latitude: -30.7489,
      longitude: 121.4656,
      location_accuracy_m: 5,
      location_text: null,
      suggested_category: null,
      suggestion_confidence: null,
      model_version: null,
      created_at: '2026-11-01T10:00:00.000Z',
      updated_at: '2026-11-01T10:05:00.000Z',
    });
  });

  it('never includes phone-only sync-lifecycle fields', () => {
    const payload = toReportPayload(makeReport());

    expect(payload).not.toHaveProperty('status');
    expect(payload).not.toHaveProperty('syncAttempts');
    expect(payload).not.toHaveProperty('lastError');
    expect(payload).not.toHaveProperty('nextSyncAttemptAt');
    expect(payload).not.toHaveProperty('syncedAt');
  });
});

describe('toPhotoPayload', () => {
  it('maps local fields plus the given remote path', () => {
    const payload = toPhotoPayload(makePhoto(), 'user-1/photo-1.jpg');

    expect(payload).toEqual({
      id: 'photo-1',
      report_id: 'report-1',
      remote_path: 'user-1/photo-1.jpg',
      width: 1920,
      height: 1080,
      brightness_score: 0.6,
      sharpness_score: 0.8,
      low_quality: false,
      created_at: '2026-11-01T10:01:00.000Z',
    });
  });

  it('never includes phone-only fields', () => {
    const payload = toPhotoPayload(makePhoto(), 'user-1/photo-1.jpg');

    expect(payload).not.toHaveProperty('localUri');
    expect(payload).not.toHaveProperty('uploadStatus');
  });
});

describe('getRemotePhotoPath', () => {
  it('uses the photo id and extension under the user id folder', () => {
    const path = getRemotePhotoPath(
      'user-1',
      makePhoto({ id: 'photo-9', localUri: 'file:///x/y.png' }),
    );

    expect(path).toBe('user-1/photo-9.png');
  });

  it('falls back to jpg when the local uri has no extension', () => {
    const path = getRemotePhotoPath(
      'user-1',
      makePhoto({ id: 'photo-9', localUri: 'file:///x/noext' }),
    );

    expect(path).toBe('user-1/photo-9.jpg');
  });
});
