import { Redirect } from 'expo-router';

export default function Index() {
  // Temporary: real session-based redirect (signed-in -> reports,
  // signed-out -> sign-in) lands with US-02.
  return <Redirect href="/(tabs)/reports" />;
}
