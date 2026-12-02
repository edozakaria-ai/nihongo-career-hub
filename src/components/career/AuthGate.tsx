"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import type { CareerAuthState } from "./useCareerAuth";
import type { CareerProfile } from "@/lib/career/types";

interface Props {
  auth: CareerAuthState;
  /** Path yang dituju setelah login, mis. "/career/lowongan/abc" */
  nextPath: string;
  children: (user: User, profile: CareerProfile | null) => ReactNode;
}

/** Menampilkan isi hanya jika user sudah login. Data tetap dilindungi RLS di Supabase. */
export function AuthGate({ auth, nextPath, children }: Props) {
  if (auth.loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-gray-500" role="status">
        <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
        Memuat…
      </div>
    );
  }

  if (!auth.configured) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
        <h2 className="mb-2 text-base font-bold">Modul Karier belum terhubung ke database</h2>
        <p>
          Isi environment variable <code>NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
          <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> di Vercel (Settings → Environment Variables), lalu lakukan
          Redeploy. Panduan lengkap ada di <code>docs/TAHAP4_KARIER.md</code>.
        </p>
      </div>
    );
  }

  if (!auth.user) {
    const href = `/career/masuk?next=${encodeURIComponent(nextPath)}`;
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-2xl dark:bg-orange-900/40" aria-hidden>
          🔒
        </div>
        <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">Masuk untuk melihat lowongan</h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Lowongan penerjemah &amp; interpreter hanya dapat dilihat, dibagikan, dan dipasang oleh anggota terdaftar.
          Pendaftaran gratis.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={href} className="rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600">
            Masuk
          </Link>
          <Link href={`${href}&mode=daftar`} className="rounded-lg border border-orange-500 px-5 py-2.5 text-sm font-semibold text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950">
            Daftar akun baru
          </Link>
        </div>
      </div>
    );
  }

  return <>{children(auth.user, auth.profile)}</>;
}
