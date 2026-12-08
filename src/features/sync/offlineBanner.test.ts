import { getOfflineBannerText } from './offlineBanner';

describe('getOfflineBannerText', () => {
  it('shows nothing while online, regardless of queued count', () => {
    expect(getOfflineBannerText(true, 3)).toBeNull();
  });

  it('shows nothing while offline with nothing queued', () => {
    expect(getOfflineBannerText(false, 0)).toBeNull();
  });

  it('uses singular wording for exactly one queued report', () => {
    expect(getOfflineBannerText(false, 1)).toBe('Offline · 1 report waiting');
  });

  it('uses plural wording for multiple queued reports', () => {
    expect(getOfflineBannerText(false, 3)).toBe('Offline · 3 reports waiting');
  });
});
