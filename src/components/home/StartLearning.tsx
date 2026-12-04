"use client";

import Link from "next/link";
import { JLPT_HREF } from "@/lib/akses";
import { usePro } from "@/components/pro/usePro";
import { LockIcon } from "@/components/pro/LockIcon";

const LESSONS = [
  { href: "/kanji", jp: "漢", label: "Kanji", desc: "Huruf kanji N5–N2", color: "bg-emerald-500" },
  { href: "/kotoba", jp: "言", label: "Kotoba", desc: "Kosakata & bahasa kerja", color: "bg-sky-500" },
  { href: "/bunpou", jp: "文", label: "Bunpou", desc: "Pola tata bahasa", color: "bg-amber-500" },
  { href: "/dokkai", jp: "読", label: "Dokkai", desc: "Latihan membaca", color: "bg-rose-500" },
];

const PRACTICE = [
  { href: JLPT_HREF, jp: "試", label: "JLPT Real Test", desc: "Simulasi soal JLPT N5–N2", color: "bg-brand-500", pro: true },
  { href: "/flashcard", jp: "復", label: "Flashcard", desc: "Hafalan kartu pintar harian", color: "bg-indigo-500", pro: false },
];

/** Satu bagian "Mulai belajar" — menggantikan pemilih level + kisi modul yang lama */
export function StartLearning() {
  const { isPro, loading } = usePro();
  const noPro = !loading && !isPro;

  return (
    <section id="mulai-belajar" className="container scroll-mt-24 py-10 sm:py-14">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">
            Mulai belajar <span lang="ja" className="font-jp text-base font-medium text-brand-600 dark:text-brand-300">学習</span>
          </h2>
          <p className="mt-1 text-ink-muted">Pilih materi, lalu pilih level N5–N2 di dalamnya.</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {LESSONS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="group flex flex-col rounded-2xl border border-line bg-surface p-4 transition-all hover:-translate-y-0.5 hover:border-brand-500/60 hover:shadow-md sm:p-5"
          >
            <span lang="ja" className={`flex h-12 w-12 items-center justify-center rounded-xl font-jp text-2xl font-bold text-white ${l.color}`}>
              {l.jp}
            </span>
            <span className="mt-4 text-lg font-extrabold text-ink">{l.label}</span>
            <span className="text-sm text-ink-muted">{l.desc}</span>
            <span className="mt-3 text-sm font-semibold text-brand-600 opacity-70 transition-opacity group-hover:opacity-100 dark:text-brand-300">Buka →</span>
          </Link>
        ))}
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 sm:gap-4">
        {PRACTICE.map((p) => (
          <Link
            key={p.href}
            href={p.href}
            className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 transition-all hover:border-brand-500/60 hover:shadow-md"
          >
            <span lang="ja" className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl font-jp text-2xl font-bold text-white ${p.color}`}>
              {p.jp}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-base font-extrabold text-ink">
                {p.label}
                {p.pro && noPro && <LockIcon className="h-4 w-4" />}
              </span>
              <span className="block text-sm text-ink-muted">{p.desc}</span>
            </span>
            <span className="shrink-0 text-sm font-semibold text-brand-600 opacity-70 transition-opacity group-hover:opacity-100 dark:text-brand-300">Buka →</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
