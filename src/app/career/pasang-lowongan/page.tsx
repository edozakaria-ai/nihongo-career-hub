"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import { useUser } from "@/components/auth/useUser";
import { forumError } from "@/lib/forum";
import JobForm, { type JobResult } from "@/components/career/JobForm";

const field = "w-full rounded-xl border border-line bg-surface-muted px-3 text-base text-ink outline-none focus:border-brand-500";
const label = "mb-1.5 block text-sm font-semibold text-ink";

type Company = { id: string; name: string; city: string | null; website: string | null; description: string | null; is_verified: boolean };

export default function PostJobPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [company, setCompany] = useState<Company | null | undefined>(undefined);
  const [cName, setCName] = useState("");
  const [cCity, setCCity] = useState("");
  const [cSite, setCSite] = useState("");
  const [cDesc, setCDesc] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<JobResult | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/career/pasang-lowongan");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    getSupabase()
      ?.from("companies")
      .select("id, name, city, website, description, is_verified")
      .eq("owner_id", user.id)
      .maybeSingle()
      .then(({ data }) => setCompany((data as Company) ?? null));
  }, [user]);

  const saveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (cName.trim().length < 2) return setErr("Nama perusahaan minimal 2 karakter.");
    if (cSite.trim() && !/^https:\/\//i.test(cSite.trim())) return setErr("Website harus diawali https://");
    const sb = getSupabase();
    if (!sb) return;
    setBusy(true);
    const { data, error } = await sb
      .from("companies")
      .insert({ name: cName.trim(), city: cCity.trim() || null, website: cSite.trim() || null, description: cDesc.trim() || null })
      .select("id, name, city, website, description, is_verified")
      .single();
    setBusy(false);
    if (error) return setErr(forumError(error.message));
    setCompany(data as Company);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading || !user || company === undefined) {
    return (
      <main className="container max-w-2xl py-10">
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface-muted" />
      </main>
    );
  }

  if (done) {
    const ok = done.status === "published";
    const wait = done.status === "pending";
    return (
      <main className="container max-w-xl py-10">
        <div className="rounded-2xl border border-line bg-surface p-6 text-center">
          <div className="text-5xl">{ok ? "🎉" : wait ? "⏳" : "⛔"}</div>
          <h1 className="mt-3 text-xl font-extrabold text-ink">{ok ? "Lowongan sudah tayang!" : wait ? "Menunggu persetujuan admin" : "Lowongan ditolak"}</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {ok
              ? "Lowongan Anda sudah bisa dilihat semua orang."
              : wait
              ? "Lowongan dari perusahaan yang belum terverifikasi diperiksa admin dulu untuk mencegah lowongan palsu. Setelah disetujui, perusahaan Anda bisa terverifikasi dan lowongan berikutnya tayang langsung."
              : done.reason ?? "Lowongan melanggar aturan."}
          </p>
          <div className="mt-5 grid gap-2">
            {ok && <Link href={`/career/posisi/${done.id}`} className="flex h-11 items-center justify-center rounded-xl bg-brand-500 font-semibold text-white">Lihat lowongan</Link>}
            <Link href="/career/lowongan-saya" className="flex h-11 items-center justify-center rounded-xl border border-line font-semibold text-ink hover:border-brand-500">Kelola lowongan saya</Link>
          </div>
        </div>
      </main>
    );
  }

  if (!company) {
    return (
      <main className="container max-w-2xl py-6 sm:py-10">
        <h1 className="text-2xl font-extrabold text-ink">Buat Profil Perusahaan</h1>
        <p className="mt-1 text-ink-muted">Langkah 1 dari 2 — isi sekali saja. Gratis untuk memasang lowongan.</p>
        <form onSubmit={saveCompany} className="mt-5 space-y-4 rounded-2xl border border-line bg-surface p-4 sm:p-6">
          <div>
            <label className={label} htmlFor="cname">Nama perusahaan</label>
            <input id="cname" value={cName} onChange={(e) => setCName(e.target.value.slice(0, 100))} className={`${field} h-11`} placeholder="mis. PT Sakura Otomotif" />
          </div>
          <div>
            <label className={label} htmlFor="ccity">Kota</label>
            <input id="ccity" value={cCity} onChange={(e) => setCCity(e.target.value.slice(0, 80))} className={`${field} h-11`} placeholder="mis. Karawang, Jawa Barat" />
          </div>
          <div>
            <label className={label} htmlFor="csite">Website <span className="font-normal text-ink-muted">(opsional)</span></label>
            <input id="csite" value={cSite} onChange={(e) => setCSite(e.target.value)} inputMode="url" className={`${field} h-11`} placeholder="https://perusahaan.co.id" />
          </div>
          <div>
            <label className={label} htmlFor="cdesc">Tentang perusahaan <span className="font-normal text-ink-muted">(opsional)</span></label>
            <textarea id="cdesc" value={cDesc} onChange={(e) => setCDesc(e.target.value.slice(0, 1500))} rows={4} className={`${field} resize-y py-3`} />
          </div>
          {err && <p role="alert" className="text-sm text-red-500">{err}</p>}
          <button type="submit" disabled={busy} className="h-12 w-full rounded-xl bg-brand-500 font-semibold text-white hover:bg-brand-600 disabled:opacity-50">
            {busy ? "Menyimpan…" : "Simpan & Lanjut"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="container max-w-2xl py-6 sm:py-10">
      <h1 className="text-2xl font-extrabold text-ink">Pasang Lowongan</h1>
      <p className="mt-1 text-ink-muted">
        Atas nama <b className="text-ink">{company.name}</b> {company.is_verified ? "✓" : "· belum terverifikasi (lowongan diperiksa admin dulu)"}
      </p>
      <div className="mt-5">
        <JobForm companyId={company.id} defaultLocation={company.city ?? ""} onDone={setDone} />
      </div>
    </main>
  );
}
