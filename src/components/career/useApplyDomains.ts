"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import type { ApplyDomain } from "@/lib/career";

/** Daftar situs lamaran yang diizinkan (dibaca dari database) */
export function useApplyDomains() {
  const [list, setList] = useState<ApplyDomain[]>([]);
  const [ready, setReady] = useState(false);

  const reload = useCallback(async () => {
    const sb = getSupabase();
    if (!sb) {
      setReady(true);
      return;
    }
    const { data } = await sb.from("apply_domains").select("domain, name").order("name");
    setList((data as ApplyDomain[]) ?? []);
    setReady(true);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { list, domains: list.map((d) => d.domain), ready, reload };
}
