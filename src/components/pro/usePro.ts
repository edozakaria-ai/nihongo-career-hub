"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { useUser } from "@/components/auth/useUser";

/**
 * Status Pro pengguna untuk TAMPILAN (menampilkan/menyembunyikan kartu kunci).
 * Penguncian yang sebenarnya dilakukan di database (fungsi has_pro) — jangan mengandalkan ini untuk keamanan.
 */
export type ProInfo = {
  active: boolean; // dipakai tampilan (bisa dipengaruhi "mode uji")
  realActive: boolean; // status sebenarnya
  staff: boolean;
  isPro: boolean;
  until: string | null;
  preview: boolean; // mode uji "tampilkan sebagai Gratis" (hanya admin)
};

const EVENT = "nch-pro-change";
const PREVIEW_KEY = "nch-pro-preview";

export const notifyProChange = () => {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(EVENT));
};

/** Khusus admin: lihat web seolah-olah akun Gratis (hanya tampilan) */
export function setProPreview(asFree: boolean) {
  try {
    if (asFree) localStorage.setItem(PREVIEW_KEY, "free");
    else localStorage.removeItem(PREVIEW_KEY);
  } catch {
    /* abaikan */
  }
  notifyProChange();
}

export function usePro() {
  const { user, loading: userLoading } = useUser();
  const [info, setInfo] = useState<ProInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const sb = getSupabase();
    if (!sb || !user) {
      setInfo(null);
      setLoading(false);
      return;
    }
    const { data } = await sb.from("profiles").select("role, is_pro, pro_until").eq("id", user.id).maybeSingle();
    const staff = data?.role === "admin" || data?.role === "moderator";
    const until: string | null = data?.pro_until ?? null;
    const real = staff || (!!data?.is_pro && (!until || new Date(until).getTime() > Date.now()));
    let preview = false;
    try {
      preview = staff && localStorage.getItem(PREVIEW_KEY) === "free";
    } catch {
      /* abaikan */
    }
    setInfo({ active: preview ? false : real, realActive: real, staff, isPro: !!data?.is_pro, until, preview });
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (userLoading) return;
    setLoading(true);
    load();
  }, [userLoading, load]);

  useEffect(() => {
    const h = () => load();
    window.addEventListener(EVENT, h);
    return () => window.removeEventListener(EVENT, h);
  }, [load]);

  return { user, info, loading: userLoading || loading, isPro: !!info?.active, refresh: load };
}
