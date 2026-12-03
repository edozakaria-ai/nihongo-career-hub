"use client";

import { type Job, LEVEL_BG, applyLink, catOf, formatSalary, modeLabel, postedAgo, typeLabel } from "@/lib/career";
import { Chip, CompanyAvatar } from "./JobDetail";

const excerpt = (text: string | null, max: number) => {
  if (!text) return "";
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 40 ? cut.lastIndexOf(" ") : max)}…`;
};

/** Pratinjau ringkas yang muncul saat kursor diarahkan ke kartu lowongan */
export function JobPreview({ job }: { job: Job }) {
  const cat = catOf(job.category);
  const apply = applyLink(job);
  return (
    <div>
      <div className="flex items-start gap-3">
        <CompanyAvatar name={job.company?.name ?? "?"} />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-base font-extrabold leading-snug text-ink">{job.title}</p>
          <p className="mt-0.5 truncate text-sm text-ink-muted">
            <span className="font-semibold text-ink">{job.company?.name}</span> · {job.location}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {cat && <Chip tone="brand">{cat.icon} {cat.label}</Chip>}
        <Chip>{typeLabel(job.job_type)}</Chip>
        <Chip>{modeLabel(job.work_mode)}</Chip>
        {job.jlpt_level && (
          <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-bold text-white ${LEVEL_BG[job.jlpt_level] ?? "bg-gray-500"}`}>
            JLPT {job.jlpt_level}
          </span>
        )}
        {job.company?.is_verified && <Chip tone="ok">✓ Terverifikasi</Chip>}
      </div>

      <p className="mt-3 font-extrabold text-brand-600 dark:text-brand-300">{formatSalary(job.salary_min, job.salary_max)}</p>
      <p className="text-xs text-ink-muted">Diposting {postedAgo(job.created_at)}</p>

      <p className="mt-3 text-sm leading-relaxed text-ink-muted">{excerpt(job.description, 360)}</p>

      {job.requirements && (
        <>
          <p className="mt-3 text-xs font-bold uppercase tracking-wide text-ink">Persyaratan</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">{excerpt(job.requirements, 200)}</p>
        </>
      )}

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3 text-xs">
        <span className="min-w-0 truncate text-ink-muted">
          {apply.external ? `🔗 Melamar via ${apply.host}` : "✉️ Melamar via email"}
        </span>
        <span className="shrink-0 font-semibold text-brand-600 dark:text-brand-300">Klik untuk membuka →</span>
      </div>
    </div>
  );
}
