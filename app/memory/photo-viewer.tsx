import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radii, spacing } from '@/theme/tokens';

export default function PhotoViewerScreen() {
  const router = useRouter();
  const { uri, caption, location, date } = useLocalSearchParams<{
    uri?: string;
    caption?: string;
    location?: string;
    date?: string;
  }>();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <Text style={styles.closeText}>Close</Text>
        </Pressable>
      </View>

      <View style={styles.imageWrap}>
        {uri ? (
          <Image
            source={{ uri }}
            style={styles.image}
            contentFit="contain"
            transition={150}
          />
        ) : null}
      </View>

      {caption || location || date ? (
        <View style={styles.overlay}>
          {caption ? <Text style={styles.caption}>{caption}</Text> : null}
          <Text style={styles.meta}>
            {[date, location].filter(Boolean).join(' · ')}
          </Text>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#12100E',
  },
  topBar: {
    padding: spacing.md,
    alignItems: 'flex-end',
  },
  closeBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  closeText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  imageWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  overlay: {
    padding: spacing.md,
    gap: 4,
    backgroundColor: 'rgba(18, 16, 14, 0.72)',
  },
  caption: {
    color: '#FFFFFF',
    fontSize: 15,
  },
  meta: {
    color: colors.accentSoft,
    fontSize: 13,
  },
});
