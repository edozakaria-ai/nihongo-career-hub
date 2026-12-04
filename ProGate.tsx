"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePro } from "./usePro";
import { RedeemCode } from "./RedeemCode";
import { PRO_FEATURES } from "@/lib/pro";

/** Lencana kecil "PRO" untuk ditaruh di judul fitur */
export function ProBadge({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex h-5 items-center rounded-md bg-amber-400 px-1.5 text-[10px] font-black tracking-wide text-black ${className}`}>
      ★ PRO
    </span>
  );
}

/**
 * Gerbang Pro. Bungkus konten khusus Pro:
 *
 *   <ProGate feature="Dashboard" description="...">
 *     ...isi yang hanya untuk Pro...
 *   </ProGate>
 *
 * Akun Pro langsung melihat isinya tanpa gangguan. Akun Gratis melihat ajakan aktivasi + daftar benefit.
 * PENTING: ini hanya mengatur TAMPILAN. Data yang benar-benar rahasia harus dikunci di database (fungsi has_pro).
 */
export function ProGate({ feature, description, children }: { feature: string; description?: string; children: ReactNode }) {
  const pathname = usePathname() || "/";
  const { user, info, loading, isPro, refresh } = usePro();

  if (loading) {
    return (
      <div className="container max-w-2xl py-10">
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface-muted" />
      </div>
    );
  }

  if (isPro) return <>{children}</>;

  return (
    <main className="container max-w-2xl py-8 sm:py-12">
      <div className="rounded-3xl border border-amber-500/40 bg-gradient-to-br from-amber-400/15 via-brand-500/5 to-transparent p-5 sm:p-8">
        {/* Judul */}
        <div className="flex items-center gap-3">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-3xl">🔒</span>
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink-muted">
              Fitur Pro <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] text-ink">BETA</span>
            </p>
            <h1 className="text-2xl font-extrabold text-ink">{feature}</h1>
          </div>
        </div>
        {description && <p className="mt-4 text-ink-muted">{description}</p>}

        {info?.preview && (
          <p className="mt-4 rounded-xl border border-indigo-500/40 bg-indigo-500/10 p-3 text-xs text-indigo-700 dark:text-indigo-300">
            🧪 Mode uji admin aktif: Anda sedang melihat tampilan akun Gratis. Matikan di halaman{" "}
            <Link href="/pro" className="font-semibold underline">/pro</Link>.
          </p>
        )}

        {/* Aktivasi */}
        <section className="mt-6 rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <h2 className="text-lg font-extrabold text-ink">Aktivasi Pro sekarang</h2>
          {user ? (
            <>
              <p className="mt-1 text-sm text-ink-muted">Masukkan kode Pro Anda untuk membuka fitur ini.</p>
              <div className="mt-3">
                <RedeemCode compact onSuccess={refresh} />
              </div>
              <p className="mt-3 text-xs text-ink-muted">Belum punya kode? Pro masih tahap uji coba (beta) — kode dibagikan oleh admin. Harga diumumkan menjelang peluncuran.</p>
            </>
          ) : (
            <>
              <p className="mt-1 text-sm text-ink-muted">Masuk atau daftar akun gratis, lalu aktifkan Pro dengan kode.</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <Link href={`/login?next=${encodeURIComponent(pathname)}`} className="flex h-12 items-center justify-center rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600">
                  Masuk
                </Link>
                <Link href="/register" className="flex h-12 items-center justify-center rounded-xl border border-line font-semibold text-ink transition-colors hover:border-brand-500">
                  Daftar gratis
                </Link>
              </div>
            </>
          )}
        </section>

        {/* Benefit */}
        <section className="mt-5">
          <h2 className="text-base font-extrabold text-ink">Yang Anda dapatkan dengan Pro</h2>
          <ul className="mt-3 grid gap-3">
            {PRO_FEATURES.map((f) => (
              <li key={f.t} className="flex gap-3">
                <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${f.ready ? "bg-emerald-500 text-white" : "bg-surface-muted text-ink-muted"}`}>
                  {f.ready ? "✓" : "★"}
                </span>
                <span className="min-w-0 text-sm">
                  <span className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                    {f.t}
                    {!f.ready && <span className="rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-bold text-ink-muted">Segera hadir</span>}
                  </span>
                  <span className="block text-ink-muted">{f.d}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
          <Link href="/pro" className="flex h-11 items-center rounded-xl border border-line px-5 text-sm font-semibold text-ink transition-colors hover:border-brand-500">
            Pelajari tentang Pro
          </Link>
          <Link href="/" className="flex h-11 items-center rounded-xl px-5 text-sm font-semibold text-ink-muted transition-colors hover:text-ink">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
