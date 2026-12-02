"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Job, JobInput } from "@/lib/career/types";
import { getJob, updateJob } from "@/lib/career/api";
import { useCareerAuth } from "@/components/career/useCareerAuth";
import { AuthGate } from "@/components/career/AuthGate";
import { CareerNav } from "@/components/career/CareerNav";
import { JobForm } from "@/components/career/JobForm";

function toInput(j: Job): JobInput {
  return {
    title: j.title, company_name: j.company_name, role_category: j.role_category, industry: j.industry,
    job_type: j.job_type, work_mode: j.work_mode, country: j.country, city: j.city, jlpt_min: j.jlpt_min,
    experience_years: j.experience_years, salary_min: j.salary_min, salary_max: j.salary_max,
    salary_currency: j.salary_currency, salary_period: j.salary_period, show_salary: j.show_salary,
    description: j.description, requirements: j.requirements, benefits: j.benefits,
    apply_method: j.apply_method, apply_contact: j.apply_contact, deadline: j.deadline, status: j.status,
  };
}

export default function EditJobPage() {
  const params = useParams<{ id: string }>();
  const id = String(params?.id ?? "");
  const router = useRouter();
  const auth = useCareerAuth();
  const [job, setJob] = useState<Job | null | undefined>(undefined);

  useEffect(() => {
    if (!auth.user) return;
    getJob(id).then(setJob).catch(() => setJob(null));
  }, [id, auth.user]);

  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Edit lowongan</h1>
      <CareerNav auth={auth} />
      <AuthGate auth={auth} nextPath={`/career/lowongan/${id}/edit`}>
        {(user, profile) => {
          if (job === undefined) return <p className="text-sm text-gray-500">Memuat…</p>;
          if (job === null || (job.posted_by !== user.id && !profile?.is_admin)) {
            return (
              <p className="text-sm">
                Lowongan tidak ditemukan atau Anda bukan pemasangnya. <Link href="/career/dashboard" className="text-orange-600 hover:underline">Ke dashboard</Link>
              </p>
            );
          }
          return (
            <JobForm
              initial={toInput(job)}
              submitLabel="Simpan perubahan"
              onSubmit={async (input) => {
                await updateJob(job.id, input);
                router.push(`/career/lowongan/${job.id}`);
              }}
            />
          );
        }}
      </AuthGate>
    </>
  );
}
