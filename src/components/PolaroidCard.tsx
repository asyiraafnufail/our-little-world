import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { colors, radii, shadows, spacing, typography } from '@/theme/tokens';

interface PolaroidCardProps {
  title: string;
  dateLabel: string;
  locationLabel?: string | null;
  imageUri?: string | null;
  photoCount?: number;
  onPress?: () => void;
}

export function PolaroidCard({
  title,
  dateLabel,
  locationLabel,
  imageUri,
  photoCount,
  onPress,
}: PolaroidCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.frame, pressed && styles.pressed]}
    >
      <View style={styles.photoBox}>
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={styles.photo}
            contentFit="cover"
            transition={150}
          />
        ) : (
          <View style={styles.placeholder}>
            <Text style={typography.caption}>No photo</Text>
          </View>
        )}
        {photoCount && photoCount > 1 ? (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{photoCount} photos</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.captionArea}>
        <Text style={typography.heading} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.metaRow}>
          <Text style={typography.caption}>{dateLabel}</Text>
          {locationLabel ? (
            <Text style={typography.caption} numberOfLines={1}>
              {' '}
              · {locationLabel}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    ...shadows.polaroid,
  },
  pressed: {
    opacity: 0.9,
  },
  photoBox: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: radii.sm,
    overflow: 'hidden',
    backgroundColor: colors.paperWarm,
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadge: {
    position: 'absolute',
    bottom: spacing.xs,
    right: spacing.xs,
    backgroundColor: 'rgba(44, 38, 33, 0.78)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.pill,
  },
  countText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  captionArea: {
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.xs,
    gap: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'nowrap',
  },
});
