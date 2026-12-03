"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import { useUser } from "@/components/auth/useUser";
import { forumError } from "@/lib/forum";
import { CATEGORIES, JLPT_LEVELS, JOB_TYPES, LEVEL_BG, WORK_MODES } from "@/lib/career";

const field = "w-full rounded-xl border border-line bg-surface-muted px-3 text-base text-ink outline-none focus:border-brand-500";
const label = "mb-1.5 block text-sm font-semibold text-ink";

type Company = { id: string; name: string; city: string | null; website: string | null; description: string | null; is_verified: boolean };

const toRupiah = (juta: string): number | null => {
  const n = parseFloat(juta.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 1_000_000) : null;
};

export default function PostJobPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [company, setCompany] = useState<Company | null | undefined>(undefined);

  // formulir perusahaan
  const [cName, setCName] = useState("");
  const [cCity, setCCity] = useState("");
  const [cSite, setCSite] = useState("");
  const [cDesc, setCDesc] = useState("");

  // formulir lowongan
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [jobType, setJobType] = useState("full-time");
  const [workMode, setWorkMode] = useState("on-site");
  const [level, setLevel] = useState("");
  const [location, setLocation] = useState("");
  const [salMin, setSalMin] = useState("");
  const [salMax, setSalMax] = useState("");
  const [desc, setDesc] = useState("");
  const [req, setReq] = useState("");
  const [method, setMethod] = useState<"email" | "link" | "whatsapp">("email");
  const [contact, setContact] = useState("");
  const [days, setDays] = useState(30);

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<{ id: string; status: string; reason: string | null } | null>(null);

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
      .then(({ data }) => {
        setCompany((data as Company) ?? null);
        if (data && !location) setLocation((data as Company).city ?? "");
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    setLocation((data as Company).city ?? "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!company) return;
    if (title.trim().length < 5) return setErr("Judul minimal 5 karakter.");
    if (!category) return setErr("Pilih kategori pekerjaan.");
    if (location.trim().length < 2) return setErr("Isi lokasi kerja.");
    if (desc.trim().length < 30) return setErr("Deskripsi minimal 30 karakter.");
    if (contact.trim().length < 5) return setErr("Isi kontak untuk melamar.");
    const min = toRupiah(salMin);
    const max = toRupiah(salMax);
    if (min && max && max < min) return setErr("Gaji maksimum tidak boleh lebih kecil dari minimum.");
    const sb = getSupabase();
    if (!sb) return;
    setBusy(true);
    const { data, error } = await sb
      .from("jobs")
      .insert({
        company_id: company.id,
        title: title.trim(),
        category,
        job_type: jobType,
        work_mode: workMode,
        jlpt_level: level || null,
        location: location.trim(),
        salary_min: min,
        salary_max: max,
        description: desc.trim(),
        requirements: req.trim() || null,
        apply_method: method,
        apply_contact: contact.trim(),
        expires_at: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString(),
      })
      .select("id, status, status_reason")
      .single();
    setBusy(false);
    if (error) return setErr(forumError(error.message));
    setDone({ id: data.id as string, status: data.status as string, reason: (data.status_reason as string) ?? null });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading || !user || company === undefined) {
    return (
      <main className="container max-w-2xl py-10">
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface-muted" />
      </main>
    );
  }

  /* ---------- Hasil ---------- */
  if (done) {
    const ok = done.status === "published";
    const wait = done.status === "pending";
    return (
      <main className="container max-w-xl py-10">
        <div className="rounded-2xl border border-line bg-surface p-6 text-center">
          <div className="text-5xl">{ok ? "🎉" : wait ? "⏳" : "⛔"}</div>
          <h1 className="mt-3 text-xl font-extrabold text-ink">
            {ok ? "Lowongan sudah tayang!" : wait ? "Menunggu persetujuan admin" : "Lowongan ditolak"}
          </h1>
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

  /* ---------- Langkah 1: profil perusahaan ---------- */
  if (!company) {
    return (
      <main className="container max-w-2xl py-6 sm:py-10">
        <Link href="/career" className="text-sm text-ink-muted hover:text-brand-600">← Kembali ke Career</Link>
        <h1 className="mt-3 text-2xl font-extrabold text-ink">Buat Profil Perusahaan</h1>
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

  /* ---------- Langkah 2: lowongan ---------- */
  return (
    <main className="container max-w-2xl py-6 sm:py-10">
      <Link href="/career" className="text-sm text-ink-muted hover:text-brand-600">← Kembali ke Career</Link>
      <h1 className="mt-3 text-2xl font-extrabold text-ink">Pasang Lowongan</h1>
      <p className="mt-1 text-ink-muted">
        Atas nama <b className="text-ink">{company.name}</b> {company.is_verified ? "✓" : "· belum terverifikasi (lowongan diperiksa admin dulu)"}
      </p>

      <form onSubmit={submitJob} className="mt-5 space-y-5 rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <div>
          <label className={label} htmlFor="jt">Judul lowongan</label>
          <input id="jt" value={title} onChange={(e) => setTitle(e.target.value.slice(0, 100))} className={`${field} h-11`} placeholder="mis. Interpreter Pabrik (Produksi & Maintenance)" />
        </div>

        <fieldset>
          <legend className={label}>Kategori</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CATEGORIES.map((c) => (
              <button key={c.k} type="button" onClick={() => setCategory(c.k)} aria-pressed={category === c.k}
                className={`flex h-12 items-center gap-2 rounded-xl border-2 px-2 text-left text-xs font-semibold transition-colors sm:text-sm ${category === c.k ? "border-brand-500 bg-brand-500/10 text-ink" : "border-line text-ink hover:border-brand-500/50"}`}>
                <span aria-hidden="true">{c.icon}</span><span className="min-w-0 leading-tight">{c.label}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <span className={label}>Jenis pekerjaan</span>
            <div className="grid grid-cols-2 gap-1.5">
              {JOB_TYPES.map((t) => (
                <button key={t.k} type="button" onClick={() => setJobType(t.k)} aria-pressed={jobType === t.k}
                  className={`h-10 rounded-lg text-sm font-semibold transition-colors ${jobType === t.k ? "bg-brand-500 text-white" : "border border-line text-ink hover:border-brand-500"}`}>{t.label}</button>
              ))}
            </div>
          </div>
          <div>
            <span className={label}>Mode kerja</span>
            <div className="grid grid-cols-3 gap-1.5">
              {WORK_MODES.map((m) => (
                <button key={m.k} type="button" onClick={() => setWorkMode(m.k)} aria-pressed={workMode === m.k}
                  className={`h-10 rounded-lg text-sm font-semibold transition-colors ${workMode === m.k ? "bg-brand-500 text-white" : "border border-line text-ink hover:border-brand-500"}`}>{m.label}</button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <span className={label}>Level JLPT minimal <span className="font-normal text-ink-muted">(opsional)</span></span>
          <div className="grid grid-cols-6 gap-1.5">
            {["", ...JLPT_LEVELS].map((l) => (
              <button key={l || "none"} type="button" onClick={() => setLevel(l)} aria-pressed={level === l}
                className={`h-10 rounded-lg text-sm font-bold transition-colors ${level === l ? `${l ? LEVEL_BG[l] : "bg-gray-500"} text-white` : "border border-line text-ink hover:border-brand-500"}`}>{l || "–"}</button>
            ))}
          </div>
        </div>

        <div>
          <label className={label} htmlFor="loc">Lokasi kerja</label>
          <input id="loc" value={location} onChange={(e) => setLocation(e.target.value.slice(0, 100))} className={`${field} h-11`} placeholder="mis. Karawang, Jawa Barat" />
        </div>

        <div>
          <span className={label}>Gaji per bulan <span className="font-normal text-ink-muted">(dalam juta rupiah, opsional)</span></span>
          <div className="grid grid-cols-2 gap-2">
            <input value={salMin} onChange={(e) => setSalMin(e.target.value.replace(/[^0-9.,]/g, "").slice(0, 6))} inputMode="decimal" aria-label="Gaji minimum" className={`${field} h-11`} placeholder="Min, mis. 9" />
            <input value={salMax} onChange={(e) => setSalMax(e.target.value.replace(/[^0-9.,]/g, "").slice(0, 6))} inputMode="decimal" aria-label="Gaji maksimum" className={`${field} h-11`} placeholder="Maks, mis. 13" />
          </div>
          <p className="mt-1 text-xs text-ink-muted">Kosongkan keduanya jika ingin menulis "Gaji dapat dinegosiasikan".</p>
        </div>

        <div>
          <label className={label} htmlFor="desc">Deskripsi pekerjaan</label>
          <textarea id="desc" value={desc} onChange={(e) => setDesc(e.target.value.slice(0, 5000))} rows={7} className={`${field} resize-y py-3`} placeholder="Tugas dan tanggung jawab, jam kerja, fasilitas…" />
          <p className="mt-1 text-right text-xs tabular-nums text-ink-muted">{desc.length}/5000</p>
        </div>

        <div>
          <label className={label} htmlFor="req">Persyaratan <span className="font-normal text-ink-muted">(opsional)</span></label>
          <textarea id="req" value={req} onChange={(e) => setReq(e.target.value.slice(0, 3000))} rows={4} className={`${field} resize-y py-3`} placeholder="Pendidikan, pengalaman, kemampuan bahasa…" />
        </div>

        <div>
          <span className={label}>Cara melamar</span>
          <div className="grid grid-cols-3 gap-1.5">
            {([["email", "Email"], ["whatsapp", "WhatsApp"], ["link", "Link"]] as const).map(([k, t]) => (
              <button key={k} type="button" onClick={() => { setMethod(k); setContact(""); }} aria-pressed={method === k}
                className={`h-10 rounded-lg text-sm font-semibold transition-colors ${method === k ? "bg-brand-500 text-white" : "border border-line text-ink hover:border-brand-500"}`}>{t}</button>
            ))}
          </div>
          <input value={contact} onChange={(e) => setContact(e.target.value.slice(0, 200))} aria-label="Kontak melamar" inputMode={method === "whatsapp" ? "tel" : method === "email" ? "email" : "url"}
            className={`${field} mt-2 h-11`} placeholder={method === "email" ? "hrd@perusahaan.co.id" : method === "whatsapp" ? "0812xxxxxxxx" : "https://perusahaan.co.id/karir/apply"} />
        </div>

        <div>
          <span className={label}>Masa tayang</span>
          <div className="grid grid-cols-4 gap-1.5">
            {[14, 30, 60, 90].map((d) => (
              <button key={d} type="button" onClick={() => setDays(d)} aria-pressed={days === d}
                className={`h-10 rounded-lg text-sm font-semibold transition-colors ${days === d ? "bg-brand-500 text-white" : "border border-line text-ink hover:border-brand-500"}`}>{d} hari</button>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-surface-muted p-3 text-xs leading-relaxed text-ink-muted">
          🛡️ Lowongan <b>dilarang meminta biaya</b> apa pun dari pelamar (pendaftaran, pelatihan, uang muka). Lowongan yang melanggar akan ditolak otomatis.
        </div>

        {err && <p role="alert" className="text-sm text-red-500">{err}</p>}
        <button type="submit" disabled={busy} className="h-12 w-full rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-50">
          {busy ? "Memeriksa & mengirim…" : "Tayangkan Lowongan"}
        </button>
      </form>
    </main>
  );
}
