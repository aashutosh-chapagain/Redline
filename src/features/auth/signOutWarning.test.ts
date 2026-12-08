import { getSignOutWarning } from './signOutWarning';

describe('getSignOutWarning', () => {
  it('allows a plain sign-out and wipes local data when nothing is unsynced', () => {
    const warning = getSignOutWarning(0);

    expect(warning.wipeLocalData).toBe(true);
    expect(warning.confirmLabel).toBe('Sign out');
    expect(warning.message).toContain('synced');
  });

  it('warns with singular wording for exactly one unsynced report', () => {
    const warning = getSignOutWarning(1);

    expect(warning.wipeLocalData).toBe(false);
    expect(warning.confirmLabel).toBe('Sign out anyway');
    expect(warning.message).toContain('1 report ');
    expect(warning.message).not.toContain('reports');
  });

  it('warns with plural wording for multiple unsynced reports', () => {
    const warning = getSignOutWarning(3);

    expect(warning.wipeLocalData).toBe(false);
    expect(warning.message).toContain('3 reports');
  });
});
