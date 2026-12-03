"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";
import { useUser } from "@/components/auth/useUser";
import { AuthorLine } from "./ForumBits";
import { AUTHOR_COLS, type Category, type Thread, forumError } from "@/lib/forum";

const PAGE = 20;
type Sort = "aktif" | "baru" | "populer";

export default function ForumHome() {
  const { user } = useUser();
  const [cats, setCats] = useState<Category[]>([]);
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState<Sort>("aktif");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [threads, setThreads] = useState<Thread[]>([]);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    getSupabase()
      ?.from("forum_categories")
      .select("*")
      .order("sort")
      .then(({ data }) => setCats((data as Category[]) ?? []));
  }, []);

  const load = useCallback(
    async (offset: number) => {
      const sb = getSupabase();
      if (!sb) {
        setLoading(false);
        setErr("Koneksi ke database belum siap.");
        return;
      }
      setLoading(true);
      let req = sb.from("forum_threads").select(`*, ${AUTHOR_COLS}`).eq("status", "published");
      if (cat !== "all") req = req.eq("category", cat);
      if (query) req = req.or(`title.ilike.%${query.replace(/[%,()]/g, " ")}%,body.ilike.%${query.replace(/[%,()]/g, " ")}%`);
      req = req.order("is_pinned", { ascending: false });
      if (sort === "baru") req = req.order("created_at", { ascending: false });
      else if (sort === "populer") req = req.order("like_count", { ascending: false }).order("reply_count", { ascending: false });
      else req = req.order("last_activity_at", { ascending: false });
      const { data, error } = await req.range(offset, offset + PAGE - 1);
      setLoading(false);
      if (error) return setErr(forumError(error.message));
      setErr("");
      const rows = (data as Thread[]) ?? [];
      setThreads((prev) => (offset === 0 ? rows : [...prev, ...rows]));
      setMore(rows.length === PAGE);
    },
    [cat, sort, query],
  );

  useEffect(() => {
    load(0);
  }, [load]);

  const catOf = (slug: string) => cats.find((c) => c.slug === slug);

  return (
    <main className="container py-6 sm:py-10">
      {/* Judul */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex flex-wrap items-baseline gap-2 text-2xl font-extrabold text-ink sm:text-3xl">
            Komunitas <span lang="ja" className="font-jp text-base font-medium text-brand-600 dark:text-brand-300">コミュニティ</span>
          </h1>
          <p className="mt-1 text-ink-muted">Berbagi pelajaran, bertanya, dan cari teman kaiwa.</p>
        </div>
        <Link
          href={user ? "/komunitas/baru" : "/login?next=/komunitas/baru"}
          className="flex h-11 items-center justify-center gap-1 rounded-xl bg-brand-500 px-5 font-semibold text-white transition-colors hover:bg-brand-600"
        >
          ＋ Buat Thread
        </Link>
      </div>

      {/* Kategori (geser di HP) */}
      <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {[{ slug: "all", name: "Semua", jp: "全", color: "bg-brand-500" } as Category, ...cats].map((c) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => setCat(c.slug)}
            className={`flex h-10 shrink-0 items-center gap-2 rounded-full border px-3 text-sm font-semibold transition-colors ${
              cat === c.slug ? "border-brand-500 bg-brand-500/10 text-ink" : "border-line text-ink-muted hover:border-brand-500/50"
            }`}
          >
            <span lang="ja" className={`flex h-6 w-6 items-center justify-center rounded-full font-jp text-xs text-white ${c.color}`}>{c.jp}</span>
            {c.name}
          </button>
        ))}
      </div>

      {/* Cari + urutan */}
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <form
          className="relative flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(q.trim());
          }}
        >
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted">🔎</span>
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              if (!e.target.value) setQuery("");
            }}
            placeholder="Cari thread… lalu tekan Enter"
            className="h-11 w-full rounded-xl border border-line bg-surface-muted pl-10 pr-3 text-base text-ink outline-none focus:border-brand-500"
          />
        </form>
        <div className="grid grid-cols-3 gap-1 rounded-xl border border-line p-1">
          {(["aktif", "baru", "populer"] as Sort[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSort(s)}
              className={`h-9 rounded-lg px-3 text-sm font-semibold capitalize transition-colors ${sort === s ? "bg-brand-500 text-white" : "text-ink-muted hover:text-ink"}`}
            >
              {s === "aktif" ? "Terbaru aktif" : s === "baru" ? "Terbaru" : "Populer"}
            </button>
          ))}
        </div>
      </div>

      {err && <p className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">{err}</p>}

      {/* Daftar thread */}
      <ul className="mt-4 grid gap-3">
        {threads.map((t) => {
          const c = catOf(t.category);
          return (
            <li key={t.id}>
              <Link href={`/komunitas/t/${t.id}`} className="block rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-brand-500/60">
                <div className="flex flex-wrap items-center gap-1.5">
                  {t.is_pinned && <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-black">📌 Disematkan</span>}
                  {c && <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold text-white ${c.color}`}>{c.name}</span>}
                  {t.video_url && <span className="rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-bold text-ink">▶ Video</span>}
                </div>
                <h2 className="mt-2 line-clamp-2 text-base font-bold text-ink sm:text-lg">{t.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{t.body}</p>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <AuthorLine author={t.author} at={t.created_at} />
                  <span className="flex shrink-0 gap-3 text-xs tabular-nums text-ink-muted">
                    <span>♥ {t.like_count}</span>
                    <span>💬 {t.reply_count}</span>
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      {loading && <div className="mt-3 h-24 animate-pulse rounded-2xl border border-line bg-surface-muted" />}

      {!loading && threads.length === 0 && !err && (
        <div className="mt-6 rounded-2xl border border-dashed border-line p-10 text-center">
          <div className="text-4xl">🌱</div>
          <p className="mt-2 font-semibold text-ink">{query ? "Tidak ada thread yang cocok." : "Belum ada thread di sini."}</p>
          <p className="text-sm text-ink-muted">Jadilah yang pertama memulai obrolan!</p>
        </div>
      )}

      {more && !loading && (
        <button type="button" onClick={() => load(threads.length)} className="mx-auto mt-4 flex h-11 items-center rounded-xl border border-line px-6 text-sm font-semibold text-ink hover:border-brand-500">
          Muat lebih banyak
        </button>
      )}

      <p className="mt-8 text-center text-xs text-ink-muted">
        Dilarang: judi, pornografi, SARA, kekerasan, penipuan. Postingan yang melanggar dihapus otomatis.{" "}
        <Link href="/ketentuan" className="underline">Ketentuan</Link>
      </p>
    </main>
  );
}
