import { supabase } from '@/lib/supabase';
import type { SpecialDate } from '@/types/database.types';

export async function fetchSpecialDates(
  coupleId: string,
): Promise<SpecialDate[]> {
  const { data, error } = await supabase
    .from('special_dates')
    .select('*')
    .eq('couple_id', coupleId)
    .order('event_date', { ascending: true });

  if (error) throw error;
  return (data ?? []) as SpecialDate[];
}

export async function createSpecialDate(params: {
  coupleId: string;
  userId: string;
  title: string;
  eventDate: string;
  repeatYearly: boolean;
}): Promise<SpecialDate> {
  const { data, error } = await supabase
    .from('special_dates')
    .insert({
      couple_id: params.coupleId,
      created_by: params.userId,
      title: params.title,
      event_date: params.eventDate,
      repeat_yearly: params.repeatYearly,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data as SpecialDate;
}

export async function deleteSpecialDate(id: string): Promise<void> {
  const { error } = await supabase.from('special_dates').delete().eq('id', id);
  if (error) throw error;
}
