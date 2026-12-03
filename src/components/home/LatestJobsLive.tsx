"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";
import { JOB_SELECT, LEVEL_BG, type Job, catOf, formatSalary, modeLabel, postedAgo, typeLabel } from "@/lib/career";
import { Chip, CompanyAvatar } from "@/components/career/JobDetail";

/** Lowongan terbaru di Beranda — data asli dari perusahaan (bukan contoh/fiktif) */
export function LatestJobsLive() {
  const [jobs, setJobs] = useState<Job[] | null>(null);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setJobs([]);
      return;
    }
    sb.from("jobs")
      .select(JOB_SELECT)
      .eq("status", "published")
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(3)
      .then(({ data }) => setJobs((data as unknown as Job[]) ?? []));
  }, []);

  return (
    <section>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-2xl font-extrabold text-ink">
          Lowongan Terbaru <span lang="ja" className="font-jp text-base font-medium text-brand-600 dark:text-brand-300">求人</span>
        </h2>
        <Link href="/career" className="shrink-0 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">Lihat semua →</Link>
      </div>

      {jobs === null && (
        <div className="mt-4 grid gap-3">
          {[0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl border border-line bg-surface-muted" />)}
        </div>
      )}

      {jobs && jobs.length === 0 && (
        <div className="mt-4 rounded-2xl border border-dashed border-line p-8 text-center">
          <div className="text-4xl">🏢</div>
          <p className="mt-2 font-semibold text-ink">Belum ada lowongan</p>
          <p className="mt-1 text-sm text-ink-muted">Perusahaan Anda butuh karyawan berbahasa Jepang? Pasang lowongan gratis.</p>
          <Link href="/career/pasang-lowongan" className="mx-auto mt-4 flex h-11 w-fit items-center rounded-xl bg-brand-500 px-5 text-sm font-semibold text-white hover:bg-brand-600">＋ Pasang Lowongan</Link>
        </div>
      )}

      {jobs && jobs.length > 0 && (
        <ul className="mt-4 grid gap-3">
          {jobs.map((j) => {
            const cat = catOf(j.category);
            return (
              <li key={j.id}>
                <Link href={`/career/posisi/${j.id}`} className="block rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-brand-500/60">
                  <div className="flex items-start gap-3">
                    <CompanyAvatar name={j.company?.name ?? "?"} />
                    <div className="min-w-0 flex-1">
                      <h3 className="line-clamp-2 font-bold text-ink">{j.title}</h3>
                      <p className="truncate text-sm text-ink-muted">{j.company?.name} · {j.location}</p>
                    </div>
                    {j.jlpt_level && <span className={`shrink-0 rounded-md px-2 py-1 text-xs font-bold text-white ${LEVEL_BG[j.jlpt_level] ?? "bg-gray-500"}`}>{j.jlpt_level}</span>}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {cat && <Chip tone="brand">{cat.label}</Chip>}
                    <Chip>{typeLabel(j.job_type)}</Chip>
                    <Chip>{modeLabel(j.work_mode)}</Chip>
                    {j.company?.is_verified && <Chip tone="ok">✓ Terverifikasi</Chip>}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-brand-600 dark:text-brand-300">{formatSalary(j.salary_min, j.salary_max)}</span>
                    <span className="shrink-0 text-xs text-ink-muted">{postedAgo(j.created_at)}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
