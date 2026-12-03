"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";
import { AUTHOR_COLS, type Category, type Thread, timeAgo } from "@/lib/forum";

const LIMIT = 5;

/**
 * Sorotan Komunitas untuk Beranda.
 * - Utama: thread terpopuler 30 hari terakhir (like + balasan terbanyak)
 * - Jika belum ada yang populer: thread terbaru
 */
export function CommunityHighlights() {
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [mode, setMode] = useState<"populer" | "terbaru">("populer");
  const [cats, setCats] = useState<Record<string, Category>>({});

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setThreads([]);
      return;
    }
    (async () => {
      const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const [{ data: popular }, { data: c }] = await Promise.all([
        sb
          .from("forum_threads")
          .select(`*, ${AUTHOR_COLS}`)
          .eq("status", "published")
          .gte("created_at", since)
          .or("like_count.gt.0,reply_count.gt.0")
          .order("like_count", { ascending: false })
          .order("reply_count", { ascending: false })
          .limit(LIMIT),
        sb.from("forum_categories").select("*"),
      ]);
      setCats(Object.fromEntries(((c as Category[]) ?? []).map((x) => [x.slug, x])));

      if (popular && popular.length) {
        setMode("populer");
        setThreads(popular as Thread[]);
        return;
      }
      const { data: latest } = await sb
        .from("forum_threads")
        .select(`*, ${AUTHOR_COLS}`)
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(LIMIT);
      setMode("terbaru");
      setThreads((latest as Thread[]) ?? []);
    })();
  }, []);

  return (
    <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
          <span lang="ja" className="flex h-8 w-8 items-center justify-center rounded-lg bg-pink-500 font-jp text-base text-white">
            仲
          </span>
          {mode === "populer" ? "Topik Populer" : "Topik Terbaru"}
        </h2>
        <Link href="/komunitas" className="shrink-0 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">
          Lihat semua →
        </Link>
      </div>
      <p className="mt-1 text-xs text-ink-muted">
        {mode === "populer" ? "Paling banyak disukai & dibalas di Komunitas (30 hari terakhir)" : "Obrolan terbaru dari Komunitas"}
      </p>

      {/* Memuat */}
      {threads === null && (
        <div className="mt-3 grid gap-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-surface-muted" />
          ))}
        </div>
      )}

      {/* Kosong */}
      {threads && threads.length === 0 && (
        <div className="mt-3 rounded-xl border border-dashed border-line p-6 text-center">
          <div className="text-3xl">🌱</div>
          <p className="mt-1 text-sm font-semibold text-ink">Belum ada topik di Komunitas</p>
          <Link href="/komunitas/baru" className="mx-auto mt-3 flex h-10 w-fit items-center rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-600">
            ＋ Mulai topik pertama
          </Link>
        </div>
      )}

      {/* Daftar */}
      {threads && threads.length > 0 && (
        <ol className="mt-3 grid gap-2">
          {threads.map((t, i) => {
            const c = cats[t.category];
            const name = t.author?.display_name || t.author?.username || "Anggota";
            return (
              <li key={t.id}>
                <Link
                  href={`/komunitas/t/${t.id}`}
                  className="flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-surface-muted"
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-black tabular-nums ${
                      mode === "populer" && i < 3 ? "bg-brand-500 text-white" : "bg-surface-muted text-ink-muted"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-sm font-semibold text-ink">{t.title}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
                      {c && <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold text-white ${c.color}`}>{c.name}</span>}
                      {t.video_url && <span className="text-[10px] font-bold">▶ Video</span>}
                      <span className="truncate">{name}</span>
                      <span>· {timeAgo(t.created_at)}</span>
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-0.5 text-xs tabular-nums text-ink-muted">
                    <span>♥ {t.like_count}</span>
                    <span>💬 {t.reply_count}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
