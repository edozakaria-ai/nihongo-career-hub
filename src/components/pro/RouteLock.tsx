"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { proAreaFor } from "@/lib/akses";
import { LockIcon } from "./LockIcon";

/**
 * Penjaga halaman Pro. Dipasang SEKALI di Header.
 * - Di halaman Pro: menutup isi halaman dengan layar "Memeriksa akses…" (tidak ada kedipan isi).
 * - Jika bukan Pro / admin: diarahkan ke /pro/akses (info benefit + aktivasi).
 * Daftar halaman yang dikunci ada di src/lib/akses.ts.
 *
 * CATATAN: ini penguncian TAMPILAN. Data rahasia sungguhan harus dikunci di database.
 */
export function RouteLock({ isPro, loading }: { isPro: boolean; loading: boolean }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const area = proAreaFor(pathname);

  useEffect(() => {
    if (area && !loading && !isPro) {
      router.replace(`/pro/akses?fitur=${area.key}&dari=${encodeURIComponent(pathname)}`);
    }
  }, [area, loading, isPro, pathname, router]);

  // bukan halaman Pro, atau sudah dipastikan Pro → tidak menutup apa pun
  if (!area || (!loading && isPro)) return null;

  return (
    <div className="fixed inset-0 z-[35] flex items-center justify-center bg-surface px-4 pt-24" role="status" aria-live="polite">
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/20">
          <LockIcon className="h-7 w-7" />
        </span>
        <p className="mt-3 font-semibold text-ink">{area.feature}</p>
        <p className="mt-1 animate-pulse text-sm text-ink-muted">Memeriksa akses…</p>
      </div>
    </div>
  );
}
