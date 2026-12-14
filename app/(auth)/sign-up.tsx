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
import { signUpSchema } from '@/lib/schemas';
import { colors, spacing, typography } from '@/theme/tokens';

type SignUpValues = z.infer<typeof signUpSchema>;

export default function SignUpScreen() {
  const { signUp, isConfigured } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      displayName: '',
      email: '',
      password: '',
      confirmPassword: '',
      rememberMe: true,
    },
  });

  async function onSubmit(values: SignUpValues) {
    if (!isConfigured) {
      Alert.alert(
        'Supabase Not Configured',
        'Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to .env first.',
      );
      return;
    }

    setSubmitting(true);
    try {
      await signUp(
        values.displayName,
        values.email,
        values.password,
        values.rememberMe,
      );
      Alert.alert(
        'Account Created',
        'If email confirmation is enabled in Supabase, please check your inbox.',
      );
    } catch (err) {
      Alert.alert(
        'Sign Up Failed',
        err instanceof Error ? err.message : 'Unable to create account.',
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
        <Text style={typography.title}>Create your account</Text>
        <Text style={typography.caption}>
          Each partner signs up with their own private account.
        </Text>

        <Controller
          control={control}
          name="displayName"
          render={({ field: { onChange, onBlur, value } }) => (
            <ScrapbookInput
              label="Display Name"
              placeholder="Your name"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.displayName?.message}
            />
          )}
        />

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
              placeholder="At least 6 characters"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.password?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <ScrapbookInput
              label="Confirm Password"
              secureTextEntry
              placeholder="Repeat password"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.confirmPassword?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="rememberMe"
          render={({ field: { onChange, value } }) => (
            <View style={styles.switchRow}>
              <Text style={typography.body}>Remember me</Text>
              <Switch
                value={value}
                onValueChange={onChange}
                trackColor={{ true: colors.accent, false: colors.border }}
              />
            </View>
          )}
        />

        <ScrapbookButton
          label={submitting ? 'Creating Account...' : 'Create Account'}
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
});
