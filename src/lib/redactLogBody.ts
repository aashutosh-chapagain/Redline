// Masked rather than omitted, so the logged shape still shows which fields
// a response carried.
const REDACTED_KEYS = new Set([
  'access_token',
  'refresh_token',
  'email',
  'description',
  'location_text',
  'latitude',
  'longitude',
]);

export function redact(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redact);
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, nested]) => [
        key,
        REDACTED_KEYS.has(key) ? '[redacted]' : redact(nested),
      ]),
    );
  }

  return value;
}
