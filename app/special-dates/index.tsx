import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { EmptyState } from '@/components/EmptyState';
import { PaperSurface } from '@/components/PaperSurface';
import { ScrapbookButton } from '@/components/ScrapbookButton';
import { ScrapbookInput } from '@/components/ScrapbookInput';
import { useAuth } from '@/features/auth/AuthContext';
import { updateCoupleDetails } from '@/features/couple/couple-service';
import {
  createSpecialDate,
  deleteSpecialDate,
  fetchSpecialDates,
} from '@/features/special-dates/special-dates-service';
import {
  calculateDaysTogether,
  getNextAnniversaryCountdown,
} from '@/lib/dates';
import { queryClient } from '@/lib/query-client';
import { specialDateFormSchema } from '@/lib/schemas';
import { colors, spacing, typography } from '@/theme/tokens';

type SpecialDateValues = z.infer<typeof specialDateFormSchema>;

export default function SpecialDatesScreen() {
  const { user, profile, couple, refreshCoupleState } = useAuth();
  const [startDateInput, setStartDateInput] = useState(
    couple?.relationship_start_date ?? '',
  );
  const [savingStart, setSavingStart] = useState(false);

  const { data: dates = [] } = useQuery({
    queryKey: ['special-dates', profile?.couple_id ?? 'none'],
    enabled: Boolean(profile?.couple_id),
    queryFn: () => fetchSpecialDates(profile!.couple_id as string),
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SpecialDateValues>({
    resolver: zodResolver(specialDateFormSchema),
    defaultValues: { title: '', eventDate: '', repeatYearly: true },
  });

  async function handleSaveStartDate() {
    if (!couple) return;
    if (startDateInput && !/^\d{4}-\d{2}-\d{2}$/.test(startDateInput.trim())) {
      Alert.alert('Invalid Format', 'Use YYYY-MM-DD format.');
      return;
    }
    setSavingStart(true);
    try {
      await updateCoupleDetails(couple.id, {
        relationship_start_date: startDateInput.trim() || null,
      });
      await refreshCoupleState();
      Alert.alert('Saved', 'Relationship start date updated.');
    } catch (err) {
      Alert.alert(
        'Save Failed',
        err instanceof Error ? err.message : 'Unable to save date.',
      );
    } finally {
      setSavingStart(false);
    }
  }

  async function onAddSpecialDate(values: SpecialDateValues) {
    if (!profile?.couple_id || !user) return;
    try {
      await createSpecialDate({
        coupleId: profile.couple_id,
        userId: user.id,
        title: values.title.trim(),
        eventDate: values.eventDate.trim(),
        repeatYearly: values.repeatYearly,
      });
      await queryClient.invalidateQueries({ queryKey: ['special-dates'] });
      reset({ title: '', eventDate: '', repeatYearly: true });
    } catch (err) {
      Alert.alert(
        'Could Not Add Date',
        err instanceof Error ? err.message : 'Please try again.',
      );
    }
  }

  function handleDelete(id: string) {
    Alert.alert('Delete Special Date', 'Remove this date?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteSpecialDate(id);
          await queryClient.invalidateQueries({ queryKey: ['special-dates'] });
        },
      },
    ]);
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <PaperSurface elevated style={styles.card}>
        <Text style={typography.heading}>Relationship Start Date</Text>
        {couple?.relationship_start_date ? (
          <Text style={typography.body}>
            {calculateDaysTogether(couple.relationship_start_date)} days together
          </Text>
        ) : (
          <Text style={typography.caption}>
            Set your start date to track days together on Home.
          </Text>
        )}
        <ScrapbookInput
          label="Start Date (YYYY-MM-DD)"
          placeholder="2024-02-14"
          value={startDateInput}
          onChangeText={setStartDateInput}
        />
        <ScrapbookButton
          label={savingStart ? 'Saving...' : 'Save Start Date'}
          disabled={savingStart}
          onPress={handleSaveStartDate}
        />
      </PaperSurface>

      <PaperSurface elevated style={styles.card}>
        <Text style={typography.heading}>Add Special Date</Text>
        <Controller
          control={control}
          name="title"
          render={({ field: { onChange, onBlur, value } }) => (
            <ScrapbookInput
              label="Title"
              placeholder="Our Anniversary"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.title?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="eventDate"
          render={({ field: { onChange, onBlur, value } }) => (
            <ScrapbookInput
              label="Date (YYYY-MM-DD)"
              placeholder="2024-02-14"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.eventDate?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="repeatYearly"
          render={({ field: { onChange, value } }) => (
            <View style={styles.switchRow}>
              <Text style={typography.body}>Repeat yearly</Text>
              <Switch
                value={value}
                onValueChange={onChange}
                trackColor={{ true: colors.accent, false: colors.border }}
              />
            </View>
          )}
        />
        <ScrapbookButton
          label="Add Special Date"
          onPress={() => handleSubmit(onAddSpecialDate)()}
        />
      </PaperSurface>

      {dates.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="No special dates yet"
          description="Add anniversaries, birthdays, or milestones to count down together."
        />
      ) : (
        dates.map((item) => {
          const countdown = getNextAnniversaryCountdown(
            item.event_date,
            item.repeat_yearly,
          );
          return (
            <PaperSurface key={item.id} style={styles.dateRow}>
              <View style={styles.dateInfo}>
                <Text style={typography.heading}>{item.title}</Text>
                <Text style={typography.caption}>
                  {item.event_date} ·{' '}
                  {countdown.isToday
                    ? 'Today!'
                    : countdown.daysUntil > 0
                      ? `In ${countdown.daysUntil} days`
                      : `${Math.abs(countdown.daysUntil)} days ago`}
                </Text>
              </View>
              <ScrapbookButton
                label="Delete"
                variant="secondary"
                onPress={() => handleDelete(item.id)}
              />
            </PaperSurface>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  content: {
    padding: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  card: {
    gap: spacing.sm,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  dateInfo: {
    flex: 1,
    gap: 2,
  },
});
