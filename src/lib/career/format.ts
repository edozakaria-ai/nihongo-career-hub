import type { Job } from "./types";
import { SALARY_PERIODS, labelOf } from "./constants";

function money(n: number, currency: string): string {
  if (currency === "IDR") {
    if (n >= 1_000_000) {
      const juta = n / 1_000_000;
      return `Rp${juta.toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt`;
    }
    return `Rp${n.toLocaleString("id-ID")}`;
  }
  if (currency === "JPY") return `¥${n.toLocaleString("ja-JP")}`;
  return `$${n.toLocaleString("en-US")}`;
}

export function formatSalary(job: Pick<Job, "salary_min" | "salary_max" | "salary_currency" | "salary_period" | "show_salary">): string | null {
  if (!job.show_salary) return null;
  const { salary_min: min, salary_max: max, salary_currency: cur } = job;
  if (min == null && max == null) return null;
  const period = labelOf(SALARY_PERIODS, job.salary_period);
  if (min != null && max != null && min !== max) return `${money(min, cur)} – ${money(max, cur)} ${period}`;
  return `${money((min ?? max) as number, cur)} ${period}`;
}

export function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.max(0, Math.floor(diffMs / 60000));
  if (min < 60) return min <= 1 ? "baru saja" : `${min} menit lalu`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} hari lalu`;
  const months = Math.floor(days / 30);
  return `${months} bulan lalu`;
}

export function formatDate(iso: string | null): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

export function isNew(iso: string): boolean {
  return Date.now() - new Date(iso).getTime() < 3 * 24 * 3600 * 1000;
}

/** true jika batas lamaran tinggal <= 7 hari */
export function isClosingSoon(deadline: string | null): boolean {
  if (!deadline) return false;
  const ms = new Date(deadline + "T23:59:59").getTime() - Date.now();
  return ms >= 0 && ms < 7 * 24 * 3600 * 1000;
}

export function isExpired(deadline: string | null): boolean {
  if (!deadline) return false;
  return new Date(deadline + "T23:59:59").getTime() < Date.now();
}

export function locationText(job: Pick<Job, "city" | "country" | "work_mode">): string {
  const place = [job.city, job.country].filter(Boolean).join(", ");
  return job.work_mode === "remote" ? `Remote${place ? ` · ${place}` : ""}` : place;
}

/** Hapus karakter yang merusak sintaks filter .or() Supabase */
export function sanitizeSearch(s: string): string {
  return s.replace(/[,()%*\\]/g, " ").trim().slice(0, 60);
}
