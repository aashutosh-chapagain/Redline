export type SignOutWarning = {
  title: string;
  message: string;
  confirmLabel: string;
  wipeLocalData: boolean;
};

// Sync (US-17 to US-20) doesn't exist yet, so there's no real "sync now" to
// offer — only a warned override. Revisit once a real sync trigger exists.
export function getSignOutWarning(unsyncedCount: number): SignOutWarning {
  if (unsyncedCount === 0) {
    return {
      title: 'Sign out?',
      message: 'All your reports are synced. Signing out will also clear them from this device.',
      confirmLabel: 'Sign out',
      wipeLocalData: true,
    };
  }

  const reportWord = unsyncedCount === 1 ? 'report' : 'reports';
  return {
    title: 'Sign out with unsynced reports?',
    message: `You have ${unsyncedCount} ${reportWord} that haven't synced yet. They'll stay on this device until you sign back in.`,
    confirmLabel: 'Sign out anyway',
    wipeLocalData: false,
  };
}
