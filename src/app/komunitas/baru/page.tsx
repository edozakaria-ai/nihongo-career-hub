"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import { useUser } from "@/components/auth/useUser";
import { VideoEmbed } from "@/components/forum/ForumBits";
import { type Category, VIDEO_URL_RE, forumError, videoEmbed } from "@/lib/forum";

const field = "w-full rounded-xl border border-line bg-surface-muted px-3 text-base text-ink outline-none focus:border-brand-500";

export default function NewThreadPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [cats, setCats] = useState<Category[]>([]);
  const [category, setCategory] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [video, setVideo] = useState("");
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<{ kind: "pending" | "removed"; id: string } | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/komunitas/baru");
  }, [loading, user, router]);

  useEffect(() => {
    getSupabase()
      ?.from("forum_categories")
      .select("*")
      .order("sort")
      .then(({ data }) => setCats((data as Category[]) ?? []));
  }, []);

  const videoOk = !video.trim() || VIDEO_URL_RE.test(video.trim());

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!category) return setErr("Pilih kategori terlebih dahulu.");
    if (title.trim().length < 5) return setErr("Judul minimal 5 karakter.");
    if (body.trim().length < 10) return setErr("Isi minimal 10 karakter.");
    if (!videoOk) return setErr("Link video hanya boleh dari YouTube atau TikTok (diawali https://).");
    const sb = getSupabase();
    if (!sb) return setErr("Koneksi ke database belum siap.");

    setSending(true);
    const { data, error } = await sb
      .from("forum_threads")
      .insert({ category, title: title.trim(), body: body.trim(), video_url: video.trim() || null })
      .select("id, status")
      .single();
    setSending(false);
    if (error) return setErr(forumError(error.message));
    if (data.status === "published") {
      router.replace(`/komunitas/t/${data.id}`);
      return;
    }
    setResult({ kind: data.status === "pending" ? "pending" : "removed", id: data.id });
  };

  if (result) {
    return (
      <main className="container max-w-xl py-10">
        <div className="rounded-2xl border border-line bg-surface p-6 text-center">
          {result.kind === "pending" ? (
            <>
              <div className="text-5xl">⏳</div>
              <h1 className="mt-3 text-xl font-extrabold text-ink">Menunggu persetujuan admin</h1>
              <p className="mt-2 text-sm text-ink-muted">
                Thread dengan video dari akun baru diperiksa admin terlebih dahulu demi keamanan komunitas. Biasanya tidak lama.
              </p>
            </>
          ) : (
            <>
              <div className="text-5xl">⛔</div>
              <h1 className="mt-3 text-xl font-extrabold text-ink">Postingan ditolak</h1>
              <p className="mt-2 text-sm text-ink-muted">
                Postingan Anda terdeteksi melanggar aturan komunitas (judi, pornografi, SARA, atau kekerasan) dan dihapus otomatis.
                Pelanggaran berulang dapat membuat akun diblokir.
              </p>
            </>
          )}
          <Link href="/komunitas" className="mt-5 flex h-11 items-center justify-center rounded-xl bg-brand-500 font-semibold text-white">
            Kembali ke Komunitas
          </Link>
        </div>
      </main>
    );
  }

  const preview = videoOk && video.trim() ? videoEmbed(video.trim()) : null;

  return (
    <main className="container max-w-2xl py-6 sm:py-10">
      <Link href="/komunitas" className="text-sm text-ink-muted hover:text-brand-600">← Kembali ke Komunitas</Link>
      <h1 className="mt-3 text-2xl font-extrabold text-ink">Buat Thread Baru</h1>

      <form onSubmit={submit} className="mt-5 space-y-5 rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-ink">Kategori</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {cats.map((c) => (
              <button
                key={c.slug}
                type="button"
                onClick={() => setCategory(c.slug)}
                aria-pressed={category === c.slug}
                className={`flex h-12 items-center gap-2 rounded-xl border-2 px-3 text-left text-sm font-semibold transition-colors ${
                  category === c.slug ? "border-brand-500 bg-brand-500/10 text-ink" : "border-line text-ink hover:border-brand-500/50"
                }`}
              >
                <span lang="ja" className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-jp text-sm text-white ${c.color}`}>{c.jp}</span>
                <span className="min-w-0 truncate">{c.name}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">Judul</span>
          <input value={title} onChange={(e) => setTitle(e.target.value.slice(0, 120))} placeholder="mis. Tips hafal kanji N3 dalam 30 hari" className={`${field} h-11`} />
          <span className="mt-1 block text-right text-xs tabular-nums text-ink-muted">{title.length}/120</span>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">Isi</span>
          <textarea value={body} onChange={(e) => setBody(e.target.value.slice(0, 5000))} rows={8} placeholder="Tulis isi thread…" className={`${field} resize-y py-3`} />
          <span className="mt-1 block text-right text-xs tabular-nums text-ink-muted">{body.length}/5000</span>
        </label>

        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-ink">
            Link video <span className="font-normal text-ink-muted">(opsional · YouTube / TikTok)</span>
          </span>
          <input value={video} onChange={(e) => setVideo(e.target.value)} placeholder="https://www.youtube.com/watch?v=…" inputMode="url" className={`${field} h-11 ${videoOk ? "" : "!border-red-500"}`} />
          {!videoOk && <span className="mt-1 block text-xs text-red-500">Hanya link YouTube atau TikTok yang diawali https://</span>}
        </label>

        {preview && <VideoEmbed embed={preview} />}

        <div className="rounded-xl bg-surface-muted p-3 text-xs text-ink-muted">
          🛡️ Konten judi, pornografi, SARA, kekerasan, dan penipuan dihapus otomatis. Video dari akun baru diperiksa admin sebelum tayang.
        </div>

        {err && <p role="alert" className="text-sm text-red-500">{err}</p>}

        <button type="submit" disabled={sending} className="h-12 w-full rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-50">
          {sending ? "Memeriksa & mengirim…" : "Kirim Thread"}
        </button>
      </form>
    </main>
  );
}
