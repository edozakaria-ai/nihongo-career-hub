"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ProGate } from "@/components/pro/ProGate";
import { useUser } from "@/components/auth/useUser";
import { ProgressOverview } from "@/components/home/ProgressOverview";
import { DailyWord } from "@/components/home/DailyWord";
import { DEMO_PROGRESS, VOCABULARY } from "@/data";
import { pickDaily } from "@/lib/utils";
import { loadSrs } from "@/lib/srs";

type Stats = { streak: number; reviewed: number; newSeen: number; newPerDay: number; learned: number; due: number };

/** Ringkasan flashcard — data nyata dari perangkat ini */
function FlashcardCard() {
  const [s, setS] = useState<Stats | null>(null);

  useEffect(() => {
    const d = loadSrs();
    const now = Date.now();
    const cards = Object.values(d.cards);
    setS({
      streak: d.streak.count,
      reviewed: d.daily.reviewed,
      newSeen: d.daily.newSeen,
      newPerDay: d.settings.newPerDay,
      learned: cards.length,
      due: cards.filter((c) => c.due <= now).length,
    });
  }, []);

  const items = s
    ? [
        { icon: "🔥", v: s.streak, l: "Hari beruntun" },
        { icon: "✅", v: s.reviewed, l: "Diulang hari ini" },
        { icon: "🆕", v: `${s.newSeen}/${s.newPerDay}`, l: "Kartu baru" },
        { icon: "📚", v: s.learned, l: "Sudah dipelajari" },
      ]
    : [];

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
          <span lang="ja" className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 font-jp text-base text-white">復</span>
          Flashcard hari ini
        </h2>
        <Link href="/flashcard" className="shrink-0 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">Buka →</Link>
      </div>

      {!s ? (
        <div className="mt-3 h-24 animate-pulse rounded-xl bg-surface-muted" />
      ) : (
        <>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {items.map((i) => (
              <div key={i.l} className="rounded-xl bg-surface-muted p-3 text-center">
                <p className="text-xl">{i.icon}</p>
                <p className="text-xl font-extrabold tabular-nums text-ink">{i.v}</p>
                <p className="text-[11px] text-ink-muted">{i.l}</p>
              </div>
            ))}
          </div>
          <Link
            href="/flashcard"
            className="mt-3 flex h-11 items-center justify-center rounded-xl bg-brand-500 text-sm font-semibold text-white transition-colors hover:bg-brand-600"
          >
            {s.due > 0 ? `Ulangi ${s.due} kartu` : "Lanjut flashcard"}
          </Link>
        </>
      )}
      <p className="mt-2 text-xs text-ink-muted">Data flashcard tersimpan di perangkat ini.</p>
    </section>
  );
}

function Content() {
  const { user } = useUser();
  const name = (user?.user_metadata?.display_name as string | undefined) || user?.email?.split("@")[0] || "";
  const dailyWord = useMemo(() => pickDaily(VOCABULARY), []);

  return (
    <>
      <section className="container pt-8 sm:pt-10">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink-muted">
          <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-black">★ PRO</span>
          Dashboard
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">
          {name ? `Halo, ${name}` : "Halo"} <span lang="ja" className="font-jp text-base font-medium text-brand-600 dark:text-brand-300">こんにちは</span>
        </h1>
        <p className="mt-1 text-ink-muted">Pantau progres belajar, kosakata harian, dan flashcard Anda di sini.</p>
      </section>

      <ProgressOverview progress={DEMO_PROGRESS} />

      <div className="container grid gap-6 py-8 sm:py-10 lg:grid-cols-2 [&>*]:min-w-0">
        <DailyWord word={dailyWord} />
        <FlashcardCard />
      </div>
    </>
  );
}

export default function DashboardView() {
  return (
    <ProGate feature="Dashboard" description="Pantau progres belajar, kosakata harian, dan ringkasan flashcard Anda dalam satu halaman.">
      <Content />
    </ProGate>
  );
}
