import { timeAgo } from "@/lib/forum";

export type Company = {
  name: string;
  city: string | null;
  is_verified: boolean;
  website: string | null;
  description: string | null;
};

export type JobStatus = "published" | "pending" | "closed" | "removed";

export type Job = {
  id: string;
  company_id: string;
  owner_id: string;
  title: string;
  category: string;
  job_type: string;
  work_mode: string;
  jlpt_level: string | null;
  location: string;
  salary_min: number | null;
  salary_max: number | null;
  description: string;
  requirements: string | null;
  apply_method: "email" | "link";
  apply_contact: string;
  status: JobStatus;
  status_reason: string | null;
  expires_at: string;
  created_at: string;
  company: Company | null;
};

export const JOB_SELECT = "*, company:companies(name, city, is_verified, website, description)";

export const CATEGORIES = [
  { k: "interpreter", label: "Interpreter", icon: "🗣️", color: "bg-violet-500" },
  { k: "translator", label: "Translator", icon: "📝", color: "bg-sky-500" },
  { k: "produksi", label: "Operator / Produksi", icon: "🏭", color: "bg-orange-500" },
  { k: "teknisi", label: "Teknisi & Maintenance", icon: "🔧", color: "bg-emerald-500" },
  { k: "guide", label: "Pemandu Wisata", icon: "🧭", color: "bg-rose-500" },
  { k: "admin", label: "Admin & Kantor", icon: "💼", color: "bg-indigo-500" },
  { k: "it", label: "IT & Teknologi", icon: "💻", color: "bg-cyan-500" },
  { k: "lainnya", label: "Lainnya", icon: "✨", color: "bg-slate-500" },
] as const;

export const JOB_TYPES = [
  { k: "full-time", label: "Full-time" },
  { k: "part-time", label: "Part-time" },
  { k: "kontrak", label: "Kontrak" },
  { k: "magang", label: "Magang" },
] as const;

export const WORK_MODES = [
  { k: "on-site", label: "On-site" },
  { k: "hybrid", label: "Hybrid" },
  { k: "remote", label: "Remote" },
] as const;

export const JLPT_LEVELS = ["N5", "N4", "N3", "N2", "N1"] as const;

export const LEVEL_BG: Record<string, string> = {
  N5: "bg-emerald-500",
  N4: "bg-sky-500",
  N3: "bg-amber-500",
  N2: "bg-rose-500",
  N1: "bg-violet-500",
};

export const catOf = (k: string) => CATEGORIES.find((c) => c.k === k);
export const typeLabel = (k: string) => JOB_TYPES.find((t) => t.k === k)?.label ?? k;
export const modeLabel = (k: string) => WORK_MODES.find((m) => m.k === k)?.label ?? k;

const fmtJt = (n: number) => {
  if (n >= 1_000_000) return `Rp${(n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt`;
  return `Rp${n.toLocaleString("id-ID")}`;
};

export function formatSalary(min: number | null, max: number | null): string {
  if (min && max) return min === max ? `${fmtJt(min)} / bulan` : `${fmtJt(min)} – ${fmtJt(max)} / bulan`;
  if (min) return `Mulai ${fmtJt(min)} / bulan`;
  if (max) return `Hingga ${fmtJt(max)} / bulan`;
  return "Gaji dapat dinegosiasikan";
}

/** Nama situs dari sebuah link, mis. "id.jobstreet.com" */
export function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

export function applyLink(job: Pick<Job, "apply_method" | "apply_contact" | "title">): {
  href: string;
  label: string;
  external: boolean;
  host: string;
} {
  if (job.apply_method === "email") {
    return {
      href: `mailto:${job.apply_contact}?subject=${encodeURIComponent(`Lamaran: ${job.title}`)}`,
      label: "Lamar via Email",
      external: false,
      host: "",
    };
  }
  return { href: job.apply_contact, label: "Lamar Sekarang", external: true, host: hostOf(job.apply_contact) };
}

/**
 * Pemeriksa link lamaran di browser — aturannya SAMA dengan database (is_allowed_apply_url).
 * Database tetap pemeriksa utama; ini hanya untuk memberi tahu pengguna lebih cepat.
 */
export function isAllowedApplyUrl(url: string, domains: string[]): boolean {
  const u = url.trim();
  if (!u || u.length > 300 || /\s/.test(u)) return false;
  const m = u.match(/^https:\/\/([^/?#]+)/i);
  if (!m) return false;
  const host = m[1].toLowerCase();
  if (/[@:]/.test(host)) return false;
  if (/^[0-9.]+$/.test(host)) return false;
  if (host.includes("xn--")) return false;
  if (host.endsWith(".") || host.startsWith(".") || host.includes("..")) return false;
  return domains.some((d) => host === d || host.endsWith(`.${d}`));
}

export type ApplyDomain = { domain: string; name: string };

export const STATUS_INFO: Record<JobStatus, { label: string; cls: string }> = {
  published: { label: "Tayang", cls: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
  pending: { label: "Menunggu persetujuan", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  closed: { label: "Ditutup", cls: "bg-slate-500/15 text-slate-600 dark:text-slate-300" },
  removed: { label: "Ditolak / dihapus", cls: "bg-red-500/15 text-red-600 dark:text-red-300" },
};

export const postedAgo = (iso: string) => timeAgo(iso);
