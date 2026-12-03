/** Tipe data & fungsi bantu Forum Komunitas */

export type Author = {
  display_name: string | null;
  username: string | null;
  jlpt_level: string | null;
  role: string;
};

export type Category = { slug: string; name: string; jp: string; description: string | null; color: string; sort: number };

export type Thread = {
  id: string;
  author_id: string;
  category: string;
  title: string;
  body: string;
  video_url: string | null;
  status: "published" | "pending" | "hidden" | "removed";
  status_reason: string | null;
  reply_count: number;
  like_count: number;
  is_pinned: boolean;
  created_at: string;
  last_activity_at: string;
  author: Author | null;
};

export type Reply = {
  id: string;
  thread_id: string;
  author_id: string;
  body: string;
  status: Thread["status"];
  status_reason: string | null;
  like_count: number;
  created_at: string;
  author: Author | null;
};

export const AUTHOR_COLS = "author:profiles(display_name, username, jlpt_level, role)";

export const REPORT_REASONS = [
  { k: "judi", label: "Judi online" },
  { k: "porno", label: "Pornografi / tidak senonoh" },
  { k: "sara", label: "SARA / ujaran kebencian" },
  { k: "kekerasan", label: "Kekerasan / gore / kejahatan" },
  { k: "penipuan", label: "Penipuan / lowongan palsu" },
  { k: "spam", label: "Spam / promosi berlebihan" },
  { k: "lainnya", label: "Lainnya" },
] as const;

export const LEVEL_COLOR: Record<string, string> = {
  N5: "bg-emerald-500",
  N4: "bg-sky-500",
  N3: "bg-amber-500",
  N2: "bg-rose-500",
  N1: "bg-violet-500",
};

// Sama dengan aturan di database (Lapis 1)
export const VIDEO_URL_RE =
  /^https:\/\/(www\.|m\.)?(youtube\.com\/(watch\?v=|shorts\/|live\/)[A-Za-z0-9_-]{6,}|youtu\.be\/[A-Za-z0-9_-]{6,}|(www\.|vm\.|vt\.)?tiktok\.com\/[A-Za-z0-9@._/?=&-]+)/i;

export type Embed = { kind: "youtube" | "tiktok"; src: string } | { kind: "link"; src: string } | null;

export function videoEmbed(url: string | null): Embed {
  if (!url) return null;
  const yt =
    url.match(/youtube\.com\/watch\?(?:.*&)?v=([A-Za-z0-9_-]{6,})/) ||
    url.match(/youtube\.com\/(?:shorts|live)\/([A-Za-z0-9_-]{6,})/) ||
    url.match(/youtu\.be\/([A-Za-z0-9_-]{6,})/);
  if (yt) return { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${yt[1]}` };
  const tt = url.match(/tiktok\.com\/.*\/video\/(\d+)/);
  if (tt) return { kind: "tiktok", src: `https://www.tiktok.com/embed/v2/${tt[1]}` };
  if (VIDEO_URL_RE.test(url)) return { kind: "link", src: url };
  return null;
}

export function timeAgo(iso: string): string {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "baru saja";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} mnt lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} hari lalu`;
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

/** Ubah pesan error database menjadi kalimat yang ramah */
export function forumError(message?: string): string {
  const m = message ?? "";
  const ditolak = m.match(/DITOLAK:\s*(.+)/);
  if (ditolak) return ditolak[1];
  if (/title.*check|forum_threads_title_check/i.test(m)) return "Judul harus 5–120 karakter.";
  if (/body.*check|_body_check/i.test(m)) return "Isi terlalu pendek atau terlalu panjang.";
  if (/duplicate key.*report/i.test(m)) return "Anda sudah melaporkan postingan ini.";
  if (/row-level security|permission denied/i.test(m)) return "Anda perlu masuk (login) untuk melakukan ini.";
  if (/fetch|network/i.test(m)) return "Koneksi internet bermasalah. Coba lagi.";
  return m || "Terjadi kesalahan. Coba lagi.";
}
