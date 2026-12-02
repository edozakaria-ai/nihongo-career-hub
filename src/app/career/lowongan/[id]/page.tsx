"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Job } from "@/lib/career/types";
import { getJob, getSavedJobIds, toggleSaveJob } from "@/lib/career/api";
import { useCareerAuth } from "@/components/career/useCareerAuth";
import { AuthGate } from "@/components/career/AuthGate";
import { CareerNav } from "@/components/career/CareerNav";
import { JobDetail } from "@/components/career/JobDetail";

export default function JobDetailPage() {
  const params = useParams<{ id: string }>();
  const id = String(params?.id ?? "");
  const auth = useCareerAuth();
  return (
    <>
      <CareerNav auth={auth} />
      <AuthGate auth={auth} nextPath={`/career/lowongan/${id}`}>
        {(user, profile) => <Loader id={id} userId={user.id}>
          {(job, saved, onToggle) => <JobDetail job={job} user={user} profile={profile} saved={saved} onToggleSave={onToggle} />}
        </Loader>}
      </AuthGate>
    </>
  );
}

function Loader({ id, userId, children }: {
  id: string; userId: string;
  children: (job: Job, saved: boolean, onToggle: (job: Job) => void) => React.ReactNode;
}) {
  const [job, setJob] = useState<Job | null | undefined>(undefined);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getJob(id).then((j) => active && setJob(j)).catch((e: unknown) => active && setError(e instanceof Error ? e.message : "Gagal memuat."));
    getSavedJobIds().then((s) => active && setSaved(s.has(id))).catch(() => undefined);
    return () => { active = false; };
  }, [id]);

  async function onToggle(j: Job) {
    const prev = saved;
    setSaved(!prev);
    try { await toggleSaveJob(j.id, userId, prev); } catch { setSaved(prev); }
  }

  if (error) return <p className="text-sm text-red-600" role="alert">{error}</p>;
  if (job === undefined) return <p className="text-sm text-gray-500" role="status">Memuat lowongan…</p>;
  if (job === null) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center dark:border-gray-600">
        <p className="font-semibold">Lowongan tidak ditemukan atau sudah dihapus.</p>
        <Link href="/career" className="mt-3 inline-block text-orange-600 hover:underline">← Kembali ke pencarian</Link>
      </div>
    );
  }
  return (
    <>
      <Link href="/career" className="mb-3 inline-block text-sm text-gray-500 hover:underline">← Semua lowongan</Link>
      {children(job, saved, onToggle)}
    </>
  );
}
