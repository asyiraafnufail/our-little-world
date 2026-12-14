import React, { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoadingState } from '@/components/LoadingState';
import { AuthProvider, useAuth } from '@/features/auth/AuthContext';
import { queryClient } from '@/lib/query-client';
import { colors } from '@/theme/tokens';

function AuthGate() {
  const { session, profile, isLoading, isConfigured } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || !isConfigured) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboardingGroup = segments[0] === '(onboarding)';

    if (!session) {
      if (!inAuthGroup) {
        router.replace('/(auth)/welcome');
      }
      return;
    }

    if (!profile?.couple_id) {
      if (!inOnboardingGroup) {
        router.replace('/(onboarding)/create-couple');
      }
      return;
    }

    if (inAuthGroup || inOnboardingGroup) {
      router.replace('/(tabs)');
    }
  }, [isLoading, isConfigured, session, profile?.couple_id, segments, router]);

  if (isLoading) {
    return <LoadingState message="Opening your scrapbook..." />;
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.paper },
        headerTintColor: colors.ink,
        contentStyle: { backgroundColor: colors.paper },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
      <Stack.Screen
        name="memory/create"
        options={{ presentation: 'modal', title: 'New Memory' }}
      />
      <Stack.Screen name="memory/[id]" options={{ title: 'Memory' }} />
      <Stack.Screen name="memory/edit/[id]" options={{ title: 'Edit Memory' }} />
      <Stack.Screen
        name="memory/photo-viewer"
        options={{ headerShown: false, presentation: 'fullScreenModal' }}
      />
      <Stack.Screen name="album/[id]" options={{ title: 'Album' }} />
      <Stack.Screen
        name="special-dates/index"
        options={{ title: 'Anniversaries & Dates' }}
      />
      <Stack.Screen name="settings/index" options={{ title: 'Settings' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <StatusBar style="dark" />
          <AuthGate />
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
