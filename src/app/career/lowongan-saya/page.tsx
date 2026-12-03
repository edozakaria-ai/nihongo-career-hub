"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import { useUser } from "@/components/auth/useUser";
import { forumError } from "@/lib/forum";
import { JOB_SELECT, STATUS_INFO, type Job, formatSalary, postedAgo } from "@/lib/career";
import { ApplyDomainsAdmin } from "@/components/career/ApplyDomainsAdmin";

export default function MyJobsPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [jobs, setJobs] = useState<Job[] | null>(null);
  const [pending, setPending] = useState<Job[]>([]);
  const [staff, setStaff] = useState(false);
  const [err, setErr] = useState("");
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/career/lowongan-saya");
  }, [loading, user, router]);

  const load = useCallback(async () => {
    const sb = getSupabase();
    if (!sb || !user) return;
    const [{ data: mine, error }, { data: prof }] = await Promise.all([
      sb.from("jobs").select(JOB_SELECT).eq("owner_id", user.id).order("created_at", { ascending: false }),
      sb.from("profiles").select("role").eq("id", user.id).single(),
    ]);
    if (error) setErr(forumError(error.message));
    setJobs((mine as unknown as Job[]) ?? []);
    const isStaff = prof?.role === "admin" || prof?.role === "moderator";
    setStaff(isStaff);
    if (isStaff) {
      const { data } = await sb.from("jobs").select(JOB_SELECT).eq("status", "pending").order("created_at");
      setPending((data as unknown as Job[]) ?? []);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (id: string, fn: () => PromiseLike<{ error: { message: string } | null }>) => {
    setBusyId(id);
    setErr("");
    const { error } = await fn();
    setBusyId("");
    if (error) return setErr(forumError(error.message));
    await load();
  };

  const setStatus = (id: string, s: "open" | "closed") => run(id, () => getSupabase()!.rpc("set_job_status", { p_id: id, p_status: s }));
  const remove = (id: string) => {
    if (!confirm("Hapus lowongan ini secara permanen?")) return;
    run(id, () => getSupabase()!.from("jobs").delete().eq("id", id));
  };
  const approve = (id: string, verify: boolean) =>
    run(id, () => getSupabase()!.rpc("review_job", { p_id: id, p_status: "published", p_reason: null, p_verify: verify }));
  const reject = (id: string) => {
    const reason = prompt("Alasan penolakan (akan terlihat oleh pemilik):", "Informasi lowongan kurang jelas");
    if (reason === null) return;
    run(id, () => getSupabase()!.rpc("review_job", { p_id: id, p_status: "removed", p_reason: reason || "Ditolak admin", p_verify: false }));
  };

  if (loading || !user || jobs === null) {
    return (
      <main className="container max-w-3xl py-10">
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface-muted" />
      </main>
    );
  }

  const btn = "flex h-9 items-center rounded-lg border border-line px-3 text-sm font-semibold text-ink hover:border-brand-500 disabled:opacity-50";

  return (
    <main className="container max-w-3xl py-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-ink">Lowongan Saya</h1>
        <Link href="/career/pasang-lowongan" className="flex h-11 items-center rounded-xl bg-brand-500 px-5 font-semibold text-white hover:bg-brand-600">＋ Pasang Lowongan</Link>
      </div>

      {err && <p role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">{err}</p>}

      {staff && (
        <section className="mt-6 rounded-2xl border border-amber-500/40 bg-amber-500/5 p-4">
          <h2 className="text-lg font-bold text-ink">🛡️ Antrean persetujuan ({pending.length})</h2>
          {pending.length === 0 ? (
            <p className="mt-1 text-sm text-ink-muted">Tidak ada lowongan yang menunggu.</p>
          ) : (
            <ul className="mt-3 grid gap-3">
              {pending.map((j) => (
                <li key={j.id} className="rounded-xl border border-line bg-surface p-3">
                  <Link href={`/career/posisi/${j.id}`} className="font-bold text-ink hover:underline">{j.title}</Link>
                  <p className="text-sm text-ink-muted">{j.company?.name} · {j.location} · {postedAgo(j.created_at)}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-ink-muted">{j.description}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" disabled={busyId === j.id} onClick={() => approve(j.id, false)} className="h-9 rounded-lg bg-emerald-500 px-3 text-sm font-semibold text-white disabled:opacity-50">✓ Setujui</button>
                    <button type="button" disabled={busyId === j.id} onClick={() => approve(j.id, true)} className="h-9 rounded-lg border border-emerald-500 px-3 text-sm font-semibold text-emerald-700 disabled:opacity-50 dark:text-emerald-300">✓ Setujui & verifikasi perusahaan</button>
                    <button type="button" disabled={busyId === j.id} onClick={() => reject(j.id)} className="h-9 rounded-lg border border-red-500/50 px-3 text-sm font-semibold text-red-600 disabled:opacity-50 dark:text-red-300">✕ Tolak</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {jobs.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line p-10 text-center">
          <div className="text-4xl">🏢</div>
          <p className="mt-2 font-semibold text-ink">Belum ada lowongan</p>
          <p className="text-sm text-ink-muted">Pasang lowongan pertama Anda — gratis.</p>
        </div>
      ) : (
        <ul className="mt-6 grid gap-3">
          {jobs.map((j) => {
            const st = STATUS_INFO[j.status];
            const expired = new Date(j.expires_at).getTime() < Date.now();
            return (
              <li key={j.id} className="rounded-2xl border border-line bg-surface p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${st.cls}`}>{st.label}</span>
                  {expired && j.status === "published" && <span className="rounded-full bg-slate-500/15 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:text-slate-300">Kedaluwarsa</span>}
                </div>
                <Link href={`/career/posisi/${j.id}`} className="mt-2 block text-lg font-bold text-ink hover:underline">{j.title}</Link>
                <p className="text-sm text-ink-muted">{j.location} · {formatSalary(j.salary_min, j.salary_max)}</p>
                <p className="mt-1 text-xs text-ink-muted">
                  Diposting {postedAgo(j.created_at)} · berlaku sampai {new Date(j.expires_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                </p>
                {j.status_reason && (j.status === "removed" || j.status === "closed") && <p className="mt-2 text-sm text-amber-700 dark:text-amber-300">ℹ️ {j.status_reason}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  {j.status !== "removed" && <Link href={`/career/edit/${j.id}`} className={`${btn} !border-brand-500/50 text-brand-600 dark:text-brand-300`}>✏️ Edit</Link>}
                  {j.status === "closed" && <button type="button" disabled={busyId === j.id} onClick={() => setStatus(j.id, "open")} className={btn}>↻ Buka kembali</button>}
                  {(j.status === "published" || j.status === "pending") && <button type="button" disabled={busyId === j.id} onClick={() => setStatus(j.id, "closed")} className={btn}>🔒 Tutup</button>}
                  <button type="button" disabled={busyId === j.id} onClick={() => remove(j.id)} className={`${btn} text-red-500 hover:!border-red-500`}>🗑 Hapus</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {staff && <ApplyDomainsAdmin />}
    </main>
  );
}
