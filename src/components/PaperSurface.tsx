import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors, radii, shadows, spacing } from '@/theme/tokens';

interface PaperSurfaceProps extends ViewProps {
  padded?: boolean;
  elevated?: boolean;
}

export function PaperSurface({
  children,
  style,
  padded = true,
  elevated = false,
  ...rest
}: PaperSurfaceProps) {
  return (
    <View
      style={[
        styles.base,
        padded && styles.padded,
        elevated && shadows.polaroid,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.card,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  padded: {
    padding: spacing.md,
  },
});
