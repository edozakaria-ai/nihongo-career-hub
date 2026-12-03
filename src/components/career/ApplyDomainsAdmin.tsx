"use client";

import { useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { forumError } from "@/lib/forum";
import { useApplyDomains } from "./useApplyDomains";

/** Khusus admin: tambah / hapus situs lamaran yang diizinkan */
export function ApplyDomainsAdmin() {
  const { list, reload } = useApplyDomains();
  const [domain, setDomain] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb || !domain.trim()) return;
    setBusy(true);
    setErr("");
    const { error } = await sb.rpc("add_apply_domain", { p_domain: domain, p_name: name });
    setBusy(false);
    if (error) return setErr(forumError(error.message));
    setDomain("");
    setName("");
    reload();
  };

  const remove = async (d: string) => {
    if (!confirm(`Hapus ${d} dari daftar situs yang diizinkan?`)) return;
    const sb = getSupabase();
    if (!sb) return;
    const { error } = await sb.rpc("remove_apply_domain", { p_domain: d });
    if (error) return setErr(forumError(error.message));
    reload();
  };

  return (
    <section className="mt-6 rounded-2xl border border-line bg-surface p-4">
      <h2 className="text-lg font-bold text-ink">🔗 Situs lamaran yang diizinkan</h2>
      <p className="mt-1 text-xs text-ink-muted">Hanya link dari domain ini (dan subdomainnya) yang boleh dipakai sebagai cara melamar. Tambahkan hanya situs yang sudah Anda pastikan resmi.</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {list.map((d) => (
          <li key={d.domain} className="flex h-8 items-center gap-1 rounded-full border border-line bg-surface-muted pl-3 pr-1 text-sm text-ink">
            <span>{d.name} <span className="text-xs text-ink-muted">({d.domain})</span></span>
            <button type="button" onClick={() => remove(d.domain)} aria-label={`Hapus ${d.domain}`} className="flex h-6 w-6 items-center justify-center rounded-full text-ink-muted hover:bg-red-500 hover:text-white">✕</button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <input value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="domain, mis. kalibrr.com" aria-label="Domain" className="h-10 rounded-xl border border-line bg-surface-muted px-3 text-base text-ink outline-none focus:border-brand-500" />
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama tampilan, mis. Kalibrr" aria-label="Nama situs" className="h-10 rounded-xl border border-line bg-surface-muted px-3 text-base text-ink outline-none focus:border-brand-500" />
        <button type="submit" disabled={busy || !domain.trim()} className="h-10 rounded-xl bg-brand-500 px-5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-40">＋ Tambah</button>
      </form>
      {err && <p role="alert" className="mt-2 text-sm text-red-500">{err}</p>}
    </section>
  );
}
