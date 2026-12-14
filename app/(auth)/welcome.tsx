import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PaperSurface } from '@/components/PaperSurface';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import { useAuth } from '@/features/auth/AuthContext';
import { colors, spacing, typography } from '@/theme/tokens';

export default function WelcomeScreen() {
  const router = useRouter();
  const { isConfigured } = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>PRIVATE COUPLE SCRAPBOOK</Text>
        <Text style={styles.title}>Our Little World</Text>
        <Text style={styles.quote}>
          Every picture has a place. Every place has a memory. Every memory
          tells our story.
        </Text>
      </View>

      {!isConfigured ? (
        <PaperSurface style={styles.notice}>
          <Text style={typography.heading}>Supabase Pending</Text>
          <Text style={[typography.caption, { marginTop: spacing.xs }]}>
            Connect your .env and push Supabase migrations when ready. You can
            preview the app shell right now.
          </Text>
        </PaperSurface>
      ) : null}

      <View style={styles.actions}>
        <ScrapbookButton
          label="Sign In"
          onPress={() => router.push('/(auth)/sign-in')}
        />
        <ScrapbookButton
          label="Create Account"
          variant="secondary"
          onPress={() => router.push('/(auth)/sign-up')}
        />
        {!isConfigured ? (
          <ScrapbookButton
            label="Preview App Shell"
            variant="secondary"
            onPress={() => router.replace('/(tabs)')}
          />
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
    padding: spacing.lg,
    justifyContent: 'space-between',
  },
  hero: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  kicker: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: colors.accent,
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: colors.ink,
    letterSpacing: -0.5,
  },
  quote: {
    ...typography.body,
    color: colors.inkMuted,
    marginTop: spacing.xs,
  },
  notice: {
    backgroundColor: colors.paperWarm,
  },
  actions: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
});
