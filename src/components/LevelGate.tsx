"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";

/**
 * LevelGate — tampilan awal pemilihan level (N5–N2) untuk tab Kanji, Kotoba, Bunpou.
 * Isi tab (children) baru ditampilkan setelah level dipilih.
 * Level tersimpan di URL (?level=N3).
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

interface Props {
  module: "kanji" | "kotoba" | "bunpou";
  title: string;
  jp?: string;
  counts?: Partial<Record<JlptLevel, number>>;
  children: ReactNode;
}

export default function LevelGate({ module, title, jp, counts, children }: Props) {
  const [level, setLevel] = useState<JlptLevel | "all" | null>(null);
  const router = useRouter();
  const pathname = usePathname();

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

  // Tampilan awal: kartu level berwarna
  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">
        {title} {jp && <span className="text-lg text-orange-500">{jp}</span>}
      </h1>
      <p className="mt-1 text-gray-400">Pilih level untuk mulai belajar.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
        className="mt-6 text-sm text-gray-400 underline hover:text-white"
      >
        Lihat semua level sekaligus
      </button>
    </main>
  );
}
