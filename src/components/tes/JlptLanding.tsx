"use client";

import Link from "next/link";
import { usePro } from "@/components/pro/usePro";
import { LockIcon } from "@/components/pro/LockIcon";
import { MINI_TEST_HREF, MINI_TEST_REQUIRES_LOGIN, REAL_TEST_HREF } from "@/lib/akses";

const REAL_LOCKED_HREF = `/pro/akses?fitur=real-test&dari=${encodeURIComponent(REAL_TEST_HREF)}`;

const ROWS: { label: string; mini: string; real: string }[] = [
  { label: "Jumlah soal", mini: "Maks. 5 per sesi", real: "Hingga 30 per sesi" },
  { label: "Waktu", mini: "Tanpa batas", real: "Timer ketat" },
  { label: "Pembahasan", mini: "Langsung setelah menjawab", real: "Setelah tes selesai" },
  { label: "Skor per bagian", mini: "—", real: "✓ Kanji, kosakata, tata bahasa, membaca" },
  { label: "Riwayat hasil", mini: "—", real: "✓ Tersimpan" },
  { label: "Akses", mini: "Gratis (akun gratis)", real: "★ Pro" },
];

export default function JlptLanding() {
  const { user, loading, isPro } = usePro();
  const noPro = !loading && !isPro;
  const miniNeedsLogin = MINI_TEST_REQUIRES_LOGIN && !loading && !user;

  return (
    <main className="container max-w-4xl py-6 sm:py-10">
      <header>
        <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">Simulasi Test</p>
        <h1 className="mt-1 flex flex-wrap items-baseline gap-2 text-2xl font-extrabold text-ink sm:text-3xl">
          JLPT Test <span lang="ja" className="font-jp text-base font-medium text-brand-600 dark:text-brand-300">日本語能力試験</span>
        </h1>
        <p className="mt-1 text-ink-muted">Pilih bentuk latihan: singkat dan santai, atau simulasi ujian yang sesungguhnya.</p>
      </header>

      <section className="mt-6 grid gap-4 md:grid-cols-2">
        {/* Mini Test */}
        <div className="flex flex-col rounded-3xl border-2 border-emerald-500/40 bg-emerald-500/5 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span lang="ja" className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500 font-jp text-2xl font-bold text-white">小</span>
            <div>
              <h2 className="text-xl font-extrabold text-ink">Mini Test</h2>
              <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] font-black text-white">GRATIS</span>
            </div>
          </div>
          <p className="mt-3 text-sm text-ink-muted">Latihan singkat tanpa tekanan. Jawaban langsung diperiksa beserta pembahasannya.</p>
          <ul className="mt-3 space-y-1.5 text-sm text-ink">
            <li>✓ Level N5 – N2 atau campuran</li>
            <li>✓ Tanpa batas waktu</li>
            <li>✓ Pembahasan langsung setiap soal</li>
          </ul>
          <div className="mt-auto pt-5">
            {miniNeedsLogin ? (
              <>
                <Link href={`/login?next=${encodeURIComponent(MINI_TEST_HREF)}`} className="flex h-12 items-center justify-center rounded-xl bg-emerald-500 font-semibold text-white transition-colors hover:bg-emerald-600">
                  Masuk untuk mencoba
                </Link>
                <p className="mt-2 text-center text-xs text-ink-muted">Cukup akun gratis. <Link href="/register" className="font-semibold underline">Daftar</Link></p>
              </>
            ) : (
              <Link href={MINI_TEST_HREF} className="flex h-12 items-center justify-center rounded-xl bg-emerald-500 font-semibold text-white transition-colors hover:bg-emerald-600">
                Mulai Mini Test
              </Link>
            )}
          </div>
        </div>

        {/* Real Test */}
        <div className="flex flex-col rounded-3xl border-2 border-amber-400/60 bg-amber-400/5 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span lang="ja" className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400 font-jp text-2xl font-bold text-black">本</span>
            <div>
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-ink">
                Real Test {noPro && <LockIcon className="h-5 w-5" />}
              </h2>
              <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-black">★ PRO</span>
            </div>
          </div>
          <p className="mt-3 text-sm text-ink-muted">Simulasi ujian yang menyerupai kondisi sebenarnya — untuk mengukur kesiapan Anda.</p>
          <ul className="mt-3 space-y-1.5 text-sm text-ink">
            <li>★ Timer ketat, selesai otomatis saat waktu habis</li>
            <li>★ Tanpa pembahasan sampai tes selesai</li>
            <li>★ Skor per bagian dan pembahasan lengkap</li>
            <li>★ Riwayat hasil</li>
          </ul>
          <div className="mt-auto pt-5">
            {noPro ? (
              <>
                <Link href={REAL_LOCKED_HREF} className="flex h-12 items-center justify-center gap-2 rounded-xl bg-amber-400 font-extrabold text-black transition-colors hover:bg-amber-300">
                  <LockIcon className="h-4 w-4 text-black" /> Lihat benefit Pro
                </Link>
                <p className="mt-2 text-center text-xs text-ink-muted">Punya kode Pro? Masukkan di halaman berikutnya.</p>
              </>
            ) : (
              <Link href={REAL_TEST_HREF} className="flex h-12 items-center justify-center rounded-xl bg-amber-400 font-extrabold text-black transition-colors hover:bg-amber-300">
                Mulai Real Test
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Perbandingan */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-surface-muted text-xs text-ink-muted">
              <th className="p-3 font-semibold"> </th>
              <th className="p-3 font-bold text-emerald-600 dark:text-emerald-400">Mini Test</th>
              <th className="p-3 font-bold text-amber-600 dark:text-amber-400">Real Test</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.label} className="border-t border-line">
                <th scope="row" className="p-3 font-semibold text-ink">{r.label}</th>
                <td className="p-3 text-ink-muted">{r.mini}</td>
                <td className="p-3 text-ink-muted">{r.real}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <p className="mt-4 text-xs text-ink-muted">Soal buatan platform, bukan soal resmi JLPT. Bagian listening (choukai) belum tersedia.</p>
    </main>
  );
}
