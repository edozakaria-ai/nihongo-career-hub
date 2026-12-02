"use client";

import { useRouter } from "next/navigation";
import { useCareerAuth } from "@/components/career/useCareerAuth";
import { AuthGate } from "@/components/career/AuthGate";
import { CareerNav } from "@/components/career/CareerNav";
import { JobForm } from "@/components/career/JobForm";
import { EMPTY_JOB } from "@/lib/career/constants";
import { createJob } from "@/lib/career/api";

export default function PostJobPage() {
  const router = useRouter();
  const auth = useCareerAuth();
  return (
    <>
      <h1 className="mb-1 text-2xl font-bold">Pasang lowongan</h1>
      <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">Gratis untuk semua anggota. Lowongan langsung tampil setelah disimpan.</p>
      <CareerNav auth={auth} />
      <AuthGate auth={auth} nextPath="/career/pasang">
        {(user, profile) => (
          <JobForm
            initial={{ ...EMPTY_JOB, company_name: profile?.company_name ?? "" }}
            submitLabel="Terbitkan lowongan"
            onSubmit={async (input) => {
              const id = await createJob(input, user.id);
              router.push(`/career/lowongan/${id}`);
            }}
          />
        )}
      </AuthGate>
    </>
  );
}
