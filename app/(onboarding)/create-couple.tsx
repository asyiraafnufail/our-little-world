import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import { ScrapbookInput } from '@/components/ScrapbookInput';
import { useAuth } from '@/features/auth/AuthContext';
import { createCoupleSpace } from '@/features/couple/couple-service';
import { createCoupleSchema } from '@/lib/schemas';
import { colors, spacing, typography } from '@/theme/tokens';

type CreateCoupleValues = z.infer<typeof createCoupleSchema>;

export default function CreateCoupleScreen() {
  const router = useRouter();
  const { refreshCoupleState, signOut } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateCoupleValues>({
    resolver: zodResolver(createCoupleSchema),
    defaultValues: {
      name: 'Our Little World',
      relationshipStartDate: '',
    },
  });

  async function onSubmit(values: CreateCoupleValues) {
    setSubmitting(true);
    try {
      await createCoupleSpace(values.name, values.relationshipStartDate);
      await refreshCoupleState();
    } catch (err) {
      Alert.alert(
        'Could Not Create Space',
        err instanceof Error ? err.message : 'Please try again.',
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
      <Text style={typography.title}>Start your shared space</Text>
      <Text style={typography.caption}>
        Create a private couple space, or join an existing one with an
        invitation code from your partner.
      </Text>

      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, onBlur, value } }) => (
          <ScrapbookInput
            label="Couple Space Name"
            placeholder="Our Little World"
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            error={errors.name?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="relationshipStartDate"
        render={({ field: { onChange, onBlur, value } }) => (
          <ScrapbookInput
            label="Relationship Start Date (optional)"
            placeholder="YYYY-MM-DD"
            value={value}
            onBlur={onBlur}
            onChangeText={onChange}
            error={errors.relationshipStartDate?.message}
          />
        )}
      />

      <View style={styles.actions}>
        <ScrapbookButton
          label={submitting ? 'Creating...' : 'Create Couple Space'}
          disabled={submitting}
          onPress={() => handleSubmit(onSubmit)()}
        />
        <ScrapbookButton
          label="I Have an Invitation Code"
          variant="secondary"
          onPress={() => router.push('/(onboarding)/accept-invite')}
        />
        <ScrapbookButton
          label="Sign Out"
          variant="secondary"
          onPress={() => signOut()}
        />
      </View>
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
  actions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
});
