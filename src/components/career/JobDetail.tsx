"use client";

import { useState } from "react";
import Link from "next/link";
import { PostBody } from "@/components/forum/ForumBits";
import { useUser } from "@/components/auth/useUser";
import { CONTACT_EMAIL } from "@/lib/info-situs";
import { type Job, LEVEL_BG, applyLink, catOf, formatSalary, modeLabel, postedAgo, typeLabel } from "@/lib/career";

export function CompanyAvatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-rose-500 font-black uppercase text-white ${
        size === "lg" ? "h-14 w-14 text-2xl" : "h-11 w-11 text-lg"
      }`}
    >
      {name.charAt(0)}
    </span>
  );
}

export function Chip({ children, tone = "plain" }: { children: React.ReactNode; tone?: "plain" | "brand" | "ok" }) {
  const cls =
    tone === "brand"
      ? "border-brand-500/40 bg-brand-500/10 text-brand-700 dark:text-brand-200"
      : tone === "ok"
      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
      : "border-line bg-surface-muted text-ink-muted";
  return <span className={`inline-flex h-6 items-center rounded-full border px-2.5 text-xs font-semibold ${cls}`}>{children}</span>;
}

/** Detail lowongan — dipakai di panel kanan (laptop) dan halaman detail */
export function JobDetail({ job }: { job: Job }) {
  const { user } = useUser();
  const [copied, setCopied] = useState(false);
  const cat = catOf(job.category);
  const apply = applyLink(job);
  const company = job.company;
  const expired = new Date(job.expires_at).getTime() < Date.now();
  const open = job.status === "published" && !expired;
  const mine = !!user && user.id === job.owner_id;

  const share = async () => {
    const url = `${window.location.origin}/career/posisi/${job.id}`;
    try {
      if (navigator.share) await navigator.share({ title: job.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {
      /* dibatalkan */
    }
  };

  return (
    <article>
      <div className="flex items-start gap-3">
        <CompanyAvatar name={company?.name ?? "?"} size="lg" />
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-extrabold leading-snug text-ink sm:text-2xl">{job.title}</h2>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-ink-muted">
            <span className="font-semibold text-ink">{company?.name ?? "Perusahaan"}</span>
            {company?.is_verified && <Chip tone="ok">✓ Terverifikasi</Chip>}
          </p>
          <p className="mt-0.5 text-sm text-ink-muted">📍 {job.location}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {cat && <Chip tone="brand">{cat.icon} {cat.label}</Chip>}
        <Chip>{typeLabel(job.job_type)}</Chip>
        <Chip>{modeLabel(job.work_mode)}</Chip>
        {job.jlpt_level && (
          <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-bold text-white ${LEVEL_BG[job.jlpt_level] ?? "bg-gray-500"}`}>
            JLPT {job.jlpt_level}
          </span>
        )}
      </div>

      <p className="mt-4 text-lg font-extrabold text-brand-600 dark:text-brand-300">{formatSalary(job.salary_min, job.salary_max)}</p>
      <p className="text-xs text-ink-muted">
        Diposting {postedAgo(job.created_at)} · Berlaku sampai {new Date(job.expires_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {open ? (
          <a
            href={apply.href}
            {...(apply.external ? { target: "_blank", rel: "noopener noreferrer nofollow" } : {})}
            className="flex h-12 flex-1 items-center justify-center rounded-xl bg-brand-500 px-6 font-semibold text-white transition-colors hover:bg-brand-600 sm:flex-none"
          >
            {apply.label}
          </a>
        ) : (
          <span className="flex h-12 flex-1 items-center justify-center rounded-xl bg-surface-muted px-6 font-semibold text-ink-muted sm:flex-none">
            Lowongan tidak aktif
          </span>
        )}
        <button type="button" onClick={share} className="flex h-12 items-center rounded-xl border border-line px-4 text-sm font-semibold text-ink transition-colors hover:border-brand-500">
          {copied ? "✓ Link tersalin" : "↗ Bagikan"}
        </button>
        {mine && (
          <Link href={`/career/edit/${job.id}`} className="flex h-12 items-center rounded-xl border border-brand-500/50 px-4 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-500/10 dark:text-brand-300">
            ✏️ Edit lowongan
          </Link>
        )}
      </div>

      {open && apply.external && apply.host && (
        <p className="mt-2 text-xs text-ink-muted">
          🔗 Anda akan diarahkan ke <b className="text-ink">{apply.host}</b>. Pastikan alamat situs sesuai sebelum mengisi data.
        </p>
      )}

      <section className="mt-6">
        <h3 className="mb-2 text-base font-bold text-ink">Deskripsi Pekerjaan</h3>
        <PostBody text={job.description} />
      </section>

      {job.requirements && (
        <section className="mt-6">
          <h3 className="mb-2 text-base font-bold text-ink">Persyaratan</h3>
          <PostBody text={job.requirements} />
        </section>
      )}

      {company?.description && (
        <section className="mt-6 rounded-xl bg-surface-muted p-4">
          <h3 className="mb-1 text-base font-bold text-ink">Tentang {company.name}</h3>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">{company.description}</p>
          {company.website && (
            <a href={company.website} target="_blank" rel="noopener noreferrer nofollow" className="mt-2 inline-block break-all text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">
              🌐 {company.website.replace(/^https:\/\//, "")}
            </a>
          )}
        </section>
      )}

      <div className="mt-6 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
        ⚠️ <b>Waspada penipuan.</b> Lowongan resmi tidak meminta biaya pendaftaran, pelatihan, atau transfer uang dari pelamar.
        Curiga dengan lowongan ini?{" "}
        <a className="font-semibold underline" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Laporan lowongan ${job.id}`)}`}>
          Laporkan lowongan
        </a>
        .
      </div>
    </article>
  );
}
