"use client";

import { useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { type Author, type Embed, LEVEL_COLOR, REPORT_REASONS, forumError, timeAgo } from "@/lib/forum";

/** Nama penulis + label level / admin + waktu */
export function AuthorLine({ author, at }: { author: Author | null; at: string }) {
  const name = author?.display_name || author?.username || "Anggota";
  return (
    <div className="flex min-w-0 items-center gap-2 text-xs text-ink-muted">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-black uppercase text-white">
        {name.charAt(0)}
      </span>
      <span className="truncate font-semibold text-ink">{name}</span>
      {author?.username && <span className="hidden truncate sm:inline">@{author.username}</span>}
      {author?.jlpt_level && (
        <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold text-white ${LEVEL_COLOR[author.jlpt_level] ?? "bg-gray-500"}`}>
          {author.jlpt_level}
        </span>
      )}
      {author && author.role !== "member" && (
        <span className="shrink-0 rounded bg-indigo-500 px-1.5 py-0.5 text-[10px] font-bold capitalize text-white">{author.role}</span>
      )}
      <span className="shrink-0">· {timeAgo(at)}</span>
    </div>
  );
}

/** Pemutar video YouTube / TikTok */
export function VideoEmbed({ embed }: { embed: Embed }) {
  if (!embed) return null;
  if (embed.kind === "link") {
    return (
      <a
        href={embed.src}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="flex h-12 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold text-ink hover:border-brand-500"
      >
        ▶ Tonton video di TikTok
      </a>
    );
  }
  const tall = embed.kind === "tiktok";
  return (
    <div className={`overflow-hidden rounded-xl border border-line bg-black ${tall ? "mx-auto aspect-[9/16] max-w-[325px]" : "aspect-video w-full"}`}>
      <iframe
        src={embed.src}
        title="Video"
        className="h-full w-full"
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
      />
    </div>
  );
}

/** Tombol ❤ like */
export function LikeButton({
  target,
  id,
  count,
  liked,
  userId,
  onChange,
}: {
  target: "thread" | "reply";
  id: string;
  count: number;
  liked: boolean;
  userId: string | null;
  onChange: (liked: boolean, count: number) => void;
}) {
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (!userId) {
      window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
      return;
    }
    const sb = getSupabase();
    if (!sb || busy) return;
    setBusy(true);
    // tampilkan langsung (optimis), lalu simpan
    onChange(!liked, count + (liked ? -1 : 1));

    let error: { message: string } | null = null;
    if (liked) {
      const res =
        target === "thread"
          ? await sb.from("forum_likes").delete().eq("user_id", userId).eq("thread_id", id)
          : await sb.from("forum_likes").delete().eq("user_id", userId).eq("reply_id", id);
      error = res.error;
    } else {
      const res =
        target === "thread"
          ? await sb.from("forum_likes").insert({ thread_id: id })
          : await sb.from("forum_likes").insert({ reply_id: id });
      error = res.error;
    }
    if (error) onChange(liked, count); // batalkan jika gagal
    setBusy(false);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={liked}
      className={`flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-sm transition-colors ${
        liked
          ? "border-rose-500/50 bg-rose-500/10 text-rose-600 dark:text-rose-300"
          : "border-line text-ink-muted hover:border-rose-500/50 hover:text-rose-500"
      }`}
    >
      {liked ? "♥" : "♡"} <span className="tabular-nums">{count}</span>
    </button>
  );
}

/** Tombol 🚩 laporkan + jendela pilihan alasan */
export function ReportButton({ target, id, userId }: { target: "thread" | "reply"; id: string; userId: string | null }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string>("");
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [err, setErr] = useState("");

  const send = async () => {
    const sb = getSupabase();
    if (!sb || !reason) return;
    setState("sending");
    setErr("");
    const cleanNote = note.trim() || null;
    const { error } =
      target === "thread"
        ? await sb.from("forum_reports").insert({ thread_id: id, reason, note: cleanNote })
        : await sb.from("forum_reports").insert({ reply_id: id, reason, note: cleanNote });
    if (error) {
      setErr(forumError(error.message));
      setState("idle");
      return;
    }
    setState("done");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (!userId) {
            window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
            return;
          }
          setOpen(true);
        }}
        className="flex h-8 items-center gap-1 rounded-lg border border-line px-2.5 text-sm text-ink-muted transition-colors hover:border-red-500/50 hover:text-red-500"
      >
        🚩 <span className="hidden sm:inline">Laporkan</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4"
          onClick={() => setOpen(false)}
        >
          <div className="w-full max-w-md rounded-t-2xl border border-line bg-surface p-5 sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
            {state === "done" ? (
              <div className="text-center">
                <div className="text-4xl">✅</div>
                <p className="mt-2 font-bold text-ink">Laporan terkirim</p>
                <p className="mt-1 text-sm text-ink-muted">Terima kasih telah menjaga komunitas tetap aman. Admin akan memeriksanya.</p>
                <button type="button" onClick={() => setOpen(false)} className="mt-4 h-11 w-full rounded-xl bg-brand-500 font-semibold text-white">
                  Tutup
                </button>
              </div>
            ) : (
              <>
                <h3 className="text-lg font-bold text-ink">Laporkan {target === "thread" ? "thread" : "balasan"} ini</h3>
                <div className="mt-3 grid gap-2">
                  {REPORT_REASONS.map((r) => (
                    <label
                      key={r.k}
                      className={`flex h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm ${
                        reason === r.k ? "border-red-500 bg-red-500/10 text-ink" : "border-line text-ink"
                      }`}
                    >
                      <input type="radio" name="reason" value={r.k} checked={reason === r.k} onChange={() => setReason(r.k)} />
                      {r.label}
                    </label>
                  ))}
                </div>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value.slice(0, 500))}
                  rows={2}
                  placeholder="Keterangan tambahan (opsional)"
                  className="mt-3 w-full resize-none rounded-xl border border-line bg-surface-muted p-3 text-base text-ink outline-none focus:border-brand-500"
                />
                {err && <p className="mt-2 text-sm text-red-500">{err}</p>}
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setOpen(false)} className="h-11 rounded-xl border border-line font-semibold text-ink">
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={!reason || state === "sending"}
                    onClick={send}
                    className="h-11 rounded-xl bg-red-500 font-semibold text-white disabled:opacity-40"
                  >
                    {state === "sending" ? "Mengirim…" : "Kirim laporan"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

/** Teks isi posting: jaga baris baru, link jadi bisa diklik (nofollow) */
export function PostBody({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return (
    <p className="whitespace-pre-wrap break-words leading-relaxed text-ink">
      {parts.map((p, i) =>
        /^https?:\/\//.test(p) ? (
          <a key={i} href={p} target="_blank" rel="noopener noreferrer nofollow ugc" className="break-all text-brand-600 underline dark:text-brand-300">
            {p}
          </a>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </p>
  );
}
