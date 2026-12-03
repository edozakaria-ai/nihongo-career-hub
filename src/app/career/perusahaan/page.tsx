"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";
import { useUser } from "@/components/auth/useUser";
import { useApplyDomains } from "@/components/career/useApplyDomains";

type Company = { name: string; city: string | null; is_verified: boolean };

const STEPS = [
  { n: "1", title: "Buat profil perusahaan", desc: "Isi sekali saja: nama, kota, dan website." },
  { n: "2", title: "Isi lowongan", desc: "Posisi, gaji, persyaratan, dan cara melamar (email atau link situs lowongan resmi)." },
  { n: "3", title: "Diperiksa & tayang", desc: "Perusahaan baru diperiksa admin. Setelah terverifikasi, lowongan berikutnya tayang langsung." },
];

export default function CompanyHome() {
  const { user, loading } = useUser();
  const { list } = useApplyDomains();
  const [company, setCompany] = useState<Company | null | undefined>(undefined);
  const [counts, setCounts] = useState<{ published: number; pending: number; closed: number } | null>(null);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb || !user) return;
    sb.from("companies")
      .select("name, city, is_verified")
      .eq("owner_id", user.id)
      .maybeSingle()
      .then(({ data }) => setCompany((data as Company) ?? null));
    sb.from("jobs")
      .select("status")
      .eq("owner_id", user.id)
      .then(({ data }) => {
        const rows = (data ?? []) as { status: string }[];
        setCounts({
          published: rows.filter((r) => r.status === "published").length,
          pending: rows.filter((r) => r.status === "pending").length,
          closed: rows.filter((r) => r.status === "closed").length,
        });
      });
  }, [user]);

  return (
    <main>
      <section className="border-b border-line bg-gradient-to-br from-brand-500/15 via-violet-500/5 to-transparent">
        <div className="container py-8 sm:py-12">
          <h1 className="text-2xl font-extrabold text-ink sm:text-4xl">
            Cari karyawan <span className="text-brand-600 dark:text-brand-300">berbahasa Jepang</span>
            <span lang="ja" className="ml-2 font-jp text-base font-medium text-ink-muted sm:text-xl">企業の方へ</span>
          </h1>
          <p className="mt-1 max-w-2xl text-ink-muted">Pasang lowongan gratis dan jangkau pencari kerja yang sedang belajar bahasa Jepang.</p>

          <div className="mt-5 flex flex-wrap gap-2">
            {loading ? (
              <div className="h-12 w-48 animate-pulse rounded-xl bg-surface-muted" />
            ) : user ? (
              <>
                <Link href="/career/pasang-lowongan" className="flex h-12 items-center rounded-xl bg-brand-500 px-6 font-semibold text-white hover:bg-brand-600">＋ Pasang Lowongan</Link>
                <Link href="/career/lowongan-saya" className="flex h-12 items-center rounded-xl border border-line bg-surface px-6 font-semibold text-ink hover:border-brand-500">📋 Lowongan Saya</Link>
              </>
            ) : (
              <>
                <Link href="/register" className="flex h-12 items-center rounded-xl bg-brand-500 px-6 font-semibold text-white hover:bg-brand-600">Daftar & Pasang Lowongan</Link>
                <Link href="/login?next=/career/perusahaan" className="flex h-12 items-center rounded-xl border border-line bg-surface px-6 font-semibold text-ink hover:border-brand-500">Masuk</Link>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="container py-6 sm:py-10">
        {/* Ringkasan akun (jika sudah login) */}
        {user && (
          <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
            {company === undefined ? (
              <div className="h-16 animate-pulse rounded-xl bg-surface-muted" />
            ) : company ? (
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 text-lg font-extrabold text-ink">
                    {company.name}
                    {company.is_verified ? (
                      <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">✓ Terverifikasi</span>
                    ) : (
                      <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">Belum terverifikasi</span>
                    )}
                  </p>
                  {company.city && <p className="text-sm text-ink-muted">📍 {company.city}</p>}
                </div>
                {counts && (
                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      { v: counts.published, l: "Tayang", c: "text-emerald-600 dark:text-emerald-400" },
                      { v: counts.pending, l: "Menunggu", c: "text-amber-600 dark:text-amber-400" },
                      { v: counts.closed, l: "Ditutup", c: "text-ink-muted" },
                    ].map((s) => (
                      <div key={s.l} className="min-w-[64px] rounded-xl bg-surface-muted px-3 py-2">
                        <p className={`text-xl font-extrabold tabular-nums ${s.c}`}>{s.v}</p>
                        <p className="text-[11px] text-ink-muted">{s.l}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-ink-muted">Anda belum punya profil perusahaan. Klik <b className="text-ink">Pasang Lowongan</b> untuk membuatnya.</p>
            )}
          </section>
        )}

        <h2 className="mt-8 text-xl font-extrabold text-ink">Cara memasang lowongan</h2>
        <ol className="mt-3 grid gap-3 sm:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="rounded-2xl border border-line bg-surface p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-sm font-black text-white">{s.n}</span>
              <p className="mt-3 font-bold text-ink">{s.title}</p>
              <p className="mt-1 text-sm text-ink-muted">{s.desc}</p>
            </li>
          ))}
        </ol>

        <section className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
            <h2 className="text-lg font-bold text-ink">🛡️ Aturan lowongan</h2>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>✓ Dilarang meminta biaya apa pun dari pelamar.</li>
              <li>✓ Cara melamar hanya lewat <b className="text-ink">email</b> atau <b className="text-ink">link situs lowongan resmi</b>.</li>
              <li>✓ Lowongan palsu, judi, dan konten tidak pantas dihapus otomatis.</li>
              <li>✓ Maksimal 3 lowongan baru per 24 jam.</li>
              <li>✓ Lowongan berlaku 14–90 hari dan bisa diperpanjang lewat Edit.</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
            <h2 className="text-lg font-bold text-ink">🔗 Situs lamaran yang diizinkan</h2>
            <p className="mt-1 text-xs text-ink-muted">Link lamaran hanya boleh dari situs berikut:</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {list.map((d) => (
                <span key={d.domain} className="inline-flex h-7 items-center rounded-full border border-line bg-surface-muted px-3 text-xs font-semibold text-ink">{d.name}</span>
              ))}
              {list.length === 0 && <span className="text-xs text-ink-muted">Memuat…</span>}
            </div>
            <p className="mt-3 text-xs text-ink-muted">Situs Anda belum ada? Gunakan email, atau kirim permintaan lewat Saran & Laporan Bug.</p>
          </div>
        </section>
      </div>
    </main>
  );
}
