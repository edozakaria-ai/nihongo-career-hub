"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";
import { AUTHOR_COLS, type Category, type Thread, timeAgo } from "@/lib/forum";
const LIMIT = 5;

export function CommunityHighlights() {
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [mode, setMode] = useState<"populer" | "terbaru">("populer");
  const [cats, setCats] = useState<Record<string, Category>>({});
  useEffect(() => {
    const sb = getSupabase();
    if (!sb) { setThreads([]); return; }
    let alive = true;
    (async () => {
      const since = new Date(Date.now() - 30 * 86400000).toISOString();
      const [{ data: popular }, { data: categories }] = await Promise.all([
        sb.from("forum_threads").select(`*, ${AUTHOR_COLS}`).eq("status", "published")
          .gte("created_at", since).or("like_count.gt.0,reply_count.gt.0")
          .order("like_count", { ascending: false }).order("reply_count", { ascending: false }).limit(LIMIT),
        sb.from("forum_categories").select("*"),
      ]);
      if (!alive) return;
      setCats(Object.fromEntries(((categories as Category[]) ?? []).map(c => [c.slug, c])));
      if (popular?.length) { setMode("populer"); setThreads(popular as Thread[]); return; }
      const { data: latest } = await sb.from("forum_threads").select(`*, ${AUTHOR_COLS}`)
        .eq("status", "published").order("created_at", { ascending: false }).limit(LIMIT);
      if (alive) { setMode("terbaru"); setThreads((latest as Thread[]) ?? []); }
    })();
    return () => { alive = false; };
  }, []);

  return (
    <section className="border-b border-line pb-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 text-xl font-semibold text-ink sm:text-2xl">
          <span lang="ja" className="font-jp text-5xl font-normal leading-none text-[#D8D3CB]" aria-hidden="true">仲</span>
          {mode === "populer" ? "Topik Populer" : "Topik Terbaru"}
        </h2>
        <Link href="/komunitas" className="shrink-0 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">Lihat semua →</Link>
      </div>
      <p className="mt-2 text-xs text-ink-muted">{mode === "populer" ? "Paling banyak disukai & dibalas dalam 30 hari" : "Obrolan terbaru dari Komunitas"}</p>
      {threads === null && <div className="mt-5 grid gap-2">{[0,1,2].map(i => <div key={i} className="h-14 animate-pulse rounded-lg bg-surface-muted" />)}</div>}
      {threads && threads.length === 0 && (
        <div className="mt-5 border-t border-line py-8 text-center">
          <p lang="ja" className="font-jp text-4xl text-[#D8D3CB]">始</p>
          <p className="mt-2 text-sm font-semibold text-ink">Belum ada topik di Komunitas</p>
          <p className="mt-1 text-xs text-ink-muted">Mulai percakapan pertama Anda.</p>
          <Link href="/komunitas/baru" className="mt-4 inline-flex h-10 items-center border-b border-brand-500 px-2 text-sm font-semibold text-brand-600 dark:text-brand-300">Mulai topik →</Link>
        </div>
      )}
      {threads && threads.length > 0 && (
        <ol className="mt-4 divide-y divide-line border-t border-line">
          {threads.map((t, i) => {
            const c = cats[t.category];
            const name = t.author?.display_name || t.author?.username || "Anggota";
            return <li key={t.id}>
              <Link href={`/komunitas/t/${t.id}`} className="flex items-start gap-3 py-3 transition-colors hover:bg-white/[0.03]">
                <span className="w-7 shrink-0 font-mono text-lg text-[#D8D3CB]">{String(i + 1).padStart(2,"0")}</span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm font-semibold text-ink">{t.title}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
                    {c && <span>{c.name}</span>}{t.video_url && <span>Video</span>}
                    <span>{name}</span><span>· {timeAgo(t.created_at)}</span>
                  </span>
                </span>
                <span className="shrink-0 text-xs text-ink-muted">♥ {t.like_count} · {t.reply_count} balasan</span>
              </Link>
            </li>;
          })}
        </ol>
      )}
    </section>
  );
}
