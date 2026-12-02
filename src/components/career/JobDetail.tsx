"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import type { Application, CareerProfile, Job } from "@/lib/career/types";
import {
  APPLICATION_STATUSES, INDUSTRIES, JLPT_REQUIREMENTS, ROLE_CATEGORIES, labelOf,
} from "@/lib/career/constants";
import { formatDate, formatSalary, isExpired, locationText, timeAgo } from "@/lib/career/format";
import { applyToJob, getMyApplicationForJob } from "@/lib/career/api";
import { JobBadges, Tag } from "./JobBadges";
import { ShareJobButton } from "./ShareJobButton";

interface Props {
  job: Job;
  user: User;
  profile: CareerProfile | null;
  saved: boolean;
  onToggleSave: (job: Job) => void;
  /** true = ditampilkan di panel kanan halaman pencarian */
  compact?: boolean;
}

function Section({ title, text }: { title: string; text: string }) {
  if (!text.trim()) return null;
  return (
    <section className="mt-5">
      <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-gray-500">{title}</h3>
      <div className="whitespace-pre-line text-sm leading-relaxed text-gray-800 dark:text-gray-200">{text}</div>
    </section>
  );
}

export function JobDetail({ job, user, profile, saved, onToggleSave, compact }: Props) {
  const [myApp, setMyApp] = useState<Application | null>(null);
  const [showForm, setShowForm] = useState(false);
  const isOwner = job.posted_by === user.id;
  const salary = formatSalary(job);
  const expired = isExpired(job.deadline);
  const closed = job.status !== "aktif" || expired;

  useEffect(() => {
    let active = true;
    setShowForm(false);
    setMyApp(null);
    if (job.apply_method === "platform" && !isOwner) {
      getMyApplicationForJob(job.id, user.id).then((a) => active && setMyApp(a)).catch(() => undefined);
    }
    return () => {
      active = false;
    };
  }, [job.id, job.apply_method, isOwner, user.id]);

  let applyArea: React.ReactNode;
  if (isOwner) {
    applyArea = (
      <Link href={`/career/lowongan/${job.id}/edit`} className="rounded-lg bg-gray-900 px-5 py-2 text-sm font-semibold text-white hover:bg-gray-700 dark:bg-white dark:text-gray-900">
        Edit lowongan saya
      </Link>
    );
  } else if (closed) {
    applyArea = <span className="rounded-lg bg-gray-200 px-5 py-2 text-sm font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300">Lowongan sudah ditutup</span>;
  } else if (job.apply_method === "platform") {
    applyArea = myApp ? (
      <span className="rounded-lg bg-green-100 px-5 py-2 text-sm font-semibold text-green-700 dark:bg-green-900/40 dark:text-green-200">
        ✓ Sudah melamar · {labelOf(APPLICATION_STATUSES, myApp.status)}
      </span>
    ) : (
      <button type="button" onClick={() => setShowForm(true)} className="rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600">
        Lamar sekarang
      </button>
    );
  } else if (job.apply_method === "email" && job.apply_contact) {
    applyArea = (
      <a href={`mailto:${job.apply_contact}?subject=${encodeURIComponent(`Lamaran: ${job.title}`)}`} className="rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600">
        Lamar via email
      </a>
    );
  } else if (job.apply_contact) {
    applyArea = (
      <a href={job.apply_contact} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600">
        Lamar di situs perusahaan ↗
      </a>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-900">
      <div className="border-b border-gray-200 pb-4 dark:border-gray-700">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
          {compact ? (
            <Link href={`/career/lowongan/${job.id}`} className="hover:underline">{job.title}</Link>
          ) : (
            job.title
          )}
        </h2>
        <p className="mt-1 text-gray-800 dark:text-gray-200">{job.company_name}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{locationText(job)}</p>
        {salary && <p className="mt-1 font-semibold text-gray-900 dark:text-gray-100">{salary}</p>}
        <div className="mt-3"><JobBadges job={job} /></div>
        {job.status === "disembunyikan" && <p className="mt-2"><Tag tone="red">Disembunyikan oleh admin</Tag></p>}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {applyArea}
          <button
            type="button"
            onClick={() => onToggleSave(job)}
            aria-pressed={saved}
            className={`rounded-lg border px-4 py-2 text-sm font-medium ${saved ? "border-orange-500 text-orange-600" : "border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-200"} hover:bg-orange-50 dark:hover:bg-gray-800`}
          >
            {saved ? "♥ Tersimpan" : "♡ Simpan"}
          </button>
          <ShareJobButton jobId={job.id} title={job.title} company={job.company_name} />
        </div>
      </div>

      {showForm && (
        <ApplyForm
          job={job}
          user={user}
          profile={profile}
          onDone={(a) => {
            setMyApp(a);
            setShowForm(false);
          }}
          onCancel={() => setShowForm(false)}
        />
      )}

      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div><dt className="text-gray-500">Posisi</dt><dd className="font-medium">{labelOf(ROLE_CATEGORIES, job.role_category)}</dd></div>
        <div><dt className="text-gray-500">Industri</dt><dd className="font-medium">{labelOf(INDUSTRIES, job.industry)}</dd></div>
        <div><dt className="text-gray-500">JLPT minimal</dt><dd className="font-medium">{labelOf(JLPT_REQUIREMENTS, job.jlpt_min)}</dd></div>
        <div><dt className="text-gray-500">Batas lamaran</dt><dd className="font-medium">{formatDate(job.deadline)}</dd></div>
      </dl>

      <Section title="Deskripsi pekerjaan" text={job.description} />
      <Section title="Kualifikasi" text={job.requirements} />
      <Section title="Benefit" text={job.benefits} />

      <p className="mt-6 text-xs text-gray-400">
        Diposting {timeAgo(job.created_at)} · Lowongan dipasang oleh pengguna. Waspadai penipuan: jangan pernah membayar
        biaya apa pun untuk melamar.
      </p>
    </div>
  );
}

function ApplyForm({ job, user, profile, onDone, onCancel }: {
  job: Job; user: User; profile: CareerProfile | null;
  onDone: (a: Application) => void; onCancel: () => void;
}) {
  const [form, setForm] = useState({
    full_name: profile?.full_name ?? "",
    email: user.email ?? "",
    phone: profile?.phone ?? "",
    jlpt_level: profile?.jlpt_level ?? "",
    cv_url: profile?.cv_url ?? "",
    cover_letter: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.full_name.trim().length < 2) return setError("Nama lengkap wajib diisi.");
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError("Format email tidak valid.");
    if (form.cv_url && !/^https?:\/\//i.test(form.cv_url)) return setError("Link CV harus diawali http:// atau https://");
    setBusy(true);
    try {
      await applyToJob(job.id, user.id, form);
      const now = new Date().toISOString();
      onDone({ id: "", job_id: job.id, applicant_id: user.id, ...form, status: "dikirim", created_at: now });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim lamaran.");
    } finally {
      setBusy(false);
    }
  }

  const input = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-800";

  return (
    <form onSubmit={submit} className="mt-4 rounded-xl border border-orange-200 bg-orange-50/60 p-4 dark:border-orange-900 dark:bg-orange-950/30">
      <h3 className="font-bold">Lamar: {job.title}</h3>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Nama lengkap *<input className={input} value={form.full_name} onChange={set("full_name")} required /></label>
        <label className="text-sm">Email *<input type="email" className={input} value={form.email} onChange={set("email")} required /></label>
        <label className="text-sm">No. HP / WhatsApp<input className={input} value={form.phone} onChange={set("phone")} /></label>
        <label className="text-sm">Level JLPT Anda
          <select className={input} value={form.jlpt_level} onChange={set("jlpt_level")}>
            <option value="">Pilih</option>
            {["N1", "N2", "N3", "N4", "N5"].map((l) => <option key={l} value={l}>{l}</option>)}
            <option value="belum">Belum punya sertifikat</option>
          </select>
        </label>
        <label className="text-sm sm:col-span-2">Link CV (Google Drive/OneDrive, akses "siapa saja yang punya link")
          <input className={input} value={form.cv_url} onChange={set("cv_url")} placeholder="https://…" />
        </label>
        <label className="text-sm sm:col-span-2">Pesan untuk perekrut
          <textarea className={`${input} min-h-[110px]`} value={form.cover_letter} onChange={set("cover_letter")} maxLength={3000}
            placeholder="Perkenalkan diri, pengalaman menerjemahkan/interpreter, dan bidang industri yang dikuasai." />
        </label>
      </div>
      {error && <p className="mt-2 text-sm text-red-600" role="alert">{error}</p>}
      <div className="mt-3 flex gap-2">
        <button type="submit" disabled={busy} className="rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60">
          {busy ? "Mengirim…" : "Kirim lamaran"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">Batal</button>
      </div>
    </form>
  );
}
