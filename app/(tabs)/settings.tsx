import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/lib/theme';
import { confirmSignOut } from '@/features/auth/signOut';
import { useAutoCaptureSetting } from '@/features/camera/useAutoCaptureSetting';
import {
  AUTO_CAPTURE_ARMING_MAX_MS,
  AUTO_CAPTURE_ARMING_MIN_MS,
  AUTO_CAPTURE_ARMING_STEP_MS,
} from '@/features/camera/useAutoCapture';

export default function SettingsScreen() {
  const {
    enabled: autoCaptureEnabled,
    setEnabled: setAutoCaptureEnabled,
    armingMs: autoCaptureArmingMs,
    setArmingMs: setAutoCaptureArmingMs,
  } = useAutoCaptureSetting();

  const armingSeconds = Math.round(autoCaptureArmingMs / 1000);
  const adjustArmingMs = (deltaMs: number) => setAutoCaptureArmingMs(autoCaptureArmingMs + deltaMs);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <Text style={styles.title}>Settings</Text>

        <View style={styles.settingRow}>
          <View style={styles.settingText}>
            <Text style={styles.settingLabel}>Auto-capture</Text>
            <Text style={styles.settingDescription}>
              Automatically take the photo once the camera holds steady and the shot looks good.
            </Text>
          </View>
          <Switch
            value={autoCaptureEnabled}
            onValueChange={setAutoCaptureEnabled}
            accessibilityRole="switch"
            accessibilityLabel="Auto-capture"
            trackColor={{ true: colors.primary }}
          />
        </View>

        <View style={styles.settingRow}>
          <View style={styles.settingText}>
            <Text style={styles.settingLabel}>Capture delay</Text>
            <Text style={styles.settingDescription}>
              How long to wait after opening the camera before auto-capture can fire, so it
              doesn&apos;t snap a photo before you&apos;ve pointed at what you want.
            </Text>
          </View>
          <View style={styles.stepper}>
            <Pressable
              onPress={() => adjustArmingMs(-AUTO_CAPTURE_ARMING_STEP_MS)}
              disabled={autoCaptureArmingMs <= AUTO_CAPTURE_ARMING_MIN_MS}
              accessibilityRole="button"
              accessibilityLabel="Decrease capture delay"
              style={[
                styles.stepperButton,
                autoCaptureArmingMs <= AUTO_CAPTURE_ARMING_MIN_MS && styles.stepperButtonDisabled,
              ]}
            >
              <Text style={styles.stepperButtonText}>−</Text>
            </Pressable>
            <Text style={styles.stepperValue}>{armingSeconds}s</Text>
            <Pressable
              onPress={() => adjustArmingMs(AUTO_CAPTURE_ARMING_STEP_MS)}
              disabled={autoCaptureArmingMs >= AUTO_CAPTURE_ARMING_MAX_MS}
              accessibilityRole="button"
              accessibilityLabel="Increase capture delay"
              style={[
                styles.stepperButton,
                autoCaptureArmingMs >= AUTO_CAPTURE_ARMING_MAX_MS && styles.stepperButtonDisabled,
              ]}
            >
              <Text style={styles.stepperButtonText}>+</Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          onPress={confirmSignOut}
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          style={({ pressed }) => [styles.signOutButton, pressed && styles.signOutButtonPressed]}
        >
          <Text style={styles.signOutButtonText}>Sign out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    padding: 24,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 24,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: 24,
  },
  settingText: {
    flex: 1,
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  settingDescription: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepperButton: {
    width: 48,
    height: 48,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperButtonDisabled: {
    opacity: 0.4,
  },
  stepperButtonText: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  stepperValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    minWidth: 32,
    textAlign: 'center',
  },
  signOutButton: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.errorBorder,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutButtonPressed: {
    opacity: 0.85,
  },
  signOutButtonText: {
    color: colors.errorBorder,
    fontSize: 16,
    fontWeight: '700',
  },
});
