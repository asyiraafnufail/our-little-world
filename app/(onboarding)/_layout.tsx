import React from 'react';
import { Stack } from 'expo-router';
import { colors } from '@/theme/tokens';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.paper },
        headerTintColor: colors.ink,
        contentStyle: { backgroundColor: colors.paper },
      }}
    >
      <Stack.Screen
        name="create-couple"
        options={{ title: 'Create Couple Space' }}
      />
      <Stack.Screen
        name="accept-invite"
        options={{ title: 'Join Partner' }}
      />
    </Stack>
  );
}
