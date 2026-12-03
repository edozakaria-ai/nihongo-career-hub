"use client";

import { useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { forumError } from "@/lib/forum";
import { CATEGORIES, JLPT_LEVELS, JOB_TYPES, LEVEL_BG, WORK_MODES, type Job, hostOf, isAllowedApplyUrl } from "@/lib/career";
import { useApplyDomains } from "./useApplyDomains";

const field = "w-full rounded-xl border border-line bg-surface-muted px-3 text-base text-ink outline-none focus:border-brand-500";
const label = "mb-1.5 block text-sm font-semibold text-ink";
const PLACEHOLDER_EMAIL = "edit-dulu@invalid.local";

export type JobResult = { id: string; status: string; reason: string | null };

const toRupiah = (juta: string): number | null => {
  const n = parseFloat(juta.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 1_000_000) : null;
};
const toJuta = (rp: number | null): string => (rp ? String(rp / 1_000_000).replace(".", ",") : "");

/** Formulir lowongan — dipakai untuk membuat (job kosong) dan mengedit (job terisi) */
export default function JobForm({
  companyId,
  defaultLocation,
  job,
  onDone,
}: {
  companyId: string;
  defaultLocation?: string;
  job?: Job;
  onDone: (r: JobResult) => void;
}) {
  const editing = !!job;
  const { list, domains, ready } = useApplyDomains();

  const [title, setTitle] = useState(job?.title ?? "");
  const [category, setCategory] = useState(job?.category ?? "");
  const [jobType, setJobType] = useState(job?.job_type ?? "full-time");
  const [workMode, setWorkMode] = useState(job?.work_mode ?? "on-site");
  const [level, setLevel] = useState(job?.jlpt_level ?? "");
  const [location, setLocation] = useState(job?.location ?? defaultLocation ?? "");
  const [salMin, setSalMin] = useState(toJuta(job?.salary_min ?? null));
  const [salMax, setSalMax] = useState(toJuta(job?.salary_max ?? null));
  const [desc, setDesc] = useState(job?.description ?? "");
  const [req, setReq] = useState(job?.requirements ?? "");
  const [method, setMethod] = useState<"email" | "link">(job?.apply_method ?? "email");
  const [contact, setContact] = useState(job && job.apply_contact !== PLACEHOLDER_EMAIL ? job.apply_contact : "");
  const [days, setDays] = useState(editing ? 0 : 30); // 0 = masa tayang tidak diubah

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const linkTouched = method === "link" && contact.trim().length > 0;
  const linkOk = method === "link" && ready && isAllowedApplyUrl(contact, domains);
  const emailOk = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(contact.trim());

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (title.trim().length < 5) return setErr("Judul minimal 5 karakter.");
    if (!category) return setErr("Pilih kategori pekerjaan.");
    if (location.trim().length < 2) return setErr("Isi lokasi kerja.");
    if (desc.trim().length < 30) return setErr("Deskripsi minimal 30 karakter.");
    if (method === "email" && !emailOk) return setErr("Format email lamaran tidak valid.");
    if (method === "link" && !linkOk) return setErr("Link lamaran harus dari situs lowongan resmi yang terdaftar (lihat daftar di bawah kolom link).");
    const min = toRupiah(salMin);
    const max = toRupiah(salMax);
    if (min && max && max < min) return setErr("Gaji maksimum tidak boleh lebih kecil dari minimum.");
    const sb = getSupabase();
    if (!sb) return setErr("Koneksi ke database belum siap.");

    const base = {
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
    };
    const expires = days > 0 ? { expires_at: new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString() } : {};

    setBusy(true);
    const res = job
      ? await sb.from("jobs").update({ ...base, ...expires }).eq("id", job.id).select("id, status, status_reason").single()
      : await sb.from("jobs").insert({ company_id: companyId, ...base, ...expires }).select("id, status, status_reason").single();
    setBusy(false);
    if (res.error) return setErr(forumError(res.error.message));
    onDone({ id: res.data.id as string, status: res.data.status as string, reason: (res.data.status_reason as string) ?? null });
  };

  const seg = (on: boolean) =>
    `h-10 rounded-lg text-sm font-semibold transition-colors ${on ? "bg-brand-500 text-white" : "border border-line text-ink hover:border-brand-500"}`;

  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl border border-line bg-surface p-4 sm:p-6">
      <div>
        <label className={label} htmlFor="jt">Judul lowongan</label>
        <input id="jt" value={title} onChange={(e) => setTitle(e.target.value.slice(0, 100))} className={`${field} h-11`} placeholder="mis. Interpreter Pabrik (Produksi & Maintenance)" />
      </div>

      <fieldset>
        <legend className={label}>Kategori</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CATEGORIES.map((c) => (
            <button
              key={c.k}
              type="button"
              onClick={() => setCategory(c.k)}
              aria-pressed={category === c.k}
              className={`flex h-12 items-center gap-2 rounded-xl border-2 px-2 text-left text-xs font-semibold transition-colors sm:text-sm ${
                category === c.k ? "border-brand-500 bg-brand-500/10 text-ink" : "border-line text-ink hover:border-brand-500/50"
              }`}
            >
              <span aria-hidden="true">{c.icon}</span>
              <span className="min-w-0 leading-tight">{c.label}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <span className={label}>Jenis pekerjaan</span>
          <div className="grid grid-cols-2 gap-1.5">
            {JOB_TYPES.map((t) => (
              <button key={t.k} type="button" onClick={() => setJobType(t.k)} aria-pressed={jobType === t.k} className={seg(jobType === t.k)}>{t.label}</button>
            ))}
          </div>
        </div>
        <div>
          <span className={label}>Mode kerja</span>
          <div className="grid grid-cols-3 gap-1.5">
            {WORK_MODES.map((m) => (
              <button key={m.k} type="button" onClick={() => setWorkMode(m.k)} aria-pressed={workMode === m.k} className={seg(workMode === m.k)}>{m.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <span className={label}>Level JLPT minimal <span className="font-normal text-ink-muted">(opsional)</span></span>
        <div className="grid grid-cols-6 gap-1.5">
          {["", ...JLPT_LEVELS].map((l) => (
            <button
              key={l || "none"}
              type="button"
              onClick={() => setLevel(l)}
              aria-pressed={level === l}
              className={`h-10 rounded-lg text-sm font-bold transition-colors ${level === l ? `${l ? LEVEL_BG[l] : "bg-gray-500"} text-white` : "border border-line text-ink hover:border-brand-500"}`}
            >
              {l || "–"}
            </button>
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

      {/* ===== Cara melamar: hanya Email atau Link situs lowongan resmi ===== */}
      <div>
        <span className={label}>Cara melamar</span>
        <div className="grid grid-cols-2 gap-1.5">
          {([["email", "✉️ Email"], ["link", "🔗 Link situs lowongan"]] as const).map(([k, t]) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setMethod(k);
                setContact("");
              }}
              aria-pressed={method === k}
              className={seg(method === k)}
            >
              {t}
            </button>
          ))}
        </div>
        <input
          value={contact}
          onChange={(e) => setContact(e.target.value.slice(0, 300))}
          aria-label="Kontak melamar"
          inputMode={method === "email" ? "email" : "url"}
          className={`${field} mt-2 h-11 ${linkTouched && !linkOk ? "!border-red-500" : ""}`}
          placeholder={method === "email" ? "hrd@perusahaan.co.id" : "https://id.jobstreet.com/id/job/…"}
        />

        {method === "link" && (
          <div className="mt-2 space-y-2">
            {linkTouched && linkOk && <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">✓ Link dari situs resmi: {hostOf(contact.trim())}</p>}
            {linkTouched && !linkOk && (
              <p className="text-xs font-semibold text-red-500">
                ✕ Link ini tidak diizinkan. Gunakan link halaman lowongan dari salah satu situs di bawah (harus diawali https://).
              </p>
            )}
            <div className="rounded-xl bg-surface-muted p-3">
              <p className="text-xs font-semibold text-ink">Situs yang diizinkan:</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {list.map((d) => (
                  <span key={d.domain} className="inline-flex h-6 items-center rounded-full border border-line bg-surface px-2.5 text-xs text-ink">
                    {d.name}
                  </span>
                ))}
                {ready && list.length === 0 && <span className="text-xs text-ink-muted">Belum ada situs terdaftar.</span>}
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                Situs lowongan Anda belum ada di daftar? Gunakan opsi Email, atau minta admin menambahkannya lewat halaman <b>Saran & Laporan Bug</b>.
              </p>
            </div>
          </div>
        )}
      </div>

      <div>
        <span className={label}>Masa tayang</span>
        <div className={`grid gap-1.5 ${editing ? "grid-cols-5" : "grid-cols-4"}`}>
          {(editing ? [0, 14, 30, 60, 90] : [14, 30, 60, 90]).map((d) => (
            <button key={d} type="button" onClick={() => setDays(d)} aria-pressed={days === d} className={seg(days === d)}>
              {d === 0 ? "Tetap" : `${d} hr`}
            </button>
          ))}
        </div>
        {editing && <p className="mt-1 text-xs text-ink-muted">"Tetap" = masa tayang tidak diubah. Pilih angka untuk memperpanjang dari hari ini.</p>}
      </div>

      <div className="rounded-xl bg-surface-muted p-3 text-xs leading-relaxed text-ink-muted">
        🛡️ Lowongan <b>dilarang meminta biaya</b> apa pun dari pelamar (pendaftaran, pelatihan, uang muka). Lowongan yang melanggar akan ditolak otomatis.
        {editing && " Mengedit lowongan dari perusahaan yang belum terverifikasi membuatnya diperiksa ulang oleh admin."}
      </div>

      {err && <p role="alert" className="text-sm text-red-500">{err}</p>}
      <button type="submit" disabled={busy} className="h-12 w-full rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-50">
        {busy ? "Memeriksa & menyimpan…" : editing ? "Simpan Perubahan" : "Tayangkan Lowongan"}
      </button>
    </form>
  );
}
