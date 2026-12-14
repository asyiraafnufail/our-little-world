import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { EmptyState } from '@/components/EmptyState';
import { PaperSurface } from '@/components/PaperSurface';
import { PolaroidCard } from '@/components/PolaroidCard';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import { useAuth } from '@/features/auth/AuthContext';
import { useMemoriesInfiniteQuery } from '@/features/memories/hooks';
import { fetchSpecialDates } from '@/features/special-dates/special-dates-service';
import {
  calculateDaysTogether,
  getNextAnniversaryCountdown,
} from '@/lib/dates';
import { colors, radii, spacing, typography } from '@/theme/tokens';

export default function HomeScreen() {
  const router = useRouter();
  const { profile, couple, partner, isConfigured } = useAuth();

  const { data: memPages } = useMemoriesInfiniteQuery(profile?.couple_id);
  const { data: specialDates = [] } = useQuery({
    queryKey: ['special-dates', profile?.couple_id ?? 'none'],
    enabled: Boolean(profile?.couple_id),
    queryFn: () => fetchSpecialDates(profile!.couple_id as string),
  });

  const memories = useMemo(
    () => (memPages?.pages ?? []).flatMap((p) => p.items),
    [memPages],
  );

  const featuredMemory = memories[0] ?? null;
  const recentPlaces = useMemo(() => {
    const places = new Set<string>();
    for (const m of memories) {
      for (const p of m.photos) {
        if (p.location_name) places.add(p.location_name);
        if (places.size >= 5) break;
      }
      if (places.size >= 5) break;
    }
    return Array.from(places);
  }, [memories]);

  const nextAnniversary = useMemo(() => {
    const upcoming = specialDates
      .map((d) => ({
        title: d.title,
        ...getNextAnniversaryCountdown(d.event_date, d.repeat_yearly),
      }))
      .filter((d) => d.daysUntil >= 0)
      .sort((a, b) => a.daysUntil - b.daysUntil);
    return upcoming[0] ?? null;
  }, [specialDates]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={typography.title}>
            {couple?.name ?? 'Our Little World'}
          </Text>
          <Text style={typography.caption}>
            {profile?.display_name
              ? `Hi ${profile.display_name}${partner?.display_name ? ` & ${partner.display_name}` : ''}`
              : 'Private Couple Scrapbook'}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/settings')}
          style={styles.settingsBtn}
          accessibilityLabel="Settings"
        >
          <Ionicons name="settings-outline" size={22} color={colors.ink} />
        </Pressable>
      </View>

      {!isConfigured ? (
        <PaperSurface style={styles.pendingBanner}>
          <Text style={typography.heading}>Supabase Pending</Text>
          <Text style={typography.caption}>
            Connect your .env and push migrations when ready to sync across
            devices.
          </Text>
        </PaperSurface>
      ) : null}

      <Pressable onPress={() => router.push('/special-dates')}>
        <PaperSurface elevated style={styles.anniversaryCard}>
          <Text style={styles.kicker}>OUR STORY</Text>
          {couple?.relationship_start_date ? (
            <Text style={styles.daysText}>
              {calculateDaysTogether(couple.relationship_start_date)} days
              together
            </Text>
          ) : (
            <Text style={typography.heading}>
              Tap to set your relationship start date
            </Text>
          )}
          {nextAnniversary ? (
            <Text style={typography.caption}>
              Next: {nextAnniversary.title} ·{' '}
              {nextAnniversary.isToday
                ? 'Today!'
                : `in ${nextAnniversary.daysUntil} days`}
            </Text>
          ) : (
            <Text style={typography.caption}>
              Manage anniversaries & special dates →
            </Text>
          )}
        </PaperSurface>
      </Pressable>

      <ScrapbookButton
        label="+ Add Memory"
        onPress={() => router.push('/(tabs)/add')}
      />

      {featuredMemory ? (
        <View style={styles.section}>
          <Text style={typography.heading}>Latest Memory</Text>
          <PolaroidCard
            title={featuredMemory.title}
            dateLabel={featuredMemory.memory_date}
            locationLabel={featuredMemory.photos[0]?.location_name}
            imageUri={featuredMemory.photos[0]?.thumbUrl}
            photoCount={featuredMemory.photos.length}
            onPress={() => router.push(`/memory/${featuredMemory.id}`)}
          />
        </View>
      ) : (
        <EmptyState
          icon="heart-outline"
          title="Start your scrapbook"
          description="Capture your first shared photo, date, and place together."
          actionLabel="Add First Memory"
          onAction={() => router.push('/(tabs)/add')}
        />
      )}

      {recentPlaces.length > 0 ? (
        <View style={styles.section}>
          <Text style={typography.heading}>Recently Visited Places</Text>
          <View style={styles.placeRow}>
            {recentPlaces.map((place) => (
              <View key={place} style={styles.placeChip}>
                <Text style={styles.placeText}>{place}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}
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
    paddingBottom: spacing.xl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  settingsBtn: {
    padding: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pendingBanner: {
    backgroundColor: colors.paperWarm,
    gap: 2,
  },
  anniversaryCard: {
    gap: 4,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: colors.accent,
  },
  daysText: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.ink,
  },
  section: {
    gap: spacing.sm,
  },
  placeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  placeChip: {
    backgroundColor: colors.paperWarm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  placeText: {
    fontSize: 13,
    color: colors.ink,
  },
});
