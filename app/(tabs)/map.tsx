import React, { Component, useMemo, useState, type ReactNode } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Camera,
  GeoJSONSource,
  Layer,
  Map,
  type PressEventWithFeatures,
} from '@maplibre/maplibre-react-native';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { PaperSurface } from '@/components/PaperSurface';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import { useAuth } from '@/features/auth/AuthContext';
import {
  buildMarkersGeoJson,
  fetchMapPhotoMarkers,
} from '@/features/map/map-service';
import { getSignedPhotoUrls } from '@/features/photos/photo-service';
import { colors, radii, shadows, spacing, typography } from '@/theme/tokens';
import type { MapPhotoMarker } from '@/types/database.types';

const DEFAULT_MAP_STYLE =
  process.env.EXPO_PUBLIC_MAP_STYLE_URL ||
  'https://tiles.openfreemap.org/styles/liberty';

class MapErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.fallback}>
          <PaperSurface elevated>
            <Text style={typography.heading}>MapLibre Native Required</Text>
            <Text style={[typography.body, { marginTop: spacing.xs }]}>
              MapLibre requires an Android/iOS Development Build and cannot run
              inside Expo Go.
            </Text>
          </PaperSurface>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function MemoryMapScreen() {
  const router = useRouter();
  const { profile } = useAuth();
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [selectedMarker, setSelectedMarker] = useState<MapPhotoMarker | null>(
    null,
  );
  const [previewThumbUrl, setPreviewThumbUrl] = useState<string | null>(null);

  const { data: markers = [] } = useQuery({
    queryKey: ['map-markers', profile?.couple_id ?? 'none', selectedYear ?? 'all'],
    enabled: Boolean(profile?.couple_id),
    queryFn: () =>
      fetchMapPhotoMarkers(profile!.couple_id as string, selectedYear),
  });

  const geoJson = useMemo(() => buildMarkersGeoJson(markers), [markers]);
  const years = useMemo(() => {
    const set = new Set<number>();
    for (const m of markers) {
      const y = Number.parseInt(m.memory_date.slice(0, 4), 10);
      if (Number.isFinite(y)) set.add(y);
    }
    return Array.from(set).sort((a, b) => b - a);
  }, [markers]);

  async function handleSourcePress(event: PressEventWithFeatures) {
    const feature = event.features?.[0];
    if (!feature || feature.properties?.cluster) return;

    const photoId = feature.properties?.photoId as string | undefined;
    const match = markers.find((m) => m.id === photoId) ?? null;
    setSelectedMarker(match);
    setPreviewThumbUrl(null);

    if (match?.thumbnail_path) {
      try {
        const urls = await getSignedPhotoUrls([match.thumbnail_path]);
        setPreviewThumbUrl(urls[match.thumbnail_path] ?? null);
      } catch {
        setPreviewThumbUrl(null);
      }
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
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
              All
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
        <Pressable
          onPress={() => setViewMode((m) => (m === 'map' ? 'list' : 'map'))}
          style={styles.toggleBtn}
        >
          <Text style={styles.toggleText}>
            {viewMode === 'map' ? 'List' : 'Map'}
          </Text>
        </Pressable>
      </View>

      {viewMode === 'map' ? (
        <View style={styles.mapWrap}>
          <MapErrorBoundary>
            <Map style={styles.map} mapStyle={DEFAULT_MAP_STYLE}>
              <Camera
                initialViewState={{
                  center: [107.6191, -6.9175],
                  zoom: 4,
                }}
              />
              <GeoJSONSource
                id="memories-source"
                data={geoJson}
                cluster
                clusterRadius={48}
                onPress={(e: unknown) =>
                  handleSourcePress(e as PressEventWithFeatures)
                }
              >
                <Layer
                  id="clusters"
                  type="circle"
                  filter={['has', 'point_count']}
                  paint={{
                    'circle-color': colors.accent,
                    'circle-radius': 20,
                    'circle-stroke-width': 2,
                    'circle-stroke-color': '#FFFFFF',
                  }}
                />
                <Layer
                  id="cluster-count"
                  type="symbol"
                  filter={['has', 'point_count']}
                  layout={{
                    'text-field': ['get', 'point_count_abbreviated'],
                    'text-size': 12,
                  }}
                  paint={{
                    'text-color': '#FFFFFF',
                  }}
                />
                <Layer
                  id="unclustered-point"
                  type="circle"
                  filter={['!', ['has', 'point_count']]}
                  paint={{
                    'circle-color': colors.sage,
                    'circle-radius': 9,
                    'circle-stroke-width': 2,
                    'circle-stroke-color': '#FFFFFF',
                  }}
                />
              </GeoJSONSource>
            </Map>
          </MapErrorBoundary>

          <View style={styles.attribution}>
            <Text style={styles.attributionText}>
              © OpenStreetMap contributors · OpenFreeMap
            </Text>
          </View>

          {selectedMarker ? (
            <PaperSurface elevated style={styles.previewCard}>
              <View style={styles.previewRow}>
                {previewThumbUrl ? (
                  <Image
                    source={{ uri: previewThumbUrl }}
                    style={styles.previewThumb}
                    contentFit="cover"
                  />
                ) : null}
                <View style={styles.previewInfo}>
                  <Text style={typography.heading} numberOfLines={1}>
                    {selectedMarker.memory_title}
                  </Text>
                  <Text style={typography.caption} numberOfLines={1}>
                    {selectedMarker.location_name ?? 'Pinned place'} ·{' '}
                    {selectedMarker.memory_date}
                  </Text>
                </View>
                <ScrapbookButton
                  label="Open"
                  onPress={() =>
                    router.push(`/memory/${selectedMarker.memory_id}`)
                  }
                />
              </View>
            </PaperSurface>
          ) : null}
        </View>
      ) : (
        <FlatList
          data={markers}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <PaperSurface>
              <Text style={typography.body}>
                No geotagged memories yet. Tag a location when adding a photo.
              </Text>
            </PaperSurface>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/memory/${item.memory_id}`)}
            >
              <PaperSurface style={styles.listItem}>
                <Text style={typography.heading}>{item.memory_title}</Text>
                <Text style={typography.caption}>
                  {item.location_name ?? 'Pinned place'} · {item.memory_date}
                </Text>
              </PaperSurface>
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
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.card,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    flexWrap: 'wrap',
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
  toggleBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.ink,
  },
  mapWrap: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  fallback: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  attribution: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: 'rgba(250, 246, 240, 0.9)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  attributionText: {
    fontSize: 11,
    color: colors.ink,
  },
  previewCard: {
    position: 'absolute',
    bottom: spacing.md,
    left: spacing.md,
    right: spacing.md,
    ...shadows.polaroid,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  previewThumb: {
    width: 52,
    height: 52,
    borderRadius: radii.sm,
    backgroundColor: colors.paperWarm,
  },
  previewInfo: {
    flex: 1,
    gap: 2,
  },
  listContent: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  listItem: {
    gap: 2,
  },
});
