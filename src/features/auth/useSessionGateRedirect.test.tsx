import { renderHook } from '@testing-library/react-native';
import { Redirect } from 'expo-router';
import { useSessionGateRedirect } from './useSessionGateRedirect';
import { useSessionStore } from '@/features/auth/sessionStore';

jest.mock('@/lib/supabase', () => ({
  supabase: { auth: { getSession: jest.fn() } },
}));

jest.mock('@/features/auth/currentSite', () => ({
  getCurrentSiteId: jest.fn(),
}));

describe('useSessionGateRedirect', () => {
  beforeEach(() => {
    useSessionStore.setState({ status: 'loading', userId: null, siteId: null });
  });

  it('redirects to sign-in when signed out', async () => {
    useSessionStore.setState({ status: 'signed-out', userId: null, siteId: null });

    const { result } = await renderHook(() => useSessionGateRedirect());

    expect(result.current?.type).toBe(Redirect);
    expect(result.current?.props).toMatchObject({ href: '/(auth)/sign-in' });
  });

  it('redirects to select-site when ready but no site is chosen', async () => {
    useSessionStore.setState({ status: 'ready', userId: 'user-1', siteId: null });

    const { result } = await renderHook(() => useSessionGateRedirect());

    expect(result.current?.type).toBe(Redirect);
    expect(result.current?.props).toMatchObject({ href: '/(auth)/select-site' });
  });

  it('returns null once signed in with a chosen site', async () => {
    useSessionStore.setState({ status: 'ready', userId: 'user-1', siteId: 'site-1' });

    const { result } = await renderHook(() => useSessionGateRedirect());

    expect(result.current).toBeNull();
  });
});
