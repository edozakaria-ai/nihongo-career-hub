"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePro } from "./usePro";
import { RedeemCode } from "./RedeemCode";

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
 *   <ProGate feature="JLPT Real Test" benefits={["Timer", "Skor per bagian"]}>
 *     ...isi yang hanya untuk Pro...
 *   </ProGate>
 *
 * PENTING: ini hanya mengatur TAMPILAN. Data yang benar-benar rahasia harus dikunci di database (fungsi has_pro).
 */
export function ProGate({
  feature,
  description,
  benefits = [],
  children,
}: {
  feature: string;
  description?: string;
  benefits?: string[];
  children: ReactNode;
}) {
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

        {benefits.length > 0 && (
          <ul className="mt-4 grid gap-2">
            {benefits.map((b) => (
              <li key={b} className="flex gap-2 text-sm text-ink">
                <span className="text-amber-500">★</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}

        {info?.preview && (
          <p className="mt-4 rounded-xl border border-indigo-500/40 bg-indigo-500/10 p-3 text-xs text-indigo-700 dark:text-indigo-300">
            🧪 Mode uji admin aktif: Anda sedang melihat tampilan akun Gratis. Matikan di halaman <Link href="/pro" className="font-semibold underline">/pro</Link>.
          </p>
        )}

        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          {user ? (
            <Link href="/pro" className="flex h-12 items-center justify-center rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600">
              Lihat tentang Pro
            </Link>
          ) : (
            <Link href={`/login?next=${encodeURIComponent(pathname)}`} className="flex h-12 items-center justify-center rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600">
              Masuk untuk melanjutkan
            </Link>
          )}
          <Link href="/" className="flex h-12 items-center justify-center rounded-xl border border-line font-semibold text-ink transition-colors hover:border-brand-500">
            Kembali ke Beranda
          </Link>
        </div>

        {user && (
          <div className="mt-6 border-t border-line pt-5">
            <p className="mb-2 text-sm font-semibold text-ink">Punya kode Pro?</p>
            <RedeemCode compact onSuccess={refresh} />
          </div>
        )}

        <p className="mt-5 text-xs text-ink-muted">Pro masih tahap uji coba (beta). Belum ada pembayaran — akses diberikan oleh admin lewat kode.</p>
      </div>
    </main>
  );
}
