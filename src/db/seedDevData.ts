import { db } from './client';
import { reports, sites, users } from './schema';

export const DEV_SITE_ID = 'dev-site-1';
export const DEV_USER_ID = 'dev-user-1';

function hoursAgo(hours: number): Date {
  return new Date(Date.now() - hours * 60 * 60 * 1000);
}

export async function seedDevData(): Promise<void> {
  if (!__DEV__) return;

  const existing = await db.select().from(reports).limit(1);
  if (existing.length > 0) return;

  await db.insert(sites).values({
    id: DEV_SITE_ID,
    name: 'Kalgoorlie Haul Site',
    latitude: -30.7489,
    longitude: 121.4656,
  });

  await db.insert(users).values({
    id: DEV_USER_ID,
    email: 'worker@example.com',
    name: 'Test Worker',
    role: 'worker',
    siteIds: [DEV_SITE_ID],
  });

  await db.insert(reports).values([
    {
      id: 'dev-report-draft',
      type: 'incident',
      siteId: DEV_SITE_ID,
      userId: DEV_USER_ID,
      occurredAt: hoursAgo(0.1),
      description: 'Loader reversed near the wash bay without a spotter.',
      status: 'draft',
      createdAt: hoursAgo(0.1),
      updatedAt: hoursAgo(0.1),
    },
    {
      id: 'dev-report-failed',
      type: 'incident',
      siteId: DEV_SITE_ID,
      userId: DEV_USER_ID,
      category: 'Near miss',
      severity: 'High',
      occurredAt: hoursAgo(2),
      description: 'Forklift reversed out of bay 3 while a worker crossed behind it. No contact.',
      locationText: 'Workshop bay 3',
      status: 'failed',
      syncAttempts: 5,
      lastError: 'The connection dropped 5 times.',
      createdAt: hoursAgo(2),
      updatedAt: hoursAgo(2),
    },
    {
      id: 'dev-report-queued',
      type: 'incident',
      siteId: DEV_SITE_ID,
      userId: DEV_USER_ID,
      category: 'Hazard',
      severity: 'Medium',
      occurredAt: hoursAgo(5),
      description: 'Loose rock on the haul road shoulder.',
      locationText: 'Haul road north',
      status: 'queued',
      createdAt: hoursAgo(5),
      updatedAt: hoursAgo(5),
    },
    {
      id: 'dev-report-inspection',
      type: 'inspection',
      siteId: DEV_SITE_ID,
      userId: DEV_USER_ID,
      area: 'Crusher area',
      inspectionResult: 'no_issues',
      occurredAt: hoursAgo(24),
      locationText: 'Crusher area',
      status: 'queued',
      createdAt: hoursAgo(24),
      updatedAt: hoursAgo(24),
    },
    {
      id: 'dev-report-synced',
      type: 'incident',
      siteId: DEV_SITE_ID,
      userId: DEV_USER_ID,
      category: 'Injury',
      severity: 'Low',
      occurredAt: hoursAgo(72),
      description: 'Minor cut while handling equipment.',
      locationText: 'Workshop bay 1',
      status: 'synced',
      createdAt: hoursAgo(72),
      updatedAt: hoursAgo(72),
      syncedAt: hoursAgo(71),
    },
  ]);
}
