import { createClient } from '@supabase/supabase-js';
import { secureStorageAdapter } from '@/lib/secure-storage';

const rawUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const rawAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const isSupabaseConfigured =
  rawUrl.startsWith('https://') &&
  !rawUrl.includes('your-project-ref') &&
  rawAnonKey.length > 20 &&
  !rawAnonKey.includes('your-supabase-anon-key');

const supabaseUrl = isSupabaseConfigured
  ? rawUrl
  : 'https://placeholder.supabase.co';
const supabaseAnonKey = isSupabaseConfigured
  ? rawAnonKey
  : 'placeholder-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: secureStorageAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
