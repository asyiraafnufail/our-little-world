import { supabase } from '@/lib/supabase';
import type { Couple, Profile } from '@/types/database.types';

export async function fetchMyProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }
  return data as Profile | null;
}

export async function fetchCoupleAndPartner(
  coupleId: string,
  myUserId: string,
): Promise<{ couple: Couple | null; partner: Profile | null }> {
  const [coupleRes, membersRes] = await Promise.all([
    supabase.from('couples').select('*').eq('id', coupleId).maybeSingle(),
    supabase.from('profiles').select('*').eq('couple_id', coupleId),
  ]);

  if (coupleRes.error) {
    throw coupleRes.error;
  }
  if (membersRes.error) {
    throw membersRes.error;
  }

  const members = (membersRes.data ?? []) as Profile[];
  const partner = members.find((m) => m.id !== myUserId) ?? null;

  return {
    couple: coupleRes.data as Couple | null,
    partner,
  };
}

export async function createCoupleSpace(
  name: string,
  relationshipStartDate?: string,
): Promise<string> {
  const { data, error } = await supabase.rpc('create_couple_space', {
    p_name: name,
  });

  if (error) {
    throw error;
  }

  const coupleId = data as string;
  if (relationshipStartDate && relationshipStartDate.trim() !== '') {
    const { error: updateError } = await supabase
      .from('couples')
      .update({ relationship_start_date: relationshipStartDate.trim() })
      .eq('id', coupleId);
    if (updateError) {
      throw updateError;
    }
  }

  return coupleId;
}

export async function createCoupleInvitation(
  ttlHours = 48,
): Promise<{ invitationId: string; rawToken: string; expiresAt: string }> {
  const { data, error } = await supabase.rpc('create_couple_invitation', {
    p_ttl_hours: ttlHours,
  });

  if (error) {
    throw error;
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row) {
    throw new Error('Failed to generate invitation');
  }

  return {
    invitationId: row.invitation_id as string,
    rawToken: row.raw_token as string,
    expiresAt: row.expires_at as string,
  };
}

export async function acceptCoupleInvitation(rawToken: string): Promise<string> {
  const { data, error } = await supabase.rpc('accept_couple_invitation', {
    p_raw_token: rawToken,
  });

  if (error) {
    throw error;
  }

  return data as string;
}

export async function updateCoupleDetails(
  coupleId: string,
  patch: { name?: string | null; relationship_start_date?: string | null },
): Promise<void> {
  const { error } = await supabase
    .from('couples')
    .update(patch)
    .eq('id', coupleId);

  if (error) {
    throw error;
  }
}

export async function updateMyProfile(
  userId: string,
  patch: { display_name?: string },
): Promise<void> {
  const { error } = await supabase
    .from('profiles')
    .update(patch)
    .eq('id', userId);

  if (error) {
    throw error;
  }
}

export async function fetchCoupleStorageUsageBytes(
  coupleId: string,
): Promise<number> {
  const { data, error } = await supabase
    .from('photos')
    .select('file_size_bytes')
    .eq('couple_id', coupleId);

  if (error) {
    throw error;
  }

  return (data ?? []).reduce(
    (sum, row) => sum + (Number(row.file_size_bytes) || 0),
    0,
  );
}
