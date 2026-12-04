"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import { useUser } from "./useUser";
import { usePro } from "@/components/pro/usePro";

/** Tombol ★ Pro di header: kuning penuh = ajakan (Gratis / belum masuk), garis tipis = sudah Pro */
function ProPill() {
  const { info, loading } = usePro();
  const active = !loading && !!info?.realActive;
  const base = "flex h-9 shrink-0 items-center gap-1 rounded-lg px-3 text-sm font-extrabold transition-colors";
  return (
    <Link
      href="/pro"
      aria-label={active ? "Status Pro aktif" : "Lihat Pro"}
      className={
        active || loading
          ? `${base} border border-amber-400/60 text-amber-600 hover:bg-amber-400/10 dark:text-amber-300`
          : `${base} bg-amber-400 text-black shadow-sm hover:bg-amber-300`
      }
    >
      <span aria-hidden="true">★</span> Pro
    </Link>
  );
}

/** Tombol di header: ★ Pro + "Masuk / Daftar" saat belum login, atau avatar + menu saat sudah login */
export function AuthButtons() {
  const { user, loading } = useUser();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const name = (user?.user_metadata?.display_name as string | undefined) || user?.email?.split("@")[0] || "?";
  const item = "flex h-10 items-center rounded-xl px-3 text-sm text-ink hover:bg-surface-muted";

  return (
    <div className="flex items-center gap-2">
      <ProPill />

      {/* Saat sesi sedang dicek: tempat kosong seukuran tombol (agar header tidak "loncat") */}
      {loading && <div className="hidden h-9 w-[150px] sm:block" aria-hidden="true" />}

      {!loading && !user && (
        <div className="hidden items-center gap-2 sm:flex">
          <Link href="/login" className="flex h-9 items-center rounded-lg px-3 text-sm font-semibold text-ink transition-colors hover:text-brand-600">
            Masuk
          </Link>
          <Link href="/register" className="flex h-9 items-center rounded-lg bg-brand-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-600">
            Daftar
          </Link>
        </div>
      )}

      {!loading && user && (
        <div ref={ref} className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={open}
            aria-label="Menu akun"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-sm font-black uppercase text-white ring-offset-2 transition hover:ring-2 hover:ring-brand-500"
          >
            {name.charAt(0)}
          </button>
          {open && (
            <div className="animate-fade-in absolute right-0 top-full z-50 mt-2 w-56 rounded-2xl border border-line bg-surface p-2 shadow-xl">
              <div className="border-b border-line px-3 pb-2 pt-1">
                <p className="truncate text-sm font-bold text-ink">{name}</p>
                <p className="truncate text-xs text-ink-muted">{user.email}</p>
              </div>
              <Link href="/akun" onClick={() => setOpen(false)} className={`mt-1 ${item}`}>
                👤 Akun saya
              </Link>
              <Link href="/dashboard" onClick={() => setOpen(false)} className={item}>
                📊 Dashboard
              </Link>
              <Link href="/hafalan" onClick={() => setOpen(false)} className={item}>
                📚 Hafalan
              </Link>
              <button
                type="button"
                onClick={async () => {
                  setOpen(false);
                  await getSupabase()?.auth.signOut();
                  router.refresh();
                }}
                className="flex h-10 w-full items-center rounded-xl px-3 text-left text-sm text-red-600 hover:bg-surface-muted dark:text-red-300"
              >
                ↪ Keluar
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
