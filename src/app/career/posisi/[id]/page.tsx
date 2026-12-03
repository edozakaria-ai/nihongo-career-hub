"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import { JOB_SELECT, type Job } from "@/lib/career";
import { JobDetail } from "@/components/career/JobDetail";

export default function JobPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [job, setJob] = useState<Job | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "missing">("loading");

  useEffect(() => {
    const sb = getSupabase();
    if (!sb || !id) return;
    sb.from("jobs")
      .select(JOB_SELECT)
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return setState("missing");
        setJob(data as unknown as Job);
        setState("ok");
      });
  }, [id]);

  return (
    <main className="container max-w-3xl py-6 sm:py-10">
      <Link href="/career" className="text-sm text-ink-muted hover:text-brand-600">← Semua lowongan</Link>

      {state === "loading" && <div className="mt-4 h-96 animate-pulse rounded-2xl border border-line bg-surface-muted" />}

      {state === "missing" && (
        <div className="mt-8 rounded-2xl border border-line bg-surface p-10 text-center">
          <div className="text-5xl">🫥</div>
          <h1 className="mt-3 text-xl font-extrabold text-ink">Lowongan tidak ditemukan</h1>
          <p className="mt-1 text-ink-muted">Lowongan mungkin sudah ditutup, dihapus, atau masih menunggu persetujuan.</p>
          <Link href="/career" className="mx-auto mt-5 flex h-11 w-fit items-center rounded-xl bg-brand-500 px-6 font-semibold text-white">Lihat lowongan lain</Link>
        </div>
      )}

      {state === "ok" && job && (
        <>
          {job.status !== "published" && (
            <div className="mt-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-300">
              {job.status === "pending" ? "⏳ Menunggu persetujuan admin — hanya Anda dan admin yang bisa melihat lowongan ini." : job.status === "closed" ? "🔒 Lowongan ini sudah ditutup." : `⛔ ${job.status_reason ?? "Lowongan ini tidak tayang."}`}
            </div>
          )}
          <div className="mt-3 rounded-2xl border border-line bg-surface p-4 sm:p-6">
            <JobDetail job={job} />
          </div>
        </>
      )}
    </main>
  );
}
