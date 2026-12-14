import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { PaperSurface } from '@/components/PaperSurface';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import { ScrapbookInput } from '@/components/ScrapbookInput';
import { useAlbumsQuery } from '@/features/albums/hooks';
import { useAuth } from '@/features/auth/AuthContext';
import { captureCurrentGpsLocation } from '@/features/location/location-service';
import { memoryKeys } from '@/features/memories/hooks';
import {
  createMemoryRecord,
  insertPhotoRecord,
} from '@/features/memories/memory-service';
import { uploadCompressedPhoto } from '@/features/photos/photo-service';
import { compressPhotoForCloud } from '@/lib/image-pipeline';
import { queryClient } from '@/lib/query-client';
import { memoryFormSchema } from '@/lib/schemas';
import { colors, radii, spacing, typography } from '@/theme/tokens';

type MemoryFormValues = z.infer<typeof memoryFormSchema>;

type PhotoUploadStatus =
  | 'pending'
  | 'compressing'
  | 'uploading'
  | 'uploaded'
  | 'failed';

interface DraftPhoto {
  localId: string;
  uri: string;
  width: number;
  height: number;
  caption: string;
  locationName: string;
  latitude: number | null;
  longitude: number | null;
  takenAt: string | null;
  status: PhotoUploadStatus;
  errorMessage?: string;
  compressedBytes?: number;
}

function generateUuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function AddMemoryScreen() {
  const router = useRouter();
  const { user, profile, isConfigured } = useAuth();
  const { data: albums = [] } = useAlbumsQuery(profile?.couple_id);

  const [photos, setPhotos] = useState<DraftPhoto[]>([]);
  const [selectedAlbumIds, setSelectedAlbumIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [createdMemoryId, setCreatedMemoryId] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MemoryFormValues>({
    resolver: zodResolver(memoryFormSchema),
    defaultValues: {
      title: '',
      description: '',
      memoryDate: format(new Date(), 'yyyy-MM-dd'),
    },
  });

  async function handlePickPhotos() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Permission Needed',
        'Allow photo library access to add pictures to your memory.',
      );
      return;
    }

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      quality: 1,
      exif: true,
    });

    if (picked.canceled || picked.assets.length === 0) return;

    const next: DraftPhoto[] = picked.assets.map((asset) => ({
      localId: generateUuid(),
      uri: asset.uri,
      width: asset.width,
      height: asset.height,
      caption: '',
      locationName: '',
      latitude: null,
      longitude: null,
      takenAt: null,
      status: 'pending',
    }));

    setPhotos((prev) => [...prev, ...next]);
  }

  function updateDraftPhoto(localId: string, patch: Partial<DraftPhoto>) {
    setPhotos((prev) =>
      prev.map((p) => (p.localId === localId ? { ...p, ...patch } : p)),
    );
  }

  async function handleCaptureGps(localId: string) {
    const res = await captureCurrentGpsLocation();
    if (res.status === 'granted') {
      updateDraftPhoto(localId, {
        latitude: res.latitude,
        longitude: res.longitude,
        locationName: res.locationName,
      });
    } else if (res.status === 'denied') {
      Alert.alert(
        'Location Optional',
        'GPS permission was denied. You can still type a place name manually.',
      );
    } else {
      Alert.alert('Location Error', res.message);
    }
  }

  function toggleAlbum(albumId: string) {
    setSelectedAlbumIds((prev) =>
      prev.includes(albumId)
        ? prev.filter((id) => id !== albumId)
        : [...prev, albumId],
    );
  }

  async function uploadSinglePhoto(
    photo: DraftPhoto,
    memoryId: string,
    coupleId: string,
  ): Promise<boolean> {
    try {
      updateDraftPhoto(photo.localId, {
        status: 'compressing',
        errorMessage: undefined,
      });
      const compressed = await compressPhotoForCloud(
        photo.uri,
        photo.width,
        photo.height,
      );

      updateDraftPhoto(photo.localId, {
        status: 'uploading',
        compressedBytes: compressed.display.fileSizeBytes,
      });

      const { storagePath, thumbnailPath } = await uploadCompressedPhoto({
        coupleId,
        memoryId,
        photoId: photo.localId,
        displayUri: compressed.display.uri,
        thumbnailUri: compressed.thumbnail.uri,
      });

      await insertPhotoRecord({
        id: photo.localId,
        memoryId,
        coupleId,
        storagePath,
        thumbnailPath,
        mimeType: compressed.display.mimeType,
        width: compressed.display.width,
        height: compressed.display.height,
        fileSizeBytes:
          compressed.display.fileSizeBytes +
          compressed.thumbnail.fileSizeBytes,
        caption: photo.caption.trim() || null,
        locationName: photo.locationName.trim() || null,
        latitude: photo.latitude,
        longitude: photo.longitude,
        takenAt: photo.takenAt,
      });

      updateDraftPhoto(photo.localId, { status: 'uploaded' });
      return true;
    } catch (err) {
      updateDraftPhoto(photo.localId, {
        status: 'failed',
        errorMessage:
          err instanceof Error ? err.message : 'Upload failed. Tap retry.',
      });
      return false;
    }
  }

  async function onSubmit(values: MemoryFormValues) {
    if (photos.length === 0) {
      Alert.alert('Add a Photo', 'Select at least one photo for this memory.');
      return;
    }

    if (!isConfigured || !profile?.couple_id || !user) {
      // Local extra-compression preview when Supabase .env is not connected yet
      setSaving(true);
      try {
        for (const p of photos) {
          updateDraftPhoto(p.localId, { status: 'compressing' });
          const compressed = await compressPhotoForCloud(
            p.uri,
            p.width,
            p.height,
          );
          updateDraftPhoto(p.localId, {
            status: 'uploaded',
            compressedBytes: compressed.display.fileSizeBytes,
          });
        }
        Alert.alert(
          'Local Compression Complete',
          'Photos compressed for cloud. Connect Supabase .env to save to your couple space.',
        );
      } finally {
        setSaving(false);
      }
      return;
    }

    setSaving(true);
    try {
      const memoryId =
        createdMemoryId ??
        (
          await createMemoryRecord({
            coupleId: profile.couple_id,
            userId: user.id,
            title: values.title.trim(),
            description: values.description.trim() || null,
            memoryDate: values.memoryDate.trim(),
            albumIds: selectedAlbumIds,
          })
        ).id;

      setCreatedMemoryId(memoryId);

      const pendingPhotos = photos.filter((p) => p.status !== 'uploaded');
      let allSucceeded = true;
      for (const p of pendingPhotos) {
        const ok = await uploadSinglePhoto(p, memoryId, profile.couple_id);
        if (!ok) allSucceeded = false;
      }

      await queryClient.invalidateQueries({ queryKey: memoryKeys.all });

      if (allSucceeded) {
        reset({
          title: '',
          description: '',
          memoryDate: format(new Date(), 'yyyy-MM-dd'),
        });
        setPhotos([]);
        setSelectedAlbumIds([]);
        setCreatedMemoryId(null);
        router.push(`/memory/${memoryId}`);
      } else {
        Alert.alert(
          'Some Photos Failed',
          'Memory was saved, but some photos failed to upload. Tap "Retry Failed Uploads".',
        );
      }
    } catch (err) {
      Alert.alert(
        'Save Failed',
        err instanceof Error ? err.message : 'Unable to save memory.',
      );
    } finally {
      setSaving(false);
    }
  }

  const hasFailed = photos.some((p) => p.status === 'failed');

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={typography.title}>New Memory</Text>

      <ScrapbookButton
        label={`Select Photos (${photos.length} selected)`}
        variant="secondary"
        onPress={handlePickPhotos}
      />

      <Controller
        control={control}
        name="title"
        render={({ field: { onChange, onBlur, value } }) => (
          <ScrapbookInput
            label="Title"
            placeholder="Sunday coffee walk"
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
            placeholder="2026-12-15"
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
            label="Story / Notes (optional)"
            multiline
            placeholder="What made this moment special?"
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            error={errors.description?.message}
          />
        )}
      />

      {albums.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Albums (optional)</Text>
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

      {photos.map((photo, idx) => (
        <PaperSurface key={photo.localId} elevated style={styles.photoCard}>
          <View style={styles.photoHeader}>
            <Image
              source={{ uri: photo.uri }}
              style={styles.thumb}
              contentFit="cover"
            />
            <View style={styles.photoMeta}>
              <Text style={typography.heading}>Photo {idx + 1}</Text>
              <Text style={typography.caption}>Status: {photo.status}</Text>
              {photo.compressedBytes ? (
                <Text style={typography.caption}>
                  Compressed: {(photo.compressedBytes / 1024).toFixed(1)} KB
                </Text>
              ) : null}
              {photo.errorMessage ? (
                <Text style={[typography.caption, { color: colors.error }]}>
                  {photo.errorMessage}
                </Text>
              ) : null}
            </View>
          </View>

          <ScrapbookInput
            label="Caption (optional)"
            placeholder="Add a caption..."
            value={photo.caption}
            onChangeText={(text) =>
              updateDraftPhoto(photo.localId, { caption: text })
            }
          />

          <ScrapbookInput
            label="Place Name (optional)"
            placeholder="e.g. Braga Street, Bandung"
            value={photo.locationName}
            onChangeText={(text) =>
              updateDraftPhoto(photo.localId, { locationName: text })
            }
          />

          <ScrapbookButton
            label={
              photo.latitude !== null
                ? `GPS Tagged (${photo.latitude.toFixed(3)}, ${photo.longitude?.toFixed(3)})`
                : 'Use Current GPS Location'
            }
            variant="secondary"
            onPress={() => handleCaptureGps(photo.localId)}
          />
        </PaperSurface>
      ))}

      <ScrapbookButton
        label={
          saving
            ? 'Saving & Uploading...'
            : hasFailed
              ? 'Retry Failed Uploads'
              : 'Save Memory'
        }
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
  photoHeader: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: radii.sm,
    backgroundColor: colors.paperWarm,
  },
  photoMeta: {
    flex: 1,
    gap: 2,
  },
});
