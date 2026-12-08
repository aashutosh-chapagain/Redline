import { useSessionStore } from './sessionStore';
import { supabase } from '@/lib/supabase';
import { getCurrentSiteId } from '@/features/auth/currentSite';

jest.mock('@/lib/supabase', () => ({
  supabase: { auth: { getSession: jest.fn() } },
}));

jest.mock('@/features/auth/currentSite', () => ({
  getCurrentSiteId: jest.fn(),
}));

const getSession = supabase.auth.getSession as jest.Mock;
const getCurrentSiteIdMock = getCurrentSiteId as jest.Mock;

describe('useSessionStore', () => {
  beforeEach(() => {
    getSession.mockReset();
    getCurrentSiteIdMock.mockReset();
    useSessionStore.setState({ status: 'loading', userId: null, siteId: null });
  });

  it('marks signed-out when there is no session', async () => {
    getSession.mockResolvedValue({ data: { session: null } });

    await useSessionStore.getState().initialize();

    expect(useSessionStore.getState()).toMatchObject({
      status: 'signed-out',
      userId: null,
      siteId: null,
    });
  });

  it('marks ready with the signed-in user and chosen site', async () => {
    getSession.mockResolvedValue({ data: { session: { user: { id: 'user-1' } } } });
    getCurrentSiteIdMock.mockResolvedValue('site-1');

    await useSessionStore.getState().initialize();

    expect(useSessionStore.getState()).toMatchObject({
      status: 'ready',
      userId: 'user-1',
      siteId: 'site-1',
    });
  });

  it('marks ready with a null site when none has been chosen yet', async () => {
    getSession.mockResolvedValue({ data: { session: { user: { id: 'user-1' } } } });
    getCurrentSiteIdMock.mockResolvedValue(null);

    await useSessionStore.getState().initialize();

    expect(useSessionStore.getState()).toMatchObject({
      status: 'ready',
      userId: 'user-1',
      siteId: null,
    });
  });

  it('setSiteId updates the site without touching status or userId', () => {
    useSessionStore.setState({ status: 'ready', userId: 'user-1', siteId: null });

    useSessionStore.getState().setSiteId('site-2');

    expect(useSessionStore.getState()).toMatchObject({
      status: 'ready',
      userId: 'user-1',
      siteId: 'site-2',
    });
  });
});
