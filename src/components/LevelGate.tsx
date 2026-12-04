"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { proAreaFor } from "@/lib/akses";
import { usePro } from "@/components/pro/usePro";
import { LockIcon } from "@/components/pro/LockIcon";

/**
 * LevelGate — halaman awal tab Kanji / Kotoba / Bunpou.
 * Bagian 1: pilih level JLPT (N5–N2, warna berbeda).
 * Bagian 2: materi khusus (mis. Kosakata Industri), terpisah dari level.
 *           Materi yang termasuk area Pro (lihat src/lib/akses.ts) diberi gambar kunci kecil.
 * Isi tab (children) baru tampil setelah level dipilih (?level=N3).
 */

export type JlptLevel = "N5" | "N4" | "N3" | "N2";
const LEVELS: JlptLevel[] = ["N5", "N4", "N3", "N2"];

/** Opsional: membaca level dari URL di komponen client lain. */
export function getLevelFromUrl<T extends string>(fallback: T): JlptLevel | T {
  if (typeof window === "undefined") return fallback;
  const v = new URLSearchParams(window.location.search).get("level")?.toUpperCase();
  return v && (LEVELS as string[]).includes(v) ? (v as JlptLevel) : fallback;
}

const STYLE: Record<JlptLevel, { card: string; badge: string; label: string; desc: string }> = {
  N5: {
    card: "border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 hover:border-emerald-400",
    badge: "bg-emerald-500",
    label: "Pemula",
    desc: "Dasar: huruf, kata & pola paling umum sehari-hari.",
  },
  N4: {
    card: "border-sky-500/40 bg-sky-500/10 hover:bg-sky-500/20 hover:border-sky-400",
    badge: "bg-sky-500",
    label: "Dasar Lanjut",
    desc: "Percakapan sederhana dan kalimat sehari-hari.",
  },
  N3: {
    card: "border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 hover:border-amber-400",
    badge: "bg-amber-500",
    label: "Menengah",
    desc: "Jembatan ke bahasa kerja & bacaan umum.",
  },
  N2: {
    card: "border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 hover:border-rose-400",
    badge: "bg-rose-500",
    label: "Menengah Atas",
    desc: "Bahasa bisnis, berita, dan dokumen kerja.",
  },
};

const UNIT: Record<string, string> = { kanji: "kanji", kotoba: "kata", bunpou: "pola" };

export interface SpecialItem {
  href: string; // mis. "/kotoba/kerja"
  icon?: string; // mis. "🏭"
  title: string; // mis. "Kosakata Industri"
  jp?: string; // mis. "工場の言葉"
  desc?: string;
  count?: number;
}

interface Props {
  module: "kanji" | "kotoba" | "bunpou";
  title: string;
  jp?: string;
  counts?: Partial<Record<JlptLevel, number>>;
  specials?: SpecialItem[]; // kartu materi khusus di halaman awal
  children: ReactNode;
}

export default function LevelGate({ module, title, jp, counts, specials, children }: Props) {
  const [level, setLevel] = useState<JlptLevel | "all" | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { isPro, loading: proLoading } = usePro();
  const noPro = !proLoading && !isPro;

  // Baca ?level= saat halaman dibuka / di-refresh
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("level")?.toUpperCase();
    if (v === "ALL") setLevel("all");
    else if (v && (LEVELS as string[]).includes(v)) setLevel(v as JlptLevel);
  }, []);

  const choose = (l: JlptLevel | "all") => {
    setLevel(l);
    router.push(`${pathname}?level=${l}`);
    window.scrollTo({ top: 0 });
  };

  const back = () => {
    setLevel(null);
    router.push(pathname);
  };

  // Sudah pilih level -> tampilkan isi tab + tombol ganti level
  if (level) {
    const s = level === "all" ? null : STYLE[level];
    return (
      <div key={level}>
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 pt-4">
          <button
            type="button"
            onClick={back}
            className="rounded-lg border border-white/15 px-3 py-1.5 text-sm hover:bg-white/10"
          >
            ← Pilih level
          </button>
          <span className={`rounded-full px-3 py-1 text-sm font-bold text-white ${s ? s.badge : "bg-gray-500"}`}>
            {level === "all" ? "Semua level" : `${level} · ${s!.label}`}
          </span>
        </div>
        {children}
      </div>
    );
  }

  // Halaman awal
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">
        {title} {jp && <span className="text-lg text-orange-500">{jp}</span>}
      </h1>

      {/* Bagian 1: Level JLPT */}
      <h2 className="mt-6 text-lg font-bold">📚 Pilih Level JLPT</h2>
      <p className="text-sm text-gray-400">Belajar bertahap sesuai level.</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {LEVELS.map((l) => {
          const s = STYLE[l];
          return (
            <button
              key={l}
              type="button"
              onClick={() => choose(l)}
              className={`group rounded-2xl border-2 p-5 text-left transition ${s.card}`}
            >
              <div className="flex items-center justify-between">
                <span className={`rounded-xl px-3 py-1 text-2xl font-black text-white ${s.badge}`}>{l}</span>
                {counts?.[l] != null && (
                  <span className="text-sm text-gray-300">
                    {counts[l]} {UNIT[module]}
                  </span>
                )}
              </div>
              <div className="mt-4 text-lg font-bold">{s.label}</div>
              <p className="mt-1 text-sm text-gray-400">{s.desc}</p>
              <div className="mt-4 text-sm font-semibold opacity-70 group-hover:opacity-100">Mulai →</div>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => choose("all")}
        className="mt-4 text-sm text-gray-400 underline hover:text-white"
      >
        Lihat semua level sekaligus
      </button>

      {/* Bagian 2: Materi khusus */}
      {specials && specials.length > 0 && (
        <section className="mt-10 border-t border-white/10 pt-8">
          <h2 className="text-lg font-bold">⭐ {title} Khusus</h2>
          <p className="text-sm text-gray-400">Materi tematik untuk dunia kerja, tidak dibagi per level.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {specials.map((sp) => {
              const locked = noPro && !!proAreaFor(sp.href);
              return (
                <Link
                  key={sp.href}
                  href={sp.href}
                  className="group flex gap-4 rounded-2xl border-2 border-violet-500/40 bg-violet-500/10 p-5 transition hover:border-violet-400 hover:bg-violet-500/20"
                >
                  {sp.icon && <span className="text-4xl">{sp.icon}</span>}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-lg font-bold">{sp.title}</span>
                      {locked && <LockIcon className="h-4 w-4" />}
                      {sp.jp && <span className="text-sm text-violet-300">{sp.jp}</span>}
                    </div>
                    {sp.desc && <p className="mt-1 text-sm text-gray-400">{sp.desc}</p>}
                    <div className="mt-3 flex items-center gap-3 text-sm">
                      {sp.count != null && (
                        <span className="rounded-full bg-violet-500 px-2 py-0.5 text-xs font-bold text-white">
                          {sp.count} {UNIT[module]}
                        </span>
                      )}
                      {locked ? (
                        <span className="flex items-center gap-1 font-semibold text-amber-400">
                          <LockIcon /> Khusus Pro
                        </span>
                      ) : (
                        <span className="font-semibold opacity-70 group-hover:opacity-100">Buka →</span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
