import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { queryClient } from '@/lib/query-client';
import { setRememberMePreference } from '@/lib/secure-storage';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  fetchCoupleAndPartner,
  fetchMyProfile,
} from '@/features/couple/couple-service';
import type { Couple, Profile } from '@/types/database.types';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  couple: Couple | null;
  partner: Profile | null;
  isLoading: boolean;
  isConfigured: boolean;
  signIn: (
    email: string,
    password: string,
    rememberMe: boolean,
  ) => Promise<void>;
  signUp: (
    displayName: string,
    email: string,
    password: string,
    rememberMe: boolean,
  ) => Promise<void>;
  signOut: () => Promise<void>;
  refreshCoupleState: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [couple, setCouple] = useState<Couple | null>(null);
  const [partner, setPartner] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);

  const loadUserContext = useCallback(async (activeSession: Session | null) => {
    if (!activeSession?.user) {
      setProfile(null);
      setCouple(null);
      setPartner(null);
      return;
    }

    const myProfile = await fetchMyProfile(activeSession.user.id);
    setProfile(myProfile);

    if (myProfile?.couple_id) {
      const { couple: myCouple, partner: myPartner } =
        await fetchCoupleAndPartner(myProfile.couple_id, activeSession.user.id);
      setCouple(myCouple);
      setPartner(myPartner);
    } else {
      setCouple(null);
      setPartner(null);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        setSession(data.session);
        return loadUserContext(data.session);
      })
      .catch(() => {
        if (!mounted) return;
        setProfile(null);
        setCouple(null);
        setPartner(null);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        loadUserContext(nextSession).catch(() => {});
      },
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadUserContext]);

  const signIn = useCallback(
    async (email: string, password: string, rememberMe: boolean) => {
      setRememberMePreference(rememberMe);
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
    },
    [],
  );

  const signUp = useCallback(
    async (
      displayName: string,
      email: string,
      password: string,
      rememberMe: boolean,
    ) => {
      setRememberMePreference(rememberMe);
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { display_name: displayName.trim() },
        },
      });
      if (error) throw error;
    },
    [],
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    queryClient.clear();
    setSession(null);
    setProfile(null);
    setCouple(null);
    setPartner(null);
  }, []);

  const refreshCoupleState = useCallback(async () => {
    await loadUserContext(session);
  }, [loadUserContext, session]);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        profile,
        couple,
        partner,
        isLoading,
        isConfigured: isSupabaseConfigured,
        signIn,
        signUp,
        signOut,
        refreshCoupleState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
