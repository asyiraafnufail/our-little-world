import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import { ScrapbookInput } from '@/components/ScrapbookInput';
import { useAuth } from '@/features/auth/AuthContext';
import { signInSchema } from '@/lib/schemas';
import { colors, spacing, typography } from '@/theme/tokens';

type SignInValues = z.infer<typeof signInSchema>;

export default function SignInScreen() {
  const { signIn, isConfigured } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  async function onSubmit(values: SignInValues) {
    if (!isConfigured) {
      Alert.alert(
        'Supabase Not Configured',
        'Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to .env first.',
      );
      return;
    }

    setSubmitting(true);
    try {
      await signIn(values.email, values.password, values.rememberMe);
    } catch (err) {
      Alert.alert(
        'Sign In Failed',
        err instanceof Error ? err.message : 'Please check your credentials.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={typography.title}>Welcome back</Text>
        <Text style={typography.caption}>
          Sign in to open your shared couple space.
        </Text>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <ScrapbookInput
              label="Email"
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="you@example.com"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.email?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <ScrapbookInput
              label="Password"
              secureTextEntry
              placeholder="••••••••"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.password?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="rememberMe"
          render={({ field: { onChange, value } }) => (
            <View style={styles.switchRow}>
              <View style={styles.switchText}>
                <Text style={typography.body}>Remember me</Text>
                <Text style={typography.caption}>
                  Keep your session securely on this device
                </Text>
              </View>
              <Switch
                value={value}
                onValueChange={onChange}
                trackColor={{ true: colors.accent, false: colors.border }}
              />
            </View>
          )}
        />

        <ScrapbookButton
          label={submitting ? 'Signing In...' : 'Sign In'}
          disabled={submitting}
          onPress={() => handleSubmit(onSubmit)()}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  switchText: {
    flex: 1,
    paddingRight: spacing.md,
  },
});
