import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/lib/theme';
import { useSignInForm } from '@/features/auth/useSignInForm';

export default function SignInScreen() {
  const { email, setEmail, error, handleSubmit } = useSignInForm();
  const [focused, setFocused] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.logo} />

          <Text style={styles.title}>Sign in to Redline</Text>
          <Text style={styles.subtitle}>
            Use your work email. We&rsquo;ll send you a 6-digit code, no password needed.
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Work email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="name@company.com.au"
              placeholderTextColor={colors.textMuted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              textContentType="emailAddress"
              style={[styles.input, focused && styles.inputFocused]}
              accessibilityLabel="Work email"
            />
            <Text style={styles.helper}>Only emails your company has added can sign in.</Text>
          </View>

          <Pressable
            onPress={handleSubmit}
            accessibilityRole="button"
            accessibilityLabel="Send code"
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
          >
            <Text style={styles.buttonText}>Send code</Text>
          </Pressable>

          {error && (
            <View style={styles.errorCard} accessibilityRole="alert">
              <Text style={styles.errorTitle}>Couldn&rsquo;t send the code</Text>
              <Text style={styles.errorBody}>{error}</Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 24,
  },
  logo: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: colors.primary,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 20,
    color: colors.textMuted,
    marginBottom: 24,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
    textAlignVertical: 'center',
  },
  inputFocused: {
    borderColor: colors.borderFocused,
  },
  helper: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 8,
  },
  button: {
    minHeight: 48,
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    color: colors.primaryText,
    fontSize: 16,
    fontWeight: '700',
  },
  errorCard: {
    backgroundColor: colors.errorBackground,
    borderWidth: 1,
    borderColor: colors.errorBorder,
    borderRadius: 10,
    padding: 16,
  },
  errorTitle: {
    color: colors.errorBorder,
    fontWeight: '700',
    marginBottom: 4,
  },
  errorBody: {
    color: colors.errorText,
    lineHeight: 20,
  },
});
