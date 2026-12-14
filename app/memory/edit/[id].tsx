import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { LoadingState } from '@/components/LoadingState';
import { PaperSurface } from '@/components/PaperSurface';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import { ScrapbookInput } from '@/components/ScrapbookInput';
import { useAlbumsQuery } from '@/features/albums/hooks';
import { useAuth } from '@/features/auth/AuthContext';
import { memoryKeys, useMemoryDetailQuery } from '@/features/memories/hooks';
import {
  deletePhoto,
  updateMemory,
  updatePhotoMetadata,
} from '@/features/memories/memory-service';
import { queryClient } from '@/lib/query-client';
import { memoryFormSchema } from '@/lib/schemas';
import { colors, radii, spacing, typography } from '@/theme/tokens';

type EditValues = z.infer<typeof memoryFormSchema>;

export default function EditMemoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { profile } = useAuth();
  const { data: memory, isLoading } = useMemoryDetailQuery(id);
  const { data: albums = [] } = useAlbumsQuery(profile?.couple_id);

  const [selectedAlbumIds, setSelectedAlbumIds] = useState<string[]>([]);
  const [photoEdits, setPhotoEdits] = useState<
    Record<string, { caption: string; locationName: string }>
  >({});
  const [saving, setSaving] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditValues>({
    resolver: zodResolver(memoryFormSchema),
    defaultValues: { title: '', description: '', memoryDate: '' },
  });

  useEffect(() => {
    if (!memory) return;
    reset({
      title: memory.title,
      description: memory.description ?? '',
      memoryDate: memory.memory_date,
    });
    setSelectedAlbumIds(memory.albumIds);
    const map: Record<string, { caption: string; locationName: string }> = {};
    for (const p of memory.photos) {
      map[p.id] = {
        caption: p.caption ?? '',
        locationName: p.location_name ?? '',
      };
    }
    setPhotoEdits(map);
  }, [memory, reset]);

  if (isLoading || !memory) {
    return <LoadingState message="Loading memory..." />;
  }

  function toggleAlbum(albumId: string) {
    setSelectedAlbumIds((prev) =>
      prev.includes(albumId)
        ? prev.filter((a) => a !== albumId)
        : [...prev, albumId],
    );
  }

  async function onSubmit(values: EditValues) {
    setSaving(true);
    try {
      await updateMemory(memory!.id, {
        title: values.title.trim(),
        description: values.description.trim() || null,
        memoryDate: values.memoryDate.trim(),
        albumIds: selectedAlbumIds,
      });

      for (const p of memory!.photos) {
        const edit = photoEdits[p.id];
        if (edit) {
          await updatePhotoMetadata(p.id, {
            caption: edit.caption.trim() || null,
            location_name: edit.locationName.trim() || null,
          });
        }
      }

      await queryClient.invalidateQueries({ queryKey: memoryKeys.all });
      router.back();
    } catch (err) {
      Alert.alert(
        'Save Failed',
        err instanceof Error ? err.message : 'Unable to update memory.',
      );
    } finally {
      setSaving(false);
    }
  }

  function handleDeletePhoto(photoId: string) {
    const target = memory!.photos.find((p) => p.id === photoId);
    if (!target) return;

    Alert.alert('Remove Photo', 'Delete this photo from the memory?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deletePhoto(target);
            await queryClient.invalidateQueries({ queryKey: memoryKeys.all });
          } catch (err) {
            Alert.alert(
              'Delete Failed',
              err instanceof Error ? err.message : 'Unable to delete photo.',
            );
          }
        },
      },
    ]);
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Controller
        control={control}
        name="title"
        render={({ field: { onChange, onBlur, value } }) => (
          <ScrapbookInput
            label="Title"
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            error={errors.title?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="memoryDate"
        render={({ field: { onChange, onBlur, value } }) => (
          <ScrapbookInput
            label="Memory Date (YYYY-MM-DD)"
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            error={errors.memoryDate?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="description"
        render={({ field: { onChange, onBlur, value } }) => (
          <ScrapbookInput
            label="Story / Notes"
            multiline
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            error={errors.description?.message}
          />
        )}
      />

      {albums.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Albums</Text>
          <View style={styles.chipRow}>
            {albums.map((album) => {
              const active = selectedAlbumIds.includes(album.id);
              return (
                <Pressable
                  key={album.id}
                  onPress={() => toggleAlbum(album.id)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {album.title}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      {memory.photos.map((photo) => {
        const edit = photoEdits[photo.id] ?? { caption: '', locationName: '' };
        return (
          <PaperSurface key={photo.id} style={styles.photoCard}>
            <Image
              source={{ uri: photo.thumbUrl ?? photo.displayUrl }}
              style={styles.thumb}
              contentFit="cover"
            />
            <ScrapbookInput
              label="Caption"
              value={edit.caption}
              onChangeText={(text) =>
                setPhotoEdits((prev) => ({
                  ...prev,
                  [photo.id]: { ...edit, caption: text },
                }))
              }
            />
            <ScrapbookInput
              label="Place Name"
              value={edit.locationName}
              onChangeText={(text) =>
                setPhotoEdits((prev) => ({
                  ...prev,
                  [photo.id]: { ...edit, locationName: text },
                }))
              }
            />
            <ScrapbookButton
              label="Remove Photo"
              variant="secondary"
              onPress={() => handleDeletePhoto(photo.id)}
            />
          </PaperSurface>
        );
      })}

      <ScrapbookButton
        label={saving ? 'Saving...' : 'Save Changes'}
        disabled={saving}
        onPress={() => handleSubmit(onSubmit)()}
      />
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
  section: {
    gap: spacing.xs,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.paperWarm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipText: {
    fontSize: 13,
    color: colors.ink,
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  photoCard: {
    gap: spacing.sm,
  },
  thumb: {
    width: 84,
    height: 84,
    borderRadius: radii.sm,
    backgroundColor: colors.paperWarm,
  },
});
