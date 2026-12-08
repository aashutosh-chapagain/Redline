import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/lib/theme';
import { useSitePicker } from '@/features/auth/useSitePicker';

export default function SelectSiteScreen() {
  const router = useRouter();
  const { sites, loading, selectedSiteId, setSelectedSiteId, confirmSelection } = useSitePicker();

  const handleContinue = async () => {
    const result = await confirmSelection();
    if (result.success) {
      router.replace('/(tabs)/reports');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <Text style={styles.title}>Where are you working?</Text>
        <Text style={styles.subtitle}>
          New reports are tagged with this site. You can change it any time in Settings.
        </Text>

        {loading ? (
          <Text style={styles.helper}>Loading sites…</Text>
        ) : sites.length === 0 ? (
          <Text style={styles.helper}>
            No sites are assigned to your account yet. Contact your supervisor.
          </Text>
        ) : (
          <>
            <FlatList
              data={sites}
              keyExtractor={(site) => site.id}
              scrollEnabled={false}
              renderItem={({ item }) => {
                const selected = item.id === selectedSiteId;
                return (
                  <Pressable
                    onPress={() => setSelectedSiteId(item.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    accessibilityLabel={`Site: ${item.name}`}
                    style={[styles.siteRow, selected && styles.siteRowSelected]}
                  >
                    <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                      {selected && <View style={styles.radioInner} />}
                    </View>
                    <Text style={styles.siteName}>{item.name}</Text>
                  </Pressable>
                );
              }}
            />
            <Text style={styles.footerHelper}>
              Only sites you&rsquo;ve been assigned to are listed.
            </Text>
          </>
        )}
      </View>

      {sites.length > 0 && (
        <View style={styles.bottomBar}>
          <Pressable
            onPress={handleContinue}
            disabled={!selectedSiteId}
            accessibilityRole="button"
            accessibilityLabel="Continue"
            style={({ pressed }) => [
              styles.continueButton,
              pressed && styles.continueButtonPressed,
              !selectedSiteId && styles.continueButtonDisabled,
            ]}
          >
            <Text style={styles.continueButtonText}>Continue</Text>
          </Pressable>
        </View>
      )}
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
  helper: {
    fontSize: 15,
    color: colors.textMuted,
  },
  siteRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
  },
  siteRowSelected: {
    borderColor: colors.text,
    backgroundColor: colors.statusDraftBackground,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: colors.text,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.text,
  },
  siteName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  footerHelper: {
    fontSize: 13,
    color: colors.textMuted,
    marginTop: 4,
  },
  bottomBar: {
    padding: 24,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  continueButton: {
    minHeight: 48,
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueButtonPressed: {
    opacity: 0.85,
  },
  continueButtonDisabled: {
    opacity: 0.5,
  },
  continueButtonText: {
    color: colors.primaryText,
    fontSize: 16,
    fontWeight: '700',
  },
});
