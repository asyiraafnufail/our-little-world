import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { EmptyState } from '@/components/EmptyState';
import { LoadingState } from '@/components/LoadingState';
import { PaperSurface } from '@/components/PaperSurface';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import { memoryKeys, useMemoryDetailQuery } from '@/features/memories/hooks';
import { deleteMemory } from '@/features/memories/memory-service';
import { queryClient } from '@/lib/query-client';
import { colors, radii, shadows, spacing, typography } from '@/theme/tokens';

export default function MemoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data: memory, isLoading } = useMemoryDetailQuery(id);
  const [deleting, setDeleting] = useState(false);

  if (isLoading) {
    return <LoadingState message="Loading memory..." />;
  }

  if (!memory) {
    return (
      <View style={styles.emptyWrap}>
        <EmptyState
          title="Memory Not Found"
          description="This memory may have been deleted."
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  function confirmDelete() {
    Alert.alert(
      'Delete Memory',
      'This will permanently delete this memory and its photos.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await deleteMemory(memory!.id);
              await queryClient.invalidateQueries({ queryKey: memoryKeys.all });
              router.back();
            } catch (err) {
              Alert.alert(
                'Delete Failed',
                err instanceof Error ? err.message : 'Unable to delete.',
              );
            } finally {
              setDeleting(false);
            }
          },
        },
      ],
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={typography.title}>{memory.title}</Text>
      <Text style={typography.caption}>{memory.memory_date}</Text>

      {memory.description ? (
        <PaperSurface>
          <Text style={typography.body}>{memory.description}</Text>
        </PaperSurface>
      ) : null}

      {memory.photos.map((photo) => (
        <Pressable
          key={photo.id}
          onPress={() =>
            router.push({
              pathname: '/memory/photo-viewer',
              params: {
                uri: photo.displayUrl ?? photo.thumbUrl ?? '',
                caption: photo.caption ?? '',
                location: photo.location_name ?? '',
                date: memory.memory_date,
              },
            })
          }
          style={styles.polaroid}
        >
          <Image
            source={{ uri: photo.displayUrl ?? photo.thumbUrl }}
            style={styles.photo}
            contentFit="cover"
            transition={150}
          />
          {photo.caption || photo.location_name ? (
            <View style={styles.photoCaption}>
              {photo.caption ? (
                <Text style={typography.body}>{photo.caption}</Text>
              ) : null}
              {photo.location_name ? (
                <Text style={typography.caption}>{photo.location_name}</Text>
              ) : null}
            </View>
          ) : null}
        </Pressable>
      ))}

      <View style={styles.actions}>
        <ScrapbookButton
          label="Edit Memory"
          variant="secondary"
          onPress={() => router.push(`/memory/edit/${memory.id}`)}
        />
        <ScrapbookButton
          label={deleting ? 'Deleting...' : 'Delete Memory'}
          variant="secondary"
          disabled={deleting}
          onPress={confirmDelete}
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
    paddingBottom: spacing.xl,
  },
  emptyWrap: {
    flex: 1,
    backgroundColor: colors.paper,
    padding: spacing.md,
    justifyContent: 'center',
  },
  polaroid: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    ...shadows.polaroid,
  },
  photo: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: radii.sm,
    backgroundColor: colors.paperWarm,
  },
  photoCaption: {
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xs,
    gap: 2,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
