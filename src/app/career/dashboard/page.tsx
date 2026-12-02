"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import type { Application, ApplicationStatus, CareerProfile, Job } from "@/lib/career/types";
import { APPLICATION_STATUSES, labelOf } from "@/lib/career/constants";
import { formatDate, timeAgo } from "@/lib/career/format";
import {
  deleteJob, getAllJobsForAdmin, getApplicantsForMyJobs, getMyApplications, getMyJobs, getSavedJobs,
  setApplicationStatus, setJobStatus, updateMyProfile, withdrawApplication, type ApplicationWithJob,
} from "@/lib/career/api";
import { useCareerAuth } from "@/components/career/useCareerAuth";
import { AuthGate } from "@/components/career/AuthGate";
import { CareerNav } from "@/components/career/CareerNav";
import { Tag } from "@/components/career/JobBadges";

type TabKey = "lowongan" | "pelamar" | "lamaran" | "tersimpan" | "profil" | "moderasi";

export default function DashboardPage() {
  const auth = useCareerAuth();
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Dashboard Saya</h1>
      <CareerNav auth={auth} />
      <AuthGate auth={auth} nextPath="/career/dashboard">
        {(user, profile) => <Dashboard user={user} profile={profile} onProfileSaved={auth.refreshProfile} />}
      </AuthGate>
    </>
  );
}

function Dashboard({ user, profile, onProfileSaved }: { user: User; profile: CareerProfile | null; onProfileSaved: () => Promise<void> }) {
  const [tab, setTab] = useState<TabKey>(profile?.account_type === "perusahaan" ? "lowongan" : "lamaran");
  const tabs: { key: TabKey; label: string }[] = [
    { key: "lowongan", label: "Lowongan saya" },
    { key: "pelamar", label: "Pelamar" },
    { key: "lamaran", label: "Lamaran saya" },
    { key: "tersimpan", label: "Tersimpan" },
    { key: "profil", label: "Profil" },
    ...(profile?.is_admin ? [{ key: "moderasi" as TabKey, label: "Moderasi (admin)" }] : []),
  ];
  return (
    <div>
      <div className="mb-4 flex gap-1 overflow-x-auto" role="tablist">
        {tabs.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium ${tab === t.key ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900" : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"}`}>
            {t.label}
          </button>
        ))}
      </div>
      {tab === "lowongan" && <MyJobs userId={user.id} />}
      {tab === "pelamar" && <Applicants userId={user.id} />}
      {tab === "lamaran" && <MyApplications userId={user.id} />}
      {tab === "tersimpan" && <SavedJobs />}
      {tab === "profil" && <ProfileForm user={user} profile={profile} onSaved={onProfileSaved} />}
      {tab === "moderasi" && profile?.is_admin && <Moderation />}
    </div>
  );
}

function useLoad<T>(fn: () => Promise<T>, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try { setData(await fn()); } catch (e) { setError(e instanceof Error ? e.message : "Gagal memuat."); }
    finally { setLoading(false); }
  }, [fn]);
  useEffect(() => { void reload(); }, [reload]);
  return { data, loading, error, reload, setData };
}

function State({ loading, error, empty, emptyText }: { loading: boolean; error: string; empty: boolean; emptyText: React.ReactNode }) {
  if (loading) return <p className="text-sm text-gray-500" role="status">Memuat…</p>;
  if (error) return <p className="text-sm text-red-600" role="alert">{error}</p>;
  if (empty) return <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500 dark:border-gray-600">{emptyText}</div>;
  return null;
}

const rowCls = "rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900";
const smallBtn = "rounded-md border border-gray-300 px-3 py-1 text-xs font-medium hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800";

function statusTag(status: Job["status"]) {
  if (status === "aktif") return <Tag tone="green">Aktif</Tag>;
  if (status === "ditutup") return <Tag>Ditutup</Tag>;
  return <Tag tone="red">Disembunyikan admin</Tag>;
}

// ---------- Lowongan saya ----------
function MyJobs({ userId }: { userId: string }) {
  const fetcher = useCallback(async () => {
    const jobs = await getMyJobs(userId);
    const apps = await getApplicantsForMyJobs(jobs.map((j) => j.id));
    const counts: Record<string, number> = {};
    apps.forEach((a) => { counts[a.job_id] = (counts[a.job_id] ?? 0) + 1; });
    return { jobs, counts };
  }, [userId]);
  const { data, loading, error, reload } = useLoad(fetcher, { jobs: [] as Job[], counts: {} as Record<string, number> });

  async function act(fn: () => Promise<void>) {
    try { await fn(); await reload(); } catch (e) { alert(e instanceof Error ? e.message : "Gagal."); }
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Link href="/career/pasang" className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600">+ Pasang lowongan</Link>
      </div>
      <State loading={loading} error={error} empty={data.jobs.length === 0} emptyText="Anda belum memasang lowongan." />
      {!loading && data.jobs.map((j) => (
        <div key={j.id} className={rowCls}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <Link href={`/career/lowongan/${j.id}`} className="font-semibold hover:underline">{j.title}</Link>
              <p className="text-sm text-gray-500">{j.company_name} · diposting {timeAgo(j.created_at)}{j.deadline ? ` · batas ${formatDate(j.deadline)}` : ""}</p>
            </div>
            <div className="flex items-center gap-2">
              {statusTag(j.status)}
              <Tag tone="blue">{data.counts[j.id] ?? 0} pelamar</Tag>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href={`/career/lowongan/${j.id}/edit`} className={smallBtn}>Edit</Link>
            {j.status === "aktif" && <button type="button" className={smallBtn} onClick={() => void act(() => setJobStatus(j.id, "ditutup"))}>Tutup lowongan</button>}
            {j.status === "ditutup" && <button type="button" className={smallBtn} onClick={() => void act(() => setJobStatus(j.id, "aktif"))}>Buka kembali</button>}
            <button type="button" className={`${smallBtn} text-red-600`}
              onClick={() => { if (confirm(`Hapus lowongan "${j.title}"? Semua lamaran ikut terhapus.`)) void act(() => deleteJob(j.id)); }}>
              Hapus
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- Pelamar ----------
function Applicants({ userId }: { userId: string }) {
  const fetcher = useCallback(async () => {
    const jobs = await getMyJobs(userId);
    const apps = await getApplicantsForMyJobs(jobs.map((j) => j.id));
    return { jobs, apps };
  }, [userId]);
  const { data, loading, error, setData } = useLoad(fetcher, { jobs: [] as Job[], apps: [] as Application[] });
  const [jobFilter, setJobFilter] = useState("");
  const titles = useMemo(() => Object.fromEntries(data.jobs.map((j) => [j.id, j.title])), [data.jobs]);
  const list = jobFilter ? data.apps.filter((a) => a.job_id === jobFilter) : data.apps;

  async function changeStatus(a: Application, status: ApplicationStatus) {
    try {
      await setApplicationStatus(a.id, status);
      setData({ ...data, apps: data.apps.map((x) => (x.id === a.id ? { ...x, status } : x)) });
    } catch (e) { alert(e instanceof Error ? e.message : "Gagal."); }
  }

  return (
    <div className="space-y-3">
      {data.jobs.length > 0 && (
        <select aria-label="Filter lowongan" className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800" value={jobFilter} onChange={(e) => setJobFilter(e.target.value)}>
          <option value="">Semua lowongan ({data.apps.length} pelamar)</option>
          {data.jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
        </select>
      )}
      <State loading={loading} error={error} empty={list.length === 0} emptyText="Belum ada pelamar. Pelamar dari metode 'Lamar cepat' akan muncul di sini." />
      {!loading && list.map((a) => (
        <div key={a.id} className={rowCls}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-semibold">{a.full_name} {a.jlpt_level && <Tag tone="orange">{a.jlpt_level === "belum" ? "Belum JLPT" : `JLPT ${a.jlpt_level}`}</Tag>}</p>
              <p className="text-sm text-gray-500">Melamar: {titles[a.job_id] ?? "-"} · {timeAgo(a.created_at)}</p>
              <p className="mt-1 text-sm">
                <a href={`mailto:${a.email}`} className="text-orange-600 hover:underline">{a.email}</a>
                {a.phone && <> · <a href={`https://wa.me/${a.phone.replace(/[^\d]/g, "").replace(/^0/, "62")}`} target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline">{a.phone}</a></>}
                {a.cv_url && <> · <a href={a.cv_url} target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline">Lihat CV ↗</a></>}
              </p>
            </div>
            <label className="text-xs">Status
              <select className="ml-2 rounded-md border border-gray-300 bg-white px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-800" value={a.status}
                onChange={(e) => void changeStatus(a, e.target.value as ApplicationStatus)}>
                {APPLICATION_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </label>
          </div>
          {a.cover_letter && <p className="mt-2 whitespace-pre-line rounded-lg bg-gray-50 p-3 text-sm dark:bg-gray-800">{a.cover_letter}</p>}
        </div>
      ))}
    </div>
  );
}

// ---------- Lamaran saya ----------
function MyApplications({ userId }: { userId: string }) {
  const fetcher = useCallback(() => getMyApplications(userId), [userId]);
  const { data, loading, error, reload } = useLoad<ApplicationWithJob[]>(fetcher, []);
  return (
    <div className="space-y-3">
      <State loading={loading} error={error} empty={data.length === 0}
        emptyText={<>Anda belum melamar lowongan. <Link href="/career" className="text-orange-600 hover:underline">Cari lowongan</Link></>} />
      {!loading && data.map((a) => (
        <div key={a.id} className={`${rowCls} flex flex-wrap items-center justify-between gap-2`}>
          <div>
            {a.career_jobs ? (
              <Link href={`/career/lowongan/${a.job_id}`} className="font-semibold hover:underline">{a.career_jobs.title}</Link>
            ) : <span className="font-semibold">Lowongan tidak tersedia</span>}
            <p className="text-sm text-gray-500">{a.career_jobs?.company_name} · dikirim {timeAgo(a.created_at)}</p>
          </div>
          <div className="flex items-center gap-2">
            <Tag tone={a.status === "diterima" ? "green" : a.status === "ditolak" ? "red" : a.status === "wawancara" ? "orange" : "blue"}>
              {labelOf(APPLICATION_STATUSES, a.status)}
            </Tag>
            {a.status === "dikirim" && (
              <button type="button" className={smallBtn}
                onClick={async () => { if (confirm("Tarik lamaran ini?")) { await withdrawApplication(a.id).catch(() => undefined); await reload(); } }}>
                Tarik
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- Tersimpan ----------
function SavedJobs() {
  const { data, loading, error } = useLoad<Job[]>(getSavedJobs, []);
  return (
    <div className="space-y-3">
      <State loading={loading} error={error} empty={data.length === 0} emptyText="Belum ada lowongan tersimpan. Klik ♡ pada lowongan untuk menyimpannya." />
      {!loading && data.map((j) => (
        <div key={j.id} className={`${rowCls} flex flex-wrap items-center justify-between gap-2`}>
          <div>
            <Link href={`/career/lowongan/${j.id}`} className="font-semibold hover:underline">{j.title}</Link>
            <p className="text-sm text-gray-500">{j.company_name} · {j.city || j.country}</p>
          </div>
          {statusTag(j.status)}
        </div>
      ))}
    </div>
  );
}

// ---------- Profil ----------
function ProfileForm({ user, profile, onSaved }: { user: User; profile: CareerProfile | null; onSaved: () => Promise<void> }) {
  const [f, setF] = useState({
    full_name: profile?.full_name ?? "",
    account_type: profile?.account_type ?? "kandidat",
    company_name: profile?.company_name ?? "",
    headline: profile?.headline ?? "",
    jlpt_level: profile?.jlpt_level ?? "",
    phone: profile?.phone ?? "",
    cv_url: profile?.cv_url ?? "",
  });
  const [msg, setMsg] = useState("");
  const input = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-800";
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((p) => ({ ...p, [k]: e.target.value }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    if (f.cv_url && !/^https?:\/\//i.test(f.cv_url)) return setMsg("Link CV harus diawali http:// atau https://");
    try {
      await updateMyProfile(user.id, {
        full_name: f.full_name.trim(),
        account_type: f.account_type as CareerProfile["account_type"],
        company_name: f.company_name.trim() || null,
        headline: f.headline.trim() || null,
        jlpt_level: (f.jlpt_level || null) as CareerProfile["jlpt_level"],
        phone: f.phone.trim() || null,
        cv_url: f.cv_url.trim() || null,
      });
      await onSaved();
      setMsg("✓ Profil disimpan. Data ini otomatis terisi saat Anda melamar.");
    } catch (err) { setMsg(err instanceof Error ? err.message : "Gagal menyimpan."); }
  }

  return (
    <form onSubmit={save} className={`${rowCls} grid max-w-2xl gap-3 sm:grid-cols-2`}>
      <p className="text-sm text-gray-500 sm:col-span-2">Email: {user.email}</p>
      <label className="text-sm font-medium">Nama lengkap<input className={input} value={f.full_name} onChange={set("full_name")} /></label>
      <label className="text-sm font-medium">Jenis akun
        <select className={input} value={f.account_type} onChange={set("account_type")}>
          <option value="kandidat">Pencari kerja</option>
          <option value="perusahaan">Perusahaan / HR</option>
        </select>
      </label>
      <label className="text-sm font-medium">Nama perusahaan<input className={input} value={f.company_name} onChange={set("company_name")} /></label>
      <label className="text-sm font-medium">Level JLPT
        <select className={input} value={f.jlpt_level} onChange={set("jlpt_level")}>
          <option value="">-</option>
          {["N1", "N2", "N3", "N4", "N5"].map((l) => <option key={l} value={l}>{l}</option>)}
          <option value="belum">Belum punya</option>
        </select>
      </label>
      <label className="text-sm font-medium sm:col-span-2">Headline<input className={input} value={f.headline} onChange={set("headline")} placeholder="mis. Interpreter manufaktur 3 tahun, JLPT N2" /></label>
      <label className="text-sm font-medium">No. HP / WhatsApp<input className={input} value={f.phone} onChange={set("phone")} /></label>
      <label className="text-sm font-medium">Link CV<input className={input} value={f.cv_url} onChange={set("cv_url")} placeholder="https://…" /></label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" className="rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600">Simpan profil</button>
        {msg && <span className="text-sm" role="status">{msg}</span>}
      </div>
    </form>
  );
}

// ---------- Moderasi admin ----------
function Moderation() {
  const { data, loading, error, reload } = useLoad<Job[]>(getAllJobsForAdmin, []);
  async function act(fn: () => Promise<void>) {
    try { await fn(); await reload(); } catch (e) { alert(e instanceof Error ? e.message : "Gagal."); }
  }
  return (
    <div className="space-y-3">
      <p className="text-sm text-gray-500">Sembunyikan lowongan yang mencurigakan (meminta biaya, data palsu, spam). Lowongan tersembunyi hanya terlihat oleh pemasang dan admin.</p>
      <State loading={loading} error={error} empty={data.length === 0} emptyText="Belum ada lowongan." />
      {!loading && data.map((j) => (
        <div key={j.id} className={`${rowCls} flex flex-wrap items-center justify-between gap-2`}>
          <div>
            <Link href={`/career/lowongan/${j.id}`} className="font-semibold hover:underline">{j.title}</Link>
            <p className="text-sm text-gray-500">{j.company_name} · {timeAgo(j.created_at)}</p>
          </div>
          <div className="flex items-center gap-2">
            {statusTag(j.status)}
            {j.status === "disembunyikan"
              ? <button type="button" className={smallBtn} onClick={() => void act(() => setJobStatus(j.id, "aktif"))}>Tampilkan</button>
              : <button type="button" className={`${smallBtn} text-red-600`} onClick={() => void act(() => setJobStatus(j.id, "disembunyikan"))}>Sembunyikan</button>}
            <button type="button" className={`${smallBtn} text-red-600`} onClick={() => { if (confirm("Hapus permanen?")) void act(() => deleteJob(j.id)); }}>Hapus</button>
          </div>
        </div>
      ))}
    </div>
  );
}
