import { getSupabase } from "./supabase";
import { JLPT_ORDER, PAGE_SIZE } from "./constants";
import { sanitizeSearch } from "./format";
import type { Application, ApplicationStatus, CareerProfile, Job, JobFilters, JobInput } from "./types";

function sb() {
  const client = getSupabase();
  if (!client) throw new Error("Supabase belum dikonfigurasi.");
  return client;
}

function fail(error: { message: string } | null): void {
  if (error) throw new Error(translateError(error.message));
}

export function translateError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("invalid login credentials")) return "Email atau kata sandi salah.";
  if (m.includes("email not confirmed")) return "Email belum dikonfirmasi. Cek kotak masuk (atau folder spam) Anda.";
  if (m.includes("user already registered")) return "Email ini sudah terdaftar. Silakan masuk.";
  if (m.includes("password should be")) return "Kata sandi minimal 6 karakter.";
  if (m.includes("duplicate key") && m.includes("career_applications")) return "Anda sudah melamar lowongan ini.";
  if (m.includes("row-level security")) return "Anda tidak memiliki izin untuk tindakan ini.";
  if (m.includes("rate limit")) return "Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.";
  return msg;
}

// ---------------- Profil ----------------
export async function getMyProfile(userId: string): Promise<CareerProfile | null> {
  const { data, error } = await sb().from("career_profiles").select("*").eq("id", userId).maybeSingle();
  fail(error);
  return (data as CareerProfile | null) ?? null;
}

export async function updateMyProfile(userId: string, patch: Partial<Omit<CareerProfile, "id" | "is_admin">>): Promise<void> {
  const { error } = await sb().from("career_profiles").update(patch).eq("id", userId);
  fail(error);
}

// ---------------- Lowongan ----------------
export async function searchJobs(f: JobFilters, page: number): Promise<{ jobs: Job[]; total: number }> {
  let q = sb().from("career_jobs").select("*", { count: "exact" }).eq("status", "aktif");

  const kw = sanitizeSearch(f.keyword);
  if (kw) q = q.or(`title.ilike.%${kw}%,company_name.ilike.%${kw}%,description.ilike.%${kw}%`);
  const loc = sanitizeSearch(f.location);
  if (loc) {
    const lower = loc.toLowerCase();
    if (lower === "jepang" || lower === "japan") q = q.eq("country", "Jepang");
    else if (lower === "indonesia") q = q.eq("country", "Indonesia");
    else if (lower === "remote") q = q.eq("work_mode", "remote");
    else q = q.ilike("city", `%${loc}%`);
  }
  if (f.roleCategory) q = q.eq("role_category", f.roleCategory);
  if (f.jobType) q = q.eq("job_type", f.jobType);
  if (f.workMode) q = q.eq("work_mode", f.workMode);
  if (f.industry) q = q.eq("industry", f.industry);
  if (f.country) q = q.eq("country", f.country);
  if (f.myJlpt) {
    const idx = JLPT_ORDER.indexOf(f.myJlpt as (typeof JLPT_ORDER)[number]);
    if (idx >= 0) q = q.in("jlpt_min", JLPT_ORDER.slice(idx) as unknown as string[]);
  }
  if (f.postedWithinDays > 0) {
    q = q.gte("created_at", new Date(Date.now() - f.postedWithinDays * 86400000).toISOString());
  }
  if (f.minSalaryIdr > 0) {
    // salary_max selalu terisi bila gaji diisi (lihat normalizeJob)
    q = q.eq("salary_currency", "IDR").eq("salary_period", "bulan").eq("show_salary", true)
      .gte("salary_max", f.minSalaryIdr);
  }

  q = f.sort === "gaji"
    ? q.order("salary_max", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false })
    : q.order("created_at", { ascending: false });

  const from = page * PAGE_SIZE;
  const { data, error, count } = await q.range(from, from + PAGE_SIZE - 1);
  fail(error);
  return { jobs: (data ?? []) as Job[], total: count ?? 0 };
}

export async function getJob(id: string): Promise<Job | null> {
  const { data, error } = await sb().from("career_jobs").select("*").eq("id", id).maybeSingle();
  fail(error);
  return (data as Job | null) ?? null;
}

/** Rapikan data sebelum disimpan */
export function normalizeJob(input: JobInput): JobInput {
  let { salary_min: min, salary_max: max } = input;
  if (min != null && max == null) max = min;
  if (max != null && min == null) min = max;
  if (min != null && max != null && min > max) [min, max] = [max, min];
  return {
    ...input,
    title: input.title.trim(),
    company_name: input.company_name.trim(),
    city: input.city.trim(),
    salary_min: min,
    salary_max: max,
    apply_contact: input.apply_method === "platform" ? null : (input.apply_contact ?? "").trim() || null,
    deadline: input.deadline || null,
  };
}

export async function createJob(input: JobInput, userId: string): Promise<string> {
  const { data, error } = await sb().from("career_jobs").insert({ ...normalizeJob(input), posted_by: userId }).select("id").single();
  fail(error);
  return (data as { id: string }).id;
}

export async function updateJob(id: string, input: JobInput): Promise<void> {
  const { error } = await sb().from("career_jobs").update(normalizeJob(input)).eq("id", id);
  fail(error);
}

export async function setJobStatus(id: string, status: Job["status"]): Promise<void> {
  const { error } = await sb().from("career_jobs").update({ status }).eq("id", id);
  fail(error);
}

export async function deleteJob(id: string): Promise<void> {
  const { error } = await sb().from("career_jobs").delete().eq("id", id);
  fail(error);
}

export async function getMyJobs(userId: string): Promise<Job[]> {
  const { data, error } = await sb().from("career_jobs").select("*").eq("posted_by", userId).order("created_at", { ascending: false });
  fail(error);
  return (data ?? []) as Job[];
}

/** Khusus admin: semua lowongan termasuk yang disembunyikan */
export async function getAllJobsForAdmin(): Promise<Job[]> {
  const { data, error } = await sb().from("career_jobs").select("*").order("created_at", { ascending: false }).limit(200);
  fail(error);
  return (data ?? []) as Job[];
}

// ---------------- Simpan lowongan ----------------
export async function getSavedJobIds(): Promise<Set<string>> {
  const { data, error } = await sb().from("career_saved_jobs").select("job_id");
  fail(error);
  return new Set(((data ?? []) as { job_id: string }[]).map((r) => r.job_id));
}

export async function toggleSaveJob(jobId: string, userId: string, saved: boolean): Promise<void> {
  if (saved) {
    const { error } = await sb().from("career_saved_jobs").delete().eq("job_id", jobId).eq("user_id", userId);
    fail(error);
  } else {
    const { error } = await sb().from("career_saved_jobs").insert({ job_id: jobId, user_id: userId });
    fail(error);
  }
}

export async function getSavedJobs(): Promise<Job[]> {
  const { data, error } = await sb()
    .from("career_saved_jobs")
    .select("created_at, career_jobs(*)")
    .order("created_at", { ascending: false });
  fail(error);
  const rows = (data ?? []) as unknown as { career_jobs: Job | null }[];
  return rows.map((r) => r.career_jobs).filter((j): j is Job => j !== null);
}

// ---------------- Lamaran ----------------
export interface ApplyInput {
  full_name: string;
  email: string;
  phone: string;
  jlpt_level: string;
  cv_url: string;
  cover_letter: string;
}

export async function applyToJob(jobId: string, userId: string, input: ApplyInput): Promise<void> {
  const { error } = await sb().from("career_applications").insert({ ...input, job_id: jobId, applicant_id: userId });
  fail(error);
}

export async function getMyApplicationForJob(jobId: string, userId: string): Promise<Application | null> {
  const { data, error } = await sb().from("career_applications").select("*")
    .eq("job_id", jobId).eq("applicant_id", userId).maybeSingle();
  fail(error);
  return (data as Application | null) ?? null;
}

export type ApplicationWithJob = Application & { career_jobs: Pick<Job, "id" | "title" | "company_name" | "status"> | null };

export async function getMyApplications(userId: string): Promise<ApplicationWithJob[]> {
  const { data, error } = await sb().from("career_applications")
    .select("*, career_jobs(id, title, company_name, status)")
    .eq("applicant_id", userId).order("created_at", { ascending: false });
  fail(error);
  return (data ?? []) as unknown as ApplicationWithJob[];
}

/** Pelamar untuk semua lowongan milik user */
export async function getApplicantsForMyJobs(jobIds: string[]): Promise<Application[]> {
  if (jobIds.length === 0) return [];
  const { data, error } = await sb().from("career_applications").select("*")
    .in("job_id", jobIds).order("created_at", { ascending: false });
  fail(error);
  return (data ?? []) as Application[];
}

export async function setApplicationStatus(id: string, status: ApplicationStatus): Promise<void> {
  const { error } = await sb().from("career_applications").update({ status }).eq("id", id);
  fail(error);
}

export async function withdrawApplication(id: string): Promise<void> {
  const { error } = await sb().from("career_applications").delete().eq("id", id);
  fail(error);
}
