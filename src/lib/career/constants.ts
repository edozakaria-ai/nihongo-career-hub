import type { JobFilters, JobInput } from "./types";

export interface Option { value: string; label: string }

export const ROLE_CATEGORIES: Option[] = [
  { value: "penerjemah", label: "Penerjemah (dokumen)" },
  { value: "interpreter", label: "Interpreter / Tsuuyaku" },
  { value: "penerjemah_interpreter", label: "Penerjemah & Interpreter" },
  { value: "admin_jepang", label: "Staf Admin / Sekretaris Jepang" },
  { value: "guru", label: "Guru / Pengajar Bahasa Jepang" },
  { value: "cs_jepang", label: "Customer Service Bahasa Jepang" },
  { value: "lainnya", label: "Lainnya (berbahasa Jepang)" },
];

export const INDUSTRIES: Option[] = [
  { value: "manufaktur", label: "Manufaktur / Pabrik" },
  { value: "otomotif", label: "Otomotif" },
  { value: "elektronik", label: "Elektronik" },
  { value: "kemasan", label: "Kemasan / Printing" },
  { value: "it", label: "IT / Software" },
  { value: "konstruksi", label: "Konstruksi" },
  { value: "perdagangan", label: "Perdagangan / Trading" },
  { value: "pendidikan", label: "Pendidikan / LPK" },
  { value: "pariwisata", label: "Pariwisata / Hotel" },
  { value: "kesehatan", label: "Kesehatan / Kaigo" },
  { value: "lainnya", label: "Lainnya" },
];

export const JOB_TYPES: Option[] = [
  { value: "full_time", label: "Penuh waktu" },
  { value: "kontrak", label: "Kontrak" },
  { value: "part_time", label: "Paruh waktu" },
  { value: "freelance", label: "Freelance / Proyek" },
  { value: "magang", label: "Magang" },
];

export const WORK_MODES: Option[] = [
  { value: "onsite", label: "Di kantor/pabrik" },
  { value: "hybrid", label: "Hybrid" },
  { value: "remote", label: "Remote" },
];

export const COUNTRIES: Option[] = [
  { value: "Indonesia", label: "Indonesia" },
  { value: "Jepang", label: "Jepang" },
  { value: "Lainnya", label: "Negara lain" },
];

export const JLPT_REQUIREMENTS: Option[] = [
  { value: "N1", label: "N1" },
  { value: "N2", label: "N2" },
  { value: "N3", label: "N3" },
  { value: "N4", label: "N4" },
  { value: "N5", label: "N5" },
  { value: "tidak_wajib", label: "Tidak wajib" },
];

/** Urutan dari paling sulit ke paling mudah */
export const JLPT_ORDER = ["N1", "N2", "N3", "N4", "N5", "tidak_wajib"] as const;

export const SALARY_CURRENCIES: Option[] = [
  { value: "IDR", label: "Rupiah (IDR)" },
  { value: "JPY", label: "Yen (JPY)" },
  { value: "USD", label: "Dolar AS (USD)" },
];

export const SALARY_PERIODS: Option[] = [
  { value: "bulan", label: "per bulan" },
  { value: "tahun", label: "per tahun" },
  { value: "hari", label: "per hari" },
  { value: "jam", label: "per jam" },
  { value: "proyek", label: "per proyek" },
];

export const APPLICATION_STATUSES: Option[] = [
  { value: "dikirim", label: "Dikirim" },
  { value: "dilihat", label: "Dilihat" },
  { value: "diproses", label: "Diproses" },
  { value: "wawancara", label: "Wawancara" },
  { value: "ditolak", label: "Tidak lolos" },
  { value: "diterima", label: "Diterima" },
];

export const POSTED_WITHIN: Option[] = [
  { value: "0", label: "Kapan saja" },
  { value: "1", label: "24 jam terakhir" },
  { value: "3", label: "3 hari terakhir" },
  { value: "7", label: "7 hari terakhir" },
  { value: "30", label: "30 hari terakhir" },
];

export const MIN_SALARY_IDR: Option[] = [
  { value: "0", label: "Semua gaji" },
  { value: "5000000", label: "≥ Rp5 juta" },
  { value: "8000000", label: "≥ Rp8 juta" },
  { value: "12000000", label: "≥ Rp12 juta" },
  { value: "20000000", label: "≥ Rp20 juta" },
];

export const PAGE_SIZE = 20;

export const DEFAULT_FILTERS: JobFilters = {
  keyword: "",
  location: "",
  roleCategory: "",
  jobType: "",
  workMode: "",
  industry: "",
  country: "",
  myJlpt: "",
  postedWithinDays: 0,
  minSalaryIdr: 0,
  sort: "terbaru",
};

export const EMPTY_JOB: JobInput = {
  title: "",
  company_name: "",
  role_category: "penerjemah",
  industry: "manufaktur",
  job_type: "full_time",
  work_mode: "onsite",
  country: "Indonesia",
  city: "",
  jlpt_min: "N3",
  experience_years: 0,
  salary_min: null,
  salary_max: null,
  salary_currency: "IDR",
  salary_period: "bulan",
  show_salary: true,
  description: "",
  requirements: "",
  benefits: "",
  apply_method: "platform",
  apply_contact: null,
  deadline: null,
  status: "aktif",
};

export function labelOf(options: Option[], value: string | null | undefined): string {
  return options.find((o) => o.value === value)?.label ?? value ?? "-";
}
