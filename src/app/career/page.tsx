"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { Job, JobFilters } from "@/lib/career/types";
import {
  COUNTRIES, DEFAULT_FILTERS, INDUSTRIES, JOB_TYPES, MIN_SALARY_IDR, PAGE_SIZE, POSTED_WITHIN,
  ROLE_CATEGORIES, WORK_MODES, type Option,
} from "@/lib/career/constants";
import { getSavedJobIds, searchJobs, toggleSaveJob } from "@/lib/career/api";
import { useCareerAuth } from "@/components/career/useCareerAuth";
import { AuthGate } from "@/components/career/AuthGate";
import { CareerNav } from "@/components/career/CareerNav";
import { JobCard } from "@/components/career/JobCard";
import { JobDetail } from "@/components/career/JobDetail";

const selectCls = "rounded-full border border-gray-300 bg-white px-3 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-800";

function FilterSelect({ label, value, options, onChange }: { label: string; value: string; options: Option[]; onChange: (v: string) => void }) {
  return (
    <select aria-label={label} className={`${selectCls} ${value && value !== "0" ? "border-orange-500 text-orange-600" : ""}`} value={value} onChange={(e) => onChange(e.target.value)}>
      {options[0]?.value === "0" ? null : <option value="">{label}</option>}
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

export default function CareerPage() {
  const auth = useCareerAuth();
  return (
    <>
      <header className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Lowongan Penerjemah &amp; Interpreter Jepang</h1>
        <p className="text-sm text-gray-600 dark:text-gray-300">Cari pekerjaan berbahasa Jepang, atau pasang lowongan Anda sendiri secara gratis.</p>
      </header>
      <CareerNav auth={auth} />
      <AuthGate auth={auth} nextPath="/career">
        {(user, profile) => <JobSearch userId={user.id} renderDetail={(job, saved, onToggle) => (
          <JobDetail job={job} user={user} profile={profile} saved={saved} onToggleSave={onToggle} compact />
        )} />}
      </AuthGate>
    </>
  );
}

function JobSearch({ userId, renderDetail }: {
  userId: string;
  renderDetail: (job: Job, saved: boolean, onToggle: (job: Job) => void) => React.ReactNode;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState({ keyword: "", location: "" });
  const [filters, setFilters] = useState<JobFilters>(DEFAULT_FILTERS);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Job | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const load = useCallback(async (f: JobFilters, p: number) => {
    setLoading(true);
    setError("");
    try {
      const res = await searchJobs(f, p);
      setJobs((prev) => (p === 0 ? res.jobs : [...prev, ...res.jobs]));
      setTotal(res.total);
      if (p === 0) setSelected(res.jobs[0] ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat lowongan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setPage(0);
    void load(filters, 0);
  }, [filters, load]);

  useEffect(() => {
    getSavedJobIds().then(setSavedIds).catch(() => undefined);
  }, []);

  function setFilter<K extends keyof JobFilters>(k: K, v: JobFilters[K]) {
    setFilters((f) => ({ ...f, [k]: v }));
  }

  async function onToggleSave(job: Job) {
    const saved = savedIds.has(job.id);
    const next = new Set(savedIds);
    if (saved) next.delete(job.id); else next.add(job.id);
    setSavedIds(next);
    try {
      await toggleSaveJob(job.id, userId, saved);
    } catch {
      setSavedIds(savedIds);
    }
  }

  function onSelect(job: Job) {
    if (typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches) setSelected(job);
    else router.push(`/career/lowongan/${job.id}`);
  }

  const activeCount = [filters.roleCategory, filters.jobType, filters.workMode, filters.industry, filters.country, filters.myJlpt]
    .filter(Boolean).length + (filters.postedWithinDays ? 1 : 0) + (filters.minSalaryIdr ? 1 : 0);

  return (
    <div>
      {/* Bar pencarian ala Indeed/JobStreet */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setFilters((f) => ({ ...f, keyword: draft.keyword, location: draft.location }));
        }}
        className="flex flex-col gap-2 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm sm:flex-row dark:border-gray-700 dark:bg-gray-900"
        role="search"
      >
        <label className="flex flex-1 items-center gap-2 px-3">
          <span aria-hidden>🔍</span>
          <span className="sr-only">Kata kunci</span>
          <input className="w-full bg-transparent py-2 text-sm outline-none" placeholder="Posisi, perusahaan, atau kata kunci (mis. interpreter, QC)"
            value={draft.keyword} onChange={(e) => setDraft((d) => ({ ...d, keyword: e.target.value }))} />
        </label>
        <label className="flex flex-1 items-center gap-2 border-gray-200 px-3 sm:border-l dark:border-gray-700">
          <span aria-hidden>📍</span>
          <span className="sr-only">Lokasi</span>
          <input className="w-full bg-transparent py-2 text-sm outline-none" placeholder="Kota, Jepang, atau Remote"
            value={draft.location} onChange={(e) => setDraft((d) => ({ ...d, location: e.target.value }))} />
        </label>
        <button type="submit" className="rounded-xl bg-orange-500 px-6 py-2 text-sm font-semibold text-white hover:bg-orange-600">Cari</button>
      </form>

      {/* Filter chip */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <FilterSelect label="Posisi" value={filters.roleCategory} options={ROLE_CATEGORIES} onChange={(v) => setFilter("roleCategory", v)} />
        <FilterSelect label="Level JLPT saya" value={filters.myJlpt}
          options={["N1", "N2", "N3", "N4", "N5"].map((l) => ({ value: l, label: `Saya ${l}` }))} onChange={(v) => setFilter("myJlpt", v)} />
        <FilterSelect label="Jenis kerja" value={filters.jobType} options={JOB_TYPES} onChange={(v) => setFilter("jobType", v)} />
        <FilterSelect label="Sistem kerja" value={filters.workMode} options={WORK_MODES} onChange={(v) => setFilter("workMode", v)} />
        <FilterSelect label="Industri" value={filters.industry} options={INDUSTRIES} onChange={(v) => setFilter("industry", v)} />
        <FilterSelect label="Negara" value={filters.country} options={COUNTRIES} onChange={(v) => setFilter("country", v)} />
        <FilterSelect label="Gaji" value={String(filters.minSalaryIdr)} options={MIN_SALARY_IDR} onChange={(v) => setFilter("minSalaryIdr", Number(v) || 0)} />
        <FilterSelect label="Tanggal posting" value={String(filters.postedWithinDays)} options={POSTED_WITHIN} onChange={(v) => setFilter("postedWithinDays", Number(v) || 0)} />
        {activeCount > 0 && (
          <button type="button" className="text-sm font-medium text-orange-600 hover:underline"
            onClick={() => setFilters((f) => ({ ...DEFAULT_FILTERS, keyword: f.keyword, location: f.location, sort: f.sort }))}>
            Reset filter ({activeCount})
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600 dark:text-gray-300">
        <p aria-live="polite">{loading && page === 0 ? "Mencari…" : `${total.toLocaleString("id-ID")} lowongan ditemukan`}</p>
        <label className="flex items-center gap-2">Urutkan
          <select className={selectCls} value={filters.sort} onChange={(e) => setFilter("sort", e.target.value as JobFilters["sort"])}>
            <option value="terbaru">Terbaru</option>
            <option value="gaji">Gaji tertinggi</option>
          </select>
        </label>
      </div>

      {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}

      {!loading && jobs.length === 0 && !error ? (
        <div className="mt-6 rounded-xl border border-dashed border-gray-300 p-10 text-center dark:border-gray-600">
          <p className="font-semibold">Belum ada lowongan yang cocok.</p>
          <p className="mt-1 text-sm text-gray-500">Coba ubah kata kunci atau filter, atau jadilah yang pertama memasang lowongan.</p>
          <Link href="/career/pasang" className="mt-4 inline-block rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600">Pasang lowongan</Link>
        </div>
      ) : (
        <div className="mt-3 grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="space-y-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} selected={selected?.id === job.id} saved={savedIds.has(job.id)} onSelect={onSelect} onToggleSave={onToggleSave} />
            ))}
            {jobs.length < total && (
              <button type="button" disabled={loading}
                onClick={() => { const p = page + 1; setPage(p); void load(filters, p); }}
                className="w-full rounded-lg border border-gray-300 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-60 dark:border-gray-600 dark:hover:bg-gray-800">
                {loading ? "Memuat…" : `Muat ${Math.min(PAGE_SIZE, total - jobs.length)} lowongan lagi`}
              </button>
            )}
          </div>
          <div className="hidden lg:block">
            <div className="sticky top-4 max-h-[calc(100vh-2rem)] overflow-y-auto">
              {selected && renderDetail(selected, savedIds.has(selected.id), onToggleSave)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
