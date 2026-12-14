import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PaperSurface } from '@/components/PaperSurface';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import { isSupabaseConfigured } from '@/lib/supabase';
import { colors, spacing, typography } from '@/theme/tokens';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={typography.title}>Our Little World</Text>
      <Text style={[typography.caption, styles.subtitle]}>
        Milestone A · Technical Spike Shell
      </Text>

      <PaperSurface elevated style={styles.card}>
        <Text style={typography.heading}>Environment & Backend</Text>
        <Text style={[typography.body, styles.mtSm]}>
          Supabase:{' '}
          {isSupabaseConfigured
            ? 'Configured'
            : 'Pending .env setup (Milestone B)'}
        </Text>
        <Text style={typography.caption}>
          Map tiles: OpenFreeMap (OSM attribution enabled)
        </Text>
        <Text style={typography.caption}>
          Photos: Cloud-first (1440px @ 0.72 + 360px thumb @ 0.65)
        </Text>
      </PaperSurface>

      <View style={styles.actions}>
        <ScrapbookButton
          label="Test MapLibre Spike"
          onPress={() => router.push('/(tabs)/map')}
        />
        <ScrapbookButton
          label="Test Image Compression Spike"
          variant="secondary"
          onPress={() => router.push('/(tabs)/add')}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    padding: spacing.md,
    gap: spacing.md,
  },
  subtitle: {
    marginTop: -spacing.sm,
  },
  card: {
    gap: spacing.xs,
  },
  mtSm: {
    marginTop: spacing.xs,
  },
  actions: {
    gap: spacing.sm,
  },
});
