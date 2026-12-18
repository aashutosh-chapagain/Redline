import { redact } from './redactLogBody';

describe('redact', () => {
  it('masks tokens, email, and report location/description fields', () => {
    expect(
      redact({
        access_token: 'secret-token',
        refresh_token: 'secret-refresh',
        email: 'worker@company.com.au',
        description: 'A forklift tipped over near bay 3',
        location_text: 'Bay 3',
        latitude: -31.95,
        longitude: 115.86,
        status: 'synced',
      }),
    ).toEqual({
      access_token: '[redacted]',
      refresh_token: '[redacted]',
      email: '[redacted]',
      description: '[redacted]',
      location_text: '[redacted]',
      latitude: '[redacted]',
      longitude: '[redacted]',
      status: 'synced',
    });
  });

  it('redacts nested objects and arrays', () => {
    expect(
      redact({
        user: { email: 'worker@company.com.au', role: 'worker' },
        reports: [{ description: 'Near miss on the loading dock' }],
      }),
    ).toEqual({
      user: { email: '[redacted]', role: 'worker' },
      reports: [{ description: '[redacted]' }],
    });
  });

  it('passes through primitives and non-JSON bodies unchanged', () => {
    expect(redact('plain text body')).toBe('plain text body');
    expect(redact(null)).toBeNull();
    expect(redact(42)).toBe(42);
  });
});
