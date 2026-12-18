import { Redirect } from 'expo-router';
import { useSessionGateRedirect } from '@/features/auth/useSessionGateRedirect';

export default function Index() {
  const redirect = useSessionGateRedirect();
  if (redirect) {
    return redirect;
  }

  return <Redirect href="/(tabs)/reports" />;
}
