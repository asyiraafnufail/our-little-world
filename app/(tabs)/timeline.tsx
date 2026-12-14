import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PaperSurface } from '@/components/PaperSurface';
import { colors, spacing, typography } from '@/theme/tokens';

export default function TimelineScreen() {
  return (
    <View style={styles.container}>
      <PaperSurface elevated>
        <Text style={typography.heading}>Timeline</Text>
        <Text style={[typography.body, { marginTop: spacing.xs }]}>
          Chronological memories grouped by month and year will appear here in
          Milestone E.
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
