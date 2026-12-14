import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { EmptyState } from '@/components/EmptyState';
import { LoadingState } from '@/components/LoadingState';
import { PaperSurface } from '@/components/PaperSurface';
import { PolaroidCard } from '@/components/PolaroidCard';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import { ScrapbookInput } from '@/components/ScrapbookInput';
import { deleteAlbum, updateAlbum } from '@/features/albums/album-service';
import { albumKeys, useAlbumDetailQuery } from '@/features/albums/hooks';
import { queryClient } from '@/lib/query-client';
import { colors, spacing, typography } from '@/theme/tokens';

export default function AlbumDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading } = useAlbumDetailQuery(id);

  const [renaming, setRenaming] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  if (isLoading) {
    return <LoadingState message="Loading album..." />;
  }

  if (!data) {
    return (
      <View style={styles.emptyWrap}>
        <EmptyState
          title="Album Not Found"
          description="This album may have been deleted."
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </View>
    );
  }

  const { album, memories } = data;

  async function handleRename() {
    if (!newTitle.trim()) return;
    try {
      await updateAlbum(album.id, { title: newTitle.trim() });
      await queryClient.invalidateQueries({ queryKey: albumKeys.all });
      setRenaming(false);
    } catch (err) {
      Alert.alert(
        'Rename Failed',
        err instanceof Error ? err.message : 'Unable to rename album.',
      );
    }
  }

  function handleDelete() {
    Alert.alert(
      'Delete Album',
      'Deleting an album keeps all your memories intact.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAlbum(album.id);
              await queryClient.invalidateQueries({ queryKey: albumKeys.all });
              router.back();
            } catch (err) {
              Alert.alert(
                'Delete Failed',
                err instanceof Error ? err.message : 'Unable to delete album.',
              );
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
      <Text style={typography.title}>{album.title}</Text>
      {album.description ? (
        <Text style={typography.body}>{album.description}</Text>
      ) : null}

      <View style={styles.actionsRow}>
        <ScrapbookButton
          label={renaming ? 'Cancel' : 'Rename'}
          variant="secondary"
          onPress={() => {
            setNewTitle(album.title);
            setRenaming((prev) => !prev);
          }}
        />
        <ScrapbookButton
          label="Delete Album"
          variant="secondary"
          onPress={handleDelete}
        />
      </View>

      {renaming ? (
        <PaperSurface style={styles.renameBox}>
          <ScrapbookInput
            label="New Album Title"
            value={newTitle}
            onChangeText={setNewTitle}
          />
          <ScrapbookButton label="Save Title" onPress={handleRename} />
        </PaperSurface>
      ) : null}

      {memories.length === 0 ? (
        <EmptyState
          title="No memories in this album"
          description="Assign memories to this album when creating or editing a memory."
        />
      ) : (
        memories.map((memory) => {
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
        })
      )}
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
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  renameBox: {
    gap: spacing.sm,
  },
});
