import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { runSync } from '@/features/sync/runSync';
import { useSessionStore } from '@/features/auth/sessionStore';

// Foreground-only sync: fires once when the worker becomes signed in
// (cold launch with a persisted session, or right after sign-in/site
// selection), again whenever the app returns to the foreground, and again
// the moment connectivity comes back while the app is open. No OS
// background task — see docs/decisions for why that's out of scope here.
export function useSyncTriggers(): void {
  const status = useSessionStore((state) => state.status);
  const wasConnected = useRef<boolean | null>(null);

  useEffect(() => {
    if (status !== 'ready') {
      return;
    }

    runSync();

    const appStateSubscription = AppState.addEventListener(
      'change',
      (nextState: AppStateStatus) => {
        if (nextState === 'active') {
          runSync();
        }
      },
    );

    const unsubscribeNetInfo = NetInfo.addEventListener((state) => {
      const isConnected = state.isConnected === true;
      if (isConnected && wasConnected.current === false) {
        runSync();
      }
      wasConnected.current = isConnected;
    });

    return () => {
      appStateSubscription.remove();
      unsubscribeNetInfo();
    };
  }, [status]);
}
