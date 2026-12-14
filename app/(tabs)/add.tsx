import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { PaperSurface } from '@/components/PaperSurface';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import {
  compressPhotoForCloud,
  type CompressedPhotoPair,
} from '@/lib/image-pipeline';
import { colors, radii, spacing, typography } from '@/theme/tokens';

function formatKb(bytes: number): string {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export default function AddSpikeScreen() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [originalSize, setOriginalSize] = useState<number | null>(null);
  const [result, setResult] = useState<CompressedPhotoPair | null>(null);

  async function handlePickPhoto() {
    setError(null);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError('Media library permission is required to test photo compression.');
      return;
    }

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
    });

    if (picked.canceled || picked.assets.length === 0) {
      return;
    }

    const asset = picked.assets[0];
    setBusy(true);
    try {
      setOriginalSize(asset.fileSize ?? null);
      const compressed = await compressPhotoForCloud(
        asset.uri,
        asset.width,
        asset.height,
      );
      setResult(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Compression failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={typography.title}>Add Memory Spike</Text>
      <Text style={typography.caption}>
        Tests extra cloud compression (1440px @ 0.72 + 360px thumbnail @ 0.65).
      </Text>

      <ScrapbookButton
        label={busy ? 'Compressing...' : 'Pick & Compress Photo'}
        disabled={busy}
        onPress={handlePickPhoto}
      />

      {error ? (
        <PaperSurface>
          <Text style={[typography.body, { color: colors.error }]}>
            {error}
          </Text>
        </PaperSurface>
      ) : null}

      {result ? (
        <PaperSurface elevated style={styles.resultCard}>
          <Text style={typography.heading}>Compression Result</Text>
          {originalSize !== null ? (
            <Text style={typography.body}>
              Original: {formatKb(originalSize)}
            </Text>
          ) : null}
          <Text style={typography.body}>
            Display ({result.display.width}×{result.display.height}):{' '}
            {formatKb(result.display.fileSizeBytes)}
          </Text>
          <Text style={typography.body}>
            Thumbnail ({result.thumbnail.width}×{result.thumbnail.height}):{' '}
            {formatKb(result.thumbnail.fileSizeBytes)}
          </Text>
          <View style={styles.previewRow}>
            <Image
              source={{ uri: result.display.uri }}
              style={styles.displayPreview}
              contentFit="cover"
            />
            <Image
              source={{ uri: result.thumbnail.uri }}
              style={styles.thumbPreview}
              contentFit="cover"
            />
          </View>
        </PaperSurface>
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
  },
  resultCard: {
    gap: spacing.xs,
  },
  previewRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
    alignItems: 'flex-end',
  },
  displayPreview: {
    width: 160,
    height: 160,
    borderRadius: radii.sm,
    backgroundColor: colors.paperWarm,
  },
  thumbPreview: {
    width: 72,
    height: 72,
    borderRadius: radii.sm,
    backgroundColor: colors.paperWarm,
  },
});
