import { Tabs } from 'expo-router';
import { useSessionGateRedirect } from '@/features/auth/useSessionGateRedirect';

export default function TabsLayout() {
  const redirect = useSessionGateRedirect();
  if (redirect) {
    return redirect;
  }

  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="reports" options={{ title: 'Reports' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}
