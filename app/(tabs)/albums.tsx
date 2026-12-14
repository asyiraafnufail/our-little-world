import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { EmptyState } from '@/components/EmptyState';
import { LoadingState } from '@/components/LoadingState';
import { PaperSurface } from '@/components/PaperSurface';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import { ScrapbookInput } from '@/components/ScrapbookInput';
import {
  ALBUM_STARTER_IDEAS,
  createAlbum,
} from '@/features/albums/album-service';
import { albumKeys, useAlbumsQuery } from '@/features/albums/hooks';
import { useAuth } from '@/features/auth/AuthContext';
import { queryClient } from '@/lib/query-client';
import { colors, radii, shadows, spacing, typography } from '@/theme/tokens';

export default function AlbumsScreen() {
  const router = useRouter();
  const { user, profile, isConfigured } = useAuth();
  const { data: albums = [], isLoading } = useAlbumsQuery(profile?.couple_id);

  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);

  async function handleCreate() {
    if (!title.trim()) {
      Alert.alert('Title Required', 'Enter a name for your album.');
      return;
    }
    if (!isConfigured || !profile?.couple_id || !user) {
      Alert.alert(
        'Supabase Pending',
        'Connect Supabase .env to save albums to your couple space.',
      );
      return;
    }

    setCreating(true);
    try {
      await createAlbum({
        coupleId: profile.couple_id,
        userId: user.id,
        title: title.trim(),
        description: description.trim() || null,
      });
      await queryClient.invalidateQueries({ queryKey: albumKeys.all });
      setTitle('');
      setDescription('');
      setShowCreate(false);
    } catch (err) {
      Alert.alert(
        'Could Not Create Album',
        err instanceof Error ? err.message : 'Please try again.',
      );
    } finally {
      setCreating(false);
    }
  }

  if (isLoading) {
    return <LoadingState message="Loading albums..." />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={typography.title}>Albums</Text>
        <ScrapbookButton
          label={showCreate ? 'Close' : '+ New Album'}
          variant="secondary"
          onPress={() => setShowCreate((prev) => !prev)}
        />
      </View>

      {showCreate ? (
        <PaperSurface elevated style={styles.createCard}>
          <ScrapbookInput
            label="Album Title"
            placeholder="e.g. Weekend Getaways"
            value={title}
            onChangeText={setTitle}
          />
          <View style={styles.ideasRow}>
            {ALBUM_STARTER_IDEAS.map((idea) => (
              <Pressable
                key={idea}
                onPress={() => setTitle(idea)}
                style={styles.ideaChip}
              >
                <Text style={styles.ideaText}>{idea}</Text>
              </Pressable>
            ))}
          </View>
          <ScrapbookInput
            label="Description (optional)"
            placeholder="What belongs in this album?"
            value={description}
            onChangeText={setDescription}
          />
          <ScrapbookButton
            label={creating ? 'Creating...' : 'Create Album'}
            disabled={creating}
            onPress={handleCreate}
          />
        </PaperSurface>
      ) : null}

      {albums.length === 0 ? (
        <EmptyState
          icon="albums-outline"
          title="No albums yet"
          description="Group your favorite memories into themed albums like trips, birthdays, or everyday moments."
          actionLabel="Create First Album"
          onAction={() => setShowCreate(true)}
        />
      ) : (
        <FlatList
          data={albums}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/album/${item.id}`)}
              style={styles.albumCard}
            >
              <View style={styles.coverBox}>
                {item.coverThumbUrl ? (
                  <Image
                    source={{ uri: item.coverThumbUrl }}
                    style={styles.coverImg}
                    contentFit="cover"
                  />
                ) : (
                  <Text style={typography.caption}>No cover</Text>
                )}
              </View>
              <Text style={typography.heading} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={typography.caption}>
                {item.memoryCount}{' '}
                {item.memoryCount === 1 ? 'memory' : 'memories'}
              </Text>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
    padding: spacing.md,
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  createCard: {
    gap: spacing.sm,
  },
  ideasRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  ideaChip: {
    backgroundColor: colors.paperWarm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  ideaText: {
    fontSize: 12,
    color: colors.inkMuted,
  },
  listContent: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  gridRow: {
    gap: spacing.md,
  },
  albumCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    gap: 4,
    ...shadows.polaroid,
  },
  coverBox: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radii.sm,
    backgroundColor: colors.paperWarm,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 4,
  },
  coverImg: {
    width: '100%',
    height: '100%',
  },
});
