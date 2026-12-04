"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";
import { usePro, setProPreview } from "@/components/pro/usePro";
import { RedeemCode } from "@/components/pro/RedeemCode";
import { daysLeft, fmtDate } from "@/lib/pro";

const FREE = [
  "Kanji, Kotoba, Bunpou, Dokkai N5–N2",
  "Kamus & Terjemah (furigana + suara)",
  "Latihan JLPT dasar",
  "Flashcard dasar (tersimpan di perangkat)",
  "Kosakata Industri, K3, dan Keigo",
  "Komunitas dan lowongan kerja",
];

const PRO = [
  { t: "JLPT Real Test", d: "Simulasi dengan timer, skor per bagian, dan analisis kelemahan" },
  { t: "Flashcard sinkron", d: "Progres tersimpan di akun, dek buatan sendiri" },
  { t: "Akses awal lowongan", d: "Lowongan baru tampil lebih dulu untuk Pro" },
  { t: "Profil Siap Kerja", d: "Badge kemampuan terverifikasi yang bisa dilihat perusahaan" },
  { t: "Pembuat CV Jepang", d: "Rirekisho & shokumu keirekisho dalam PDF" },
];

type ServerStatus = { active: boolean; staff: boolean; until: string | null };

export default function ProPage() {
  const { user, info, loading, refresh } = usePro();
  const [server, setServer] = useState<ServerStatus | null>(null);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb || !user) {
      setServer(null);
      return;
    }
    sb.rpc("my_pro_status").then(({ data }) => setServer((data as ServerStatus) ?? null));
  }, [user, info?.realActive]);

  const left = daysLeft(info?.until);

  return (
    <main className="container max-w-4xl py-6 sm:py-10">
      {/* Hero */}
      <section className="rounded-3xl border border-amber-500/40 bg-gradient-to-br from-amber-400/20 via-brand-500/10 to-transparent p-5 sm:p-8">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink-muted">
          <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-black">★ PRO</span>
          <span className="rounded bg-surface px-1.5 py-0.5 text-[10px] text-ink">BETA</span>
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-ink sm:text-4xl">
          Nihongo Career Hub <span className="text-amber-500">Pro</span>
        </h1>
        <p className="mt-2 max-w-2xl text-ink-muted">
          Belajar lebih terarah dan buktikan kemampuan bahasa Jepang Anda kepada perusahaan.
        </p>
      </section>

      {/* Status */}
      <section className="mt-5 rounded-2xl border border-line bg-surface p-4 sm:p-5">
        {loading ? (
          <div className="h-16 animate-pulse rounded-xl bg-surface-muted" />
        ) : !user ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-ink">Masuk untuk melihat status akun dan memakai kode Pro.</p>
            <div className="flex gap-2">
              <Link href="/login?next=/pro" className="flex h-11 items-center rounded-xl border border-line px-5 font-semibold text-ink hover:border-brand-500">Masuk</Link>
              <Link href="/register" className="flex h-11 items-center rounded-xl bg-brand-500 px-5 font-semibold text-white hover:bg-brand-600">Daftar</Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-ink-muted">Status akun Anda</p>
              {info?.realActive ? (
                <p className="text-xl font-extrabold text-ink">
                  <span className="text-amber-500">★ Pro aktif</span>
                  {info.staff ? <span className="ml-2 text-sm font-semibold text-ink-muted">(akses admin)</span> : null}
                </p>
              ) : (
                <p className="text-xl font-extrabold text-ink">Akun Gratis</p>
              )}
              {info?.realActive && !info.staff && (
                <p className="text-sm text-ink-muted">
                  {info.until ? `Berlaku sampai ${fmtDate(info.until)} (${left} hari lagi)` : "Tanpa batas waktu"}
                </p>
              )}
            </div>
            {server && (
              <p className="rounded-lg bg-surface-muted px-3 py-2 text-xs text-ink-muted">
                Terverifikasi server: <b className={server.active ? "text-emerald-600 dark:text-emerald-400" : "text-ink"}>{server.active ? "Pro aktif ✓" : "Gratis"}</b>
              </p>
            )}
          </div>
        )}
      </section>

      {/* Perbandingan */}
      <section className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <h2 className="text-lg font-extrabold text-ink">Gratis</h2>
          <p className="text-xs text-ink-muted">Selalu gratis</p>
          <ul className="mt-3 space-y-2">
            {FREE.map((f) => (
              <li key={f} className="flex gap-2 text-sm text-ink">
                <span className="text-emerald-500">✓</span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border-2 border-amber-400/60 bg-surface p-4 sm:p-5">
          <h2 className="text-lg font-extrabold text-ink">Pro</h2>
          <p className="text-xs text-ink-muted">Harga diumumkan menjelang peluncuran</p>
          <ul className="mt-3 space-y-3">
            {PRO.map((f) => (
              <li key={f.t} className="flex gap-2 text-sm">
                <span className="text-amber-500">★</span>
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                    {f.t}
                    <span className="rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-bold text-ink-muted">Segera hadir</span>
                  </span>
                  <span className="block text-ink-muted">{f.d}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Kode */}
      {user && (
        <section className="mt-6">
          <RedeemCode onSuccess={refresh} />
        </section>
      )}

      {/* Mode uji admin */}
      {info?.staff && (
        <section className="mt-6 rounded-2xl border border-indigo-500/40 bg-indigo-500/5 p-4 sm:p-5">
          <h2 className="text-base font-bold text-ink">🧪 Alat admin</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Akun admin selalu punya akses Pro. Nyalakan mode uji untuk melihat web seperti akun Gratis (hanya tampilan — penguncian di server tetap mengikuti peran admin Anda).
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setProPreview(!info.preview)}
              className={`h-11 rounded-xl px-5 text-sm font-semibold transition-colors ${info.preview ? "bg-indigo-500 text-white" : "border border-line text-ink hover:border-indigo-500"}`}
            >
              {info.preview ? "✓ Mode uji aktif — klik untuk mematikan" : "Nyalakan mode uji (tampil sebagai Gratis)"}
            </button>
            <Link href="/admin/pro" className="flex h-11 items-center rounded-xl border border-line px-5 text-sm font-semibold text-ink hover:border-brand-500">
              Kelola Pro & kode →
            </Link>
          </div>
        </section>
      )}

      <p className="mt-6 text-xs text-ink-muted">
        Pro masih tahap uji coba (beta). Belum ada pembayaran; akses diberikan admin lewat kode. Jadwal dan fitur dapat berubah.
      </p>
    </main>
  );
}
