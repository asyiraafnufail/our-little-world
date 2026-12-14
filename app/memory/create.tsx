import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PaperSurface } from '@/components/PaperSurface';
import { colors, spacing, typography } from '@/theme/tokens';

export default function CreateMemoryModal() {
  return (
    <View style={styles.container}>
      <PaperSurface elevated>
        <Text style={typography.heading}>New Memory</Text>
        <Text style={[typography.body, { marginTop: spacing.xs }]}>
          Full multi-photo memory creation flow will be built in Milestone C.
        </Text>
      </PaperSurface>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
    padding: spacing.md,
  },
});
