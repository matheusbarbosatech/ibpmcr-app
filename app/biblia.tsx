import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { AppIcon, ScreenContainer } from '../components/ui';
import { InlineBibleReader } from '../components/InlineBibleReader';
import { colors, spacing, radius } from '../theme/tokens';

export default function BibliaScreen() {
  const router = useRouter();

  return (
    <ScreenContainer>
      <View style={styles.topLinksRow}>
        <TouchableOpacity
          onPress={() => router.push('/devocional')}
          style={styles.topLinkPill}
          accessibilityRole="button"
        >
          <AppIcon name="sparkles-outline" size={15} color={colors.flameText} />
          <Text style={styles.topLinkText}>Devocional 3 min</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push('/louvor')}
          style={[styles.topLinkPill, { backgroundColor: colors.heartRedSoft, borderColor: '#E5B9B9' }]}
          accessibilityRole="button"
        >
          <AppIcon name="musical-notes-outline" size={15} color={colors.heartRed} />
          <Text style={[styles.topLinkText, { color: colors.heartRed }]}>Louvores 2026</Text>
        </TouchableOpacity>
      </View>

      <InlineBibleReader />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topLinksRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  topLinkPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.flameSoft,
    borderWidth: 1,
    borderColor: '#E6D6B8',
    borderRadius: radius.full,
    paddingVertical: 9,
    paddingHorizontal: spacing.md,
  },
  topLinkText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.flameText,
  },
});
