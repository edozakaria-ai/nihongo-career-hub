export type AccountType = "kandidat" | "perusahaan";
export type JlptLevel = "N1" | "N2" | "N3" | "N4" | "N5";
export type JlptRequirement = JlptLevel | "tidak_wajib";
export type JobStatus = "aktif" | "ditutup" | "disembunyikan";
export type ApplyMethod = "platform" | "email" | "url";
export type SalaryCurrency = "IDR" | "JPY" | "USD";
export type SalaryPeriod = "jam" | "hari" | "bulan" | "tahun" | "proyek";
export type ApplicationStatus = "dikirim" | "dilihat" | "diproses" | "wawancara" | "ditolak" | "diterima";

export interface CareerProfile {
  id: string;
  full_name: string;
  account_type: AccountType;
  company_name: string | null;
  headline: string | null;
  jlpt_level: JlptLevel | "belum" | null;
  phone: string | null;
  cv_url: string | null;
  is_admin: boolean;
}

export interface Job {
  id: string;
  posted_by: string;
  title: string;
  company_name: string;
  role_category: string;
  industry: string;
  job_type: string;
  work_mode: string;
  country: string;
  city: string;
  jlpt_min: JlptRequirement;
  experience_years: number;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: SalaryCurrency;
  salary_period: SalaryPeriod;
  show_salary: boolean;
  description: string;
  requirements: string;
  benefits: string;
  apply_method: ApplyMethod;
  apply_contact: string | null;
  deadline: string | null;
  status: JobStatus;
  created_at: string;
  updated_at: string;
}

/** Data yang diisi lewat formulir pasang lowongan */
export type JobInput = Omit<Job, "id" | "posted_by" | "created_at" | "updated_at">;

export interface Application {
  id: string;
  job_id: string;
  applicant_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  jlpt_level: string | null;
  cv_url: string | null;
  cover_letter: string;
  status: ApplicationStatus;
  created_at: string;
}

export interface JobFilters {
  keyword: string;
  location: string;
  roleCategory: string;
  jobType: string;
  workMode: string;
  industry: string;
  country: string;
  /** Level JLPT yang dimiliki pencari kerja: tampilkan lowongan yang syaratnya <= level ini */
  myJlpt: string;
  postedWithinDays: number;
  minSalaryIdr: number;
  sort: "terbaru" | "gaji";
}
