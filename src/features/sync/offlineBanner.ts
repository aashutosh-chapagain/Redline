// US-18: "A banner shows 'Offline · 3 reports waiting' when relevant" —
// only while offline AND there's something actually queued; a failed
// report isn't "waiting" in this sense, it needs a Retry tap.
export function getOfflineBannerText(isConnected: boolean, queuedCount: number): string | null {
  if (isConnected || queuedCount === 0) {
    return null;
  }

  const reportWord = queuedCount === 1 ? 'report' : 'reports';
  return `Offline · ${queuedCount} ${reportWord} waiting`;
}
