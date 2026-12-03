"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import { useUser } from "@/components/auth/useUser";
import { JOB_SELECT, type Job } from "@/lib/career";
import JobForm, { type JobResult } from "@/components/career/JobForm";

export default function EditJobPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const router = useRouter();
  const { user, loading } = useUser();
  const [job, setJob] = useState<Job | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "denied">("loading");
  const [done, setDone] = useState<JobResult | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?next=/career/edit/${id}`);
  }, [loading, user, router, id]);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb || !user || !id) return;
    sb.from("jobs")
      .select(JOB_SELECT)
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        const j = data as unknown as Job | null;
        if (!j || j.owner_id !== user.id || j.status === "removed") return setState("denied");
        setJob(j);
        setState("ok");
      });
  }, [user, id]);

  if (loading || !user || state === "loading") {
    return (
      <main className="container max-w-2xl py-10">
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface-muted" />
      </main>
    );
  }

  if (state === "denied" || !job) {
    return (
      <main className="container max-w-xl py-16 text-center">
        <div className="text-5xl">🔒</div>
        <h1 className="mt-3 text-xl font-extrabold text-ink">Lowongan tidak bisa diedit</h1>
        <p className="mt-1 text-ink-muted">Lowongan tidak ditemukan, bukan milik Anda, atau sudah dihapus.</p>
        <Link href="/career/lowongan-saya" className="mx-auto mt-5 flex h-11 w-fit items-center rounded-xl bg-brand-500 px-6 font-semibold text-white">Lowongan saya</Link>
      </main>
    );
  }

  if (done) {
    const ok = done.status === "published";
    const wait = done.status === "pending";
    return (
      <main className="container max-w-xl py-10">
        <div className="rounded-2xl border border-line bg-surface p-6 text-center">
          <div className="text-5xl">{ok ? "✅" : wait ? "⏳" : "🔒"}</div>
          <h1 className="mt-3 text-xl font-extrabold text-ink">{ok ? "Perubahan tersimpan" : wait ? "Menunggu persetujuan ulang" : "Perubahan tersimpan"}</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {wait
              ? "Karena perusahaan belum terverifikasi, lowongan yang diedit diperiksa admin lagi sebelum tayang."
              : ok
              ? "Lowongan Anda sudah diperbarui."
              : "Lowongan masih berstatus ditutup. Buka kembali dari halaman Lowongan Saya."}
          </p>
          <div className="mt-5 grid gap-2">
            {ok && <Link href={`/career/posisi/${done.id}`} className="flex h-11 items-center justify-center rounded-xl bg-brand-500 font-semibold text-white">Lihat lowongan</Link>}
            <Link href="/career/lowongan-saya" className="flex h-11 items-center justify-center rounded-xl border border-line font-semibold text-ink hover:border-brand-500">Lowongan saya</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container max-w-2xl py-6 sm:py-10">
      <Link href="/career/lowongan-saya" className="text-sm text-ink-muted hover:text-brand-600">← Lowongan saya</Link>
      <h1 className="mt-3 text-2xl font-extrabold text-ink">Edit Lowongan</h1>
      {job.status_reason && job.status === "closed" && (
        <p className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200">ℹ️ {job.status_reason}</p>
      )}
      <div className="mt-5">
        <JobForm companyId={job.company_id} job={job} onDone={setDone} />
      </div>
    </main>
  );
}
