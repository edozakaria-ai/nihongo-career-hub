"use client";

import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabase, isSupabaseConfigured } from "@/lib/career/supabase";
import { getMyProfile } from "@/lib/career/api";
import type { CareerProfile } from "@/lib/career/types";

export interface CareerAuthState {
  loading: boolean;
  configured: boolean;
  user: User | null;
  profile: CareerProfile | null;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

/** Status login + profil karier. Dipakai di semua halaman /career. */
export function useCareerAuth(): CareerAuthState {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<CareerProfile | null>(null);

  const loadProfile = useCallback(async (u: User | null) => {
    if (!u) {
      setProfile(null);
      return;
    }
    try {
      setProfile(await getMyProfile(u.id));
    } catch {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setLoading(false);
      return;
    }
    let active = true;
    sb.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      const u = data.session?.user ?? null;
      setUser(u);
      await loadProfile(u);
      if (active) setLoading(false);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      void loadProfile(u);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const refreshProfile = useCallback(async () => {
    await loadProfile(user);
  }, [loadProfile, user]);

  const signOut = useCallback(async () => {
    const sb = getSupabase();
    if (sb) await sb.auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  return { loading, configured: isSupabaseConfigured, user, profile, refreshProfile, signOut };
}
