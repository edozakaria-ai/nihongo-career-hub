"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import { useUser } from "@/components/auth/useUser";
import { AuthorLine, LikeButton, PostBody, ReportButton, VideoEmbed } from "@/components/forum/ForumBits";
import { AUTHOR_COLS, type Category, type Reply, type Thread, forumError, videoEmbed } from "@/lib/forum";

export default function ThreadPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const { user } = useUser();
  const [thread, setThread] = useState<Thread | null>(null);
  const [cat, setCat] = useState<Category | null>(null);
  const [replies, setReplies] = useState<Reply[]>([]);
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [isStaff, setIsStaff] = useState(false);
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    const sb = getSupabase();
    if (!sb || !id) return;
    const { data: t } = await sb.from("forum_threads").select(`*, ${AUTHOR_COLS}`).eq("id", id).maybeSingle();
    if (!t) {
      setState("missing");
      return;
    }
    setThread(t as Thread);
    setState("ok");
    const [{ data: c }, { data: r }] = await Promise.all([
      sb.from("forum_categories").select("*").eq("slug", (t as Thread).category).maybeSingle(),
      sb.from("forum_replies").select(`*, ${AUTHOR_COLS}`).eq("thread_id", id).eq("status", "published").order("created_at").limit(500),
    ]);
    setCat((c as Category) ?? null);
    setReplies((r as Reply[]) ?? []);
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // like milik saya + status admin
  useEffect(() => {
    const sb = getSupabase();
    if (!sb || !user || !id) return;
    sb.from("forum_likes")
      .select("thread_id, reply_id")
      .eq("user_id", user.id)
      .then(({ data }) => setLiked(new Set((data ?? []).map((l) => (l.thread_id ?? l.reply_id) as string))));
    sb.from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()
      .then(({ data }) => setIsStaff(data?.role === "admin" || data?.role === "moderator"));
  }, [user, id, replies.length]);

  const sendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb || !id || !text.trim()) return;
    setSending(true);
    setErr("");
    setNotice("");
    const { data, error } = await sb
      .from("forum_replies")
      .insert({ thread_id: id, body: text.trim() })
      .select(`*, ${AUTHOR_COLS}`)
      .single();
    setSending(false);
    if (error) return setErr(forumError(error.message));
    setText("");
    if ((data as Reply).status !== "published") {
      setNotice("⛔ Balasan dihapus otomatis karena melanggar aturan komunitas.");
      return;
    }
    setReplies((r) => [...r, data as Reply]);
    setThread((t) => (t ? { ...t, reply_count: t.reply_count + 1 } : t));
  };

  const deleteThread = async () => {
    if (!thread || !confirm("Hapus thread ini? Tindakan ini tidak bisa dibatalkan.")) return;
    const { error } = await getSupabase()!.from("forum_threads").delete().eq("id", thread.id);
    if (error) return alert(forumError(error.message));
    router.replace("/komunitas");
  };

  const deleteReply = async (rid: string) => {
    if (!confirm("Hapus balasan ini?")) return;
    const { error } = await getSupabase()!.from("forum_replies").delete().eq("id", rid);
    if (error) return alert(forumError(error.message));
    setReplies((r) => r.filter((x) => x.id !== rid));
    setThread((t) => (t ? { ...t, reply_count: Math.max(0, t.reply_count - 1) } : t));
  };

  const togglePin = async () => {
    if (!thread) return;
    const { error } = await getSupabase()!.rpc("pin_thread", { p_id: thread.id, p_pinned: !thread.is_pinned });
    if (error) return alert(forumError(error.message));
    setThread({ ...thread, is_pinned: !thread.is_pinned });
  };

  if (state === "loading") {
    return (
      <main className="container max-w-3xl py-10">
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface-muted" />
      </main>
    );
  }

  if (state === "missing" || !thread) {
    return (
      <main className="container max-w-xl py-16 text-center">
        <div className="text-5xl">🫥</div>
        <h1 className="mt-3 text-xl font-extrabold text-ink">Thread tidak ditemukan</h1>
        <p className="mt-1 text-ink-muted">Thread mungkin sudah dihapus atau sedang ditinjau admin.</p>
        <Link href="/komunitas" className="mx-auto mt-5 flex h-11 w-fit items-center rounded-xl bg-brand-500 px-6 font-semibold text-white">
          Kembali ke Komunitas
        </Link>
      </main>
    );
  }

  const mine = user?.id === thread.author_id;
  const embed = thread.status === "published" || mine || isStaff ? videoEmbed(thread.video_url) : null;

  return (
    <main className="container max-w-3xl py-6 sm:py-10">
      <Link href="/komunitas" className="text-sm text-ink-muted hover:text-brand-600">← Kembali ke Komunitas</Link>

      {thread.status !== "published" && (
        <div className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300">
          {thread.status === "pending" ? "⏳ Menunggu persetujuan admin — hanya Anda dan admin yang bisa melihat thread ini." : `🔒 ${thread.status_reason ?? "Thread disembunyikan."}`}
        </div>
      )}

      {/* Thread */}
      <article className="mt-3 rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-1.5">
          {thread.is_pinned && <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-black">📌 Disematkan</span>}
          {cat && <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold text-white ${cat.color}`}>{cat.name}</span>}
        </div>
        <h1 className="mt-2 text-xl font-extrabold text-ink sm:text-2xl">{thread.title}</h1>
        <div className="mt-2">
          <AuthorLine author={thread.author} at={thread.created_at} />
        </div>
        <div className="mt-4">
          <PostBody text={thread.body} />
        </div>
        {embed && (
          <div className="mt-4">
            <VideoEmbed embed={embed} />
          </div>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <LikeButton
            target="thread"
            id={thread.id}
            count={thread.like_count}
            liked={liked.has(thread.id)}
            userId={user?.id ?? null}
            onChange={(on, count) => {
              setThread({ ...thread, like_count: count });
              setLiked((s) => {
                const n = new Set(s);
                if (on) n.add(thread.id);
                else n.delete(thread.id);
                return n;
              });
            }}
          />
          <span className="flex h-8 items-center px-1 text-sm text-ink-muted">💬 {thread.reply_count}</span>
          <div className="ml-auto flex gap-2">
            {isStaff && (
              <button type="button" onClick={togglePin} className="flex h-8 items-center rounded-lg border border-line px-2.5 text-sm text-ink hover:border-amber-500">
                📌 {thread.is_pinned ? "Lepas" : "Sematkan"}
              </button>
            )}
            {(mine || isStaff) && (
              <button type="button" onClick={deleteThread} className="flex h-8 items-center rounded-lg border border-line px-2.5 text-sm text-red-500 hover:border-red-500">
                🗑 Hapus
              </button>
            )}
            {!mine && <ReportButton target="thread" id={thread.id} userId={user?.id ?? null} />}
          </div>
        </div>
      </article>

      {/* Balasan */}
      <h2 className="mt-8 text-lg font-bold text-ink">{replies.length} Balasan</h2>
      <ul className="mt-3 grid gap-3">
        {replies.map((r) => {
          const own = user?.id === r.author_id;
          return (
            <li key={r.id} className="rounded-2xl border border-line bg-surface p-4">
              <AuthorLine author={r.author} at={r.created_at} />
              <div className="mt-3 text-sm sm:text-base">
                <PostBody text={r.body} />
              </div>
              <div className="mt-3 flex items-center gap-2">
                <LikeButton
                  target="reply"
                  id={r.id}
                  count={r.like_count}
                  liked={liked.has(r.id)}
                  userId={user?.id ?? null}
                  onChange={(on, count) => {
                    setReplies((all) => all.map((x) => (x.id === r.id ? { ...x, like_count: count } : x)));
                    setLiked((s) => {
                      const n = new Set(s);
                      if (on) n.add(r.id);
                      else n.delete(r.id);
                      return n;
                    });
                  }}
                />
                <div className="ml-auto flex gap-2">
                  {(own || isStaff) && (
                    <button type="button" onClick={() => deleteReply(r.id)} className="flex h-8 items-center rounded-lg border border-line px-2.5 text-sm text-red-500 hover:border-red-500">
                      🗑
                    </button>
                  )}
                  {!own && <ReportButton target="reply" id={r.id} userId={user?.id ?? null} />}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Form balas */}
      {thread.status === "published" && (
        <div className="mt-5 rounded-2xl border border-line bg-surface p-4">
          {user ? (
            <form onSubmit={sendReply} className="space-y-3">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value.slice(0, 3000))}
                rows={3}
                placeholder="Tulis balasan…"
                className="w-full resize-y rounded-xl border border-line bg-surface-muted p-3 text-base text-ink outline-none focus:border-brand-500"
              />
              {err && <p role="alert" className="text-sm text-red-500">{err}</p>}
              {notice && <p className="text-sm text-red-500">{notice}</p>}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs tabular-nums text-ink-muted">{text.length}/3000</span>
                <button type="submit" disabled={sending || !text.trim()} className="h-11 rounded-xl bg-brand-500 px-6 font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-40">
                  {sending ? "Mengirim…" : "Balas"}
                </button>
              </div>
            </form>
          ) : (
            <p className="text-center text-sm text-ink-muted">
              <Link href={`/login?next=/komunitas/t/${thread.id}`} className="font-semibold text-brand-600 hover:underline dark:text-brand-300">Masuk</Link> untuk membalas thread ini.
            </p>
          )}
        </div>
      )}
    </main>
  );
}
