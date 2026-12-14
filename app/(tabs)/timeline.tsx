import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { EmptyState } from '@/components/EmptyState';
import { LoadingState } from '@/components/LoadingState';
import { PolaroidCard } from '@/components/PolaroidCard';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import { useAuth } from '@/features/auth/AuthContext';
import { useMemoriesInfiniteQuery } from '@/features/memories/hooks';
import { groupMemoriesByYearMonth } from '@/features/memories/memory-service';
import { colors, radii, spacing, typography } from '@/theme/tokens';

export default function TimelineScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  const {
    data,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useMemoriesInfiniteQuery(profile?.couple_id, selectedYear);

  const memories = useMemo(
    () => (data?.pages ?? []).flatMap((p) => p.items),
    [data],
  );

  const groups = useMemo(() => groupMemoriesByYearMonth(memories), [memories]);

  const years = useMemo(() => {
    const set = new Set<number>();
    for (const m of memories) {
      const y = Number.parseInt(m.memory_date.slice(0, 4), 10);
      if (Number.isFinite(y)) set.add(y);
    }
    return Array.from(set).sort((a, b) => b - a);
  }, [memories]);

  if (isLoading) {
    return <LoadingState message="Loading timeline..." />;
  }

  return (
    <View style={styles.container}>
      {years.length > 0 ? (
        <View style={styles.filterRow}>
          <Pressable
            onPress={() => setSelectedYear(null)}
            style={[styles.chip, selectedYear === null && styles.chipActive]}
          >
            <Text
              style={[
                styles.chipText,
                selectedYear === null && styles.chipTextActive,
              ]}
            >
              All Years
            </Text>
          </Pressable>
          {years.map((y) => (
            <Pressable
              key={y}
              onPress={() => setSelectedYear(y)}
              style={[styles.chip, selectedYear === y && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipText,
                  selectedYear === y && styles.chipTextActive,
                ]}
              >
                {y}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <FlatList
        data={groups}
        keyExtractor={(g) => g.key}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState
            icon="time-outline"
            title="Your timeline is empty"
            description="Add your first memory with photos, dates, and places to start your story."
            actionLabel="Add Memory"
            onAction={() => router.push('/(tabs)/add')}
          />
        }
        renderItem={({ item: group }) => (
          <View style={styles.group}>
            <Text style={styles.groupLabel}>{group.label}</Text>
            {group.items.map((memory) => {
              const firstPhoto = memory.photos[0];
              return (
                <PolaroidCard
                  key={memory.id}
                  title={memory.title}
                  dateLabel={memory.memory_date}
                  locationLabel={firstPhoto?.location_name}
                  imageUri={firstPhoto?.thumbUrl}
                  photoCount={memory.photos.length}
                  onPress={() => router.push(`/memory/${memory.id}`)}
                />
              );
            })}
          </View>
        )}
        ListFooterComponent={
          hasNextPage ? (
            <ScrapbookButton
              label={isFetchingNextPage ? 'Loading...' : 'Load More Memories'}
              variant="secondary"
              disabled={isFetchingNextPage}
              onPress={() => fetchNextPage()}
            />
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.card,
  },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: colors.paperWarm,
  },
  chipActive: {
    backgroundColor: colors.accent,
  },
  chipText: {
    fontSize: 12,
    color: colors.ink,
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  listContent: {
    padding: spacing.md,
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  group: {
    gap: spacing.sm,
  },
  groupLabel: {
    ...typography.heading,
    color: colors.accent,
  },
});
