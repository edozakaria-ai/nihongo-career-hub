"use client";

import { useState } from "react";
import type { JobInput } from "@/lib/career/types";
import {
  COUNTRIES, INDUSTRIES, JLPT_REQUIREMENTS, JOB_TYPES, ROLE_CATEGORIES, SALARY_CURRENCIES,
  SALARY_PERIODS, WORK_MODES, type Option,
} from "@/lib/career/constants";
import { formatSalary } from "@/lib/career/format";

interface Props {
  initial: JobInput;
  submitLabel: string;
  onSubmit: (input: JobInput) => Promise<void>;
}

const inputCls = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-800";

function Select({ label, value, options, onChange }: { label: string; value: string; options: Option[]; onChange: (v: string) => void }) {
  return (
    <label className="text-sm font-medium">
      {label}
      <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

function toNum(v: string): number | null {
  const digits = v.replace(/[^\d]/g, "");
  if (!digits) return null;
  return Math.min(Number(digits), 9_000_000_000);
}

export function JobForm({ initial, submitLabel, onSubmit }: Props) {
  const [f, setF] = useState<JobInput>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function upd<K extends keyof JobInput>(k: K, v: JobInput[K]) {
    setF((prev) => ({ ...prev, [k]: v }));
  }

  function validate(): string {
    if (f.title.trim().length < 3) return "Judul posisi minimal 3 karakter.";
    if (f.company_name.trim().length < 2) return "Nama perusahaan wajib diisi.";
    if (f.work_mode !== "remote" && !f.city.trim()) return "Kota wajib diisi (kecuali remote).";
    if (f.description.trim().length < 30) return "Deskripsi pekerjaan minimal 30 karakter.";
    if (f.apply_method === "email" && !/^\S+@\S+\.\S+$/.test(f.apply_contact ?? "")) return "Isi email tujuan lamaran yang valid.";
    if (f.apply_method === "url" && !/^https?:\/\//i.test(f.apply_contact ?? "")) return "Link lamaran harus diawali http:// atau https://";
    return "";
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const msg = validate();
    setError(msg);
    if (msg) return;
    setBusy(true);
    try {
      await onSubmit(f);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan lowongan.");
      setBusy(false);
    }
  }

  const preview = formatSalary(f);

  return (
    <form onSubmit={submit} className="space-y-6">
      <fieldset className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
        <legend className="px-1 font-bold">1 · Informasi posisi</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium sm:col-span-2">Judul posisi *
            <input className={inputCls} value={f.title} maxLength={120} onChange={(e) => upd("title", e.target.value)} placeholder="mis. Interpreter Bahasa Jepang – Produksi" />
          </label>
          <label className="text-sm font-medium sm:col-span-2">Nama perusahaan *
            <input className={inputCls} value={f.company_name} maxLength={120} onChange={(e) => upd("company_name", e.target.value)} placeholder="mis. PT Contoh Manufaktur Indonesia" />
          </label>
          <Select label="Kategori posisi" value={f.role_category} options={ROLE_CATEGORIES} onChange={(v) => upd("role_category", v)} />
          <Select label="Industri" value={f.industry} options={INDUSTRIES} onChange={(v) => upd("industry", v)} />
          <Select label="Jenis pekerjaan" value={f.job_type} options={JOB_TYPES} onChange={(v) => upd("job_type", v)} />
          <Select label="Sistem kerja" value={f.work_mode} options={WORK_MODES} onChange={(v) => upd("work_mode", v)} />
          <Select label="Negara" value={f.country} options={COUNTRIES} onChange={(v) => upd("country", v)} />
          <label className="text-sm font-medium">Kota / kawasan {f.work_mode !== "remote" && "*"}
            <input className={inputCls} value={f.city} maxLength={80} onChange={(e) => upd("city", e.target.value)} placeholder="mis. Cikarang, Karawang, Osaka" />
          </label>
          <Select label="JLPT minimal" value={f.jlpt_min} options={JLPT_REQUIREMENTS} onChange={(v) => upd("jlpt_min", v as JobInput["jlpt_min"])} />
          <label className="text-sm font-medium">Pengalaman minimal (tahun)
            <input type="number" min={0} max={30} className={inputCls} value={f.experience_years}
              onChange={(e) => upd("experience_years", Math.max(0, Math.min(30, Number(e.target.value) || 0)))} />
          </label>
        </div>
      </fieldset>

      <fieldset className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
        <legend className="px-1 font-bold">2 · Gaji</legend>
        <div className="grid gap-4 sm:grid-cols-4">
          <Select label="Mata uang" value={f.salary_currency} options={SALARY_CURRENCIES} onChange={(v) => upd("salary_currency", v as JobInput["salary_currency"])} />
          <label className="text-sm font-medium">Gaji minimum
            <input inputMode="numeric" className={inputCls} value={f.salary_min ?? ""} onChange={(e) => upd("salary_min", toNum(e.target.value))} placeholder="8000000" />
          </label>
          <label className="text-sm font-medium">Gaji maksimum
            <input inputMode="numeric" className={inputCls} value={f.salary_max ?? ""} onChange={(e) => upd("salary_max", toNum(e.target.value))} placeholder="12000000" />
          </label>
          <Select label="Periode" value={f.salary_period} options={SALARY_PERIODS} onChange={(v) => upd("salary_period", v as JobInput["salary_period"])} />
        </div>
        <label className="mt-3 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={f.show_salary} onChange={(e) => upd("show_salary", e.target.checked)} className="h-4 w-4 accent-orange-500" />
          Tampilkan gaji di lowongan (lowongan dengan gaji mendapat lebih banyak pelamar)
        </label>
        {preview && <p className="mt-2 text-sm text-gray-500">Pratinjau: <b>{preview}</b></p>}
      </fieldset>

      <fieldset className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
        <legend className="px-1 font-bold">3 · Detail lowongan</legend>
        <div className="space-y-4">
          <label className="block text-sm font-medium">Deskripsi pekerjaan * <span className="font-normal text-gray-500">(min. 30 karakter)</span>
            <textarea className={`${inputCls} min-h-[140px]`} value={f.description} maxLength={6000} onChange={(e) => upd("description", e.target.value)}
              placeholder={"• Menerjemahkan dokumen produksi (SOP, laporan QC) Jepang ↔ Indonesia\n• Mendampingi expatriate Jepang saat meeting dan di area produksi"} />
          </label>
          <label className="block text-sm font-medium">Kualifikasi
            <textarea className={`${inputCls} min-h-[110px]`} value={f.requirements} maxLength={4000} onChange={(e) => upd("requirements", e.target.value)}
              placeholder={"• JLPT N2 atau setara\n• Memahami istilah manufaktur\n• Bersedia ditempatkan di Cikarang"} />
          </label>
          <label className="block text-sm font-medium">Benefit
            <textarea className={`${inputCls} min-h-[90px]`} value={f.benefits} maxLength={3000} onChange={(e) => upd("benefits", e.target.value)}
              placeholder={"• BPJS Kesehatan & Ketenagakerjaan\n• Tunjangan bahasa\n• Bus jemputan"} />
          </label>
        </div>
      </fieldset>

      <fieldset className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
        <legend className="px-1 font-bold">4 · Cara melamar</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Metode lamaran"
            value={f.apply_method}
            options={[
              { value: "platform", label: "Lamar cepat di Nihongo Career Hub (disarankan)" },
              { value: "email", label: "Kirim ke email perusahaan" },
              { value: "url", label: "Link situs/formulir perusahaan" },
            ]}
            onChange={(v) => upd("apply_method", v as JobInput["apply_method"])}
          />
          {f.apply_method !== "platform" && (
            <label className="text-sm font-medium">{f.apply_method === "email" ? "Email tujuan *" : "Link lamaran *"}
              <input className={inputCls} value={f.apply_contact ?? ""} onChange={(e) => upd("apply_contact", e.target.value)}
                placeholder={f.apply_method === "email" ? "hrd@perusahaan.co.id" : "https://…"} />
            </label>
          )}
          <label className="text-sm font-medium">Batas akhir lamaran
            <input type="date" className={inputCls} value={f.deadline ?? ""} onChange={(e) => upd("deadline", e.target.value || null)} />
          </label>
          <Select
            label="Status"
            value={f.status === "disembunyikan" ? "aktif" : f.status}
            options={[{ value: "aktif", label: "Aktif (tampil di pencarian)" }, { value: "ditutup", label: "Ditutup" }]}
            onChange={(v) => upd("status", v as JobInput["status"])}
          />
        </div>
        {f.apply_method === "platform" && (
          <p className="mt-3 text-sm text-gray-500">Pelamar akan muncul di <b>Dashboard Saya → Pelamar</b>, lengkap dengan link CV dan pesannya.</p>
        )}
      </fieldset>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}
      <div className="flex justify-end">
        <button type="submit" disabled={busy} className="rounded-lg bg-orange-500 px-6 py-2.5 font-semibold text-white hover:bg-orange-600 disabled:opacity-60">
          {busy ? "Menyimpan…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
