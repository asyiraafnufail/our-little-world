import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import { ScrapbookInput } from '@/components/ScrapbookInput';
import { useAuth } from '@/features/auth/AuthContext';
import { acceptCoupleInvitation } from '@/features/couple/couple-service';
import { acceptInviteSchema } from '@/lib/schemas';
import { colors, spacing, typography } from '@/theme/tokens';

type AcceptInviteValues = z.infer<typeof acceptInviteSchema>;

export default function AcceptInviteScreen() {
  const { refreshCoupleState } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AcceptInviteValues>({
    resolver: zodResolver(acceptInviteSchema),
    defaultValues: { token: '' },
  });

  async function onSubmit(values: AcceptInviteValues) {
    setSubmitting(true);
    try {
      await acceptCoupleInvitation(values.token);
      await refreshCoupleState();
    } catch (err) {
      Alert.alert(
        'Invitation Failed',
        err instanceof Error ? err.message : 'Invalid or expired code.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={typography.title}>Join your partner</Text>
      <Text style={typography.caption}>
        Paste the single-use invitation code your partner generated in Settings.
      </Text>

      <Controller
        control={control}
        name="token"
        render={({ field: { onChange, onBlur, value } }) => (
          <ScrapbookInput
            label="Invitation Code"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="Paste invitation code"
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            error={errors.token?.message}
          />
        )}
      />

      <ScrapbookButton
        label={submitting ? 'Joining...' : 'Accept Invitation'}
        disabled={submitting}
        onPress={() => handleSubmit(onSubmit)()}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
});
