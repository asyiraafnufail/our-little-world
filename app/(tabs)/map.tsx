import React, { Component, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Map } from '@maplibre/maplibre-react-native';
import { PaperSurface } from '@/components/PaperSurface';
import { colors, radii, spacing, typography } from '@/theme/tokens';

const DEFAULT_MAP_STYLE =
  process.env.EXPO_PUBLIC_MAP_STYLE_URL ||
  'https://tiles.openfreemap.org/styles/liberty';

interface BoundaryState {
  hasError: boolean;
}

class MapErrorBoundary extends Component<
  { children: ReactNode },
  BoundaryState
> {
  state: BoundaryState = { hasError: false };

  static getDerivedStateFromError(): BoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.fallback}>
          <PaperSurface elevated>
            <Text style={typography.heading}>MapLibre Native Required</Text>
            <Text style={[typography.body, { marginTop: spacing.xs }]}>
              MapLibre requires an EAS Development Build and cannot run inside
              Expo Go.
            </Text>
          </PaperSurface>
        </View>
      );
    }
    return this.props.children;
  }
}

export default function MapSpikeScreen() {
  return (
    <View style={styles.container}>
      <MapErrorBoundary>
        <Map style={styles.map} mapStyle={DEFAULT_MAP_STYLE} />
      </MapErrorBoundary>
      <View style={styles.attribution}>
        <Text style={styles.attributionText}>
          © OpenStreetMap contributors · OpenFreeMap
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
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
    bottom: spacing.sm,
    right: spacing.sm,
    backgroundColor: 'rgba(250, 246, 240, 0.9)',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  attributionText: {
    fontSize: 11,
    color: colors.ink,
  },
});
