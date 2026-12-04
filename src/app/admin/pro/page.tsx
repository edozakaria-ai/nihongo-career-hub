"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase/client";
import { usePro } from "@/components/pro/usePro";
import { fmtDate } from "@/lib/pro";

type Row = { id: string; email: string; display_name: string | null; username: string | null; role: string; is_pro: boolean; pro_until: string | null };
type CodeRow = { code: string; days: number; max_uses: number; used_count: number; expires_at: string | null; note: string | null; created_at: string };

const inp = "h-10 min-w-0 rounded-xl border border-line bg-surface-muted px-3 text-base text-ink outline-none focus:border-brand-500";
const btn = "h-9 rounded-lg border border-line px-3 text-sm font-semibold text-ink transition-colors hover:border-brand-500 disabled:opacity-40";

export default function AdminProPage() {
  const router = useRouter();
  const { user, info, loading } = usePro();
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");

  const [q, setQ] = useState("");
  const [found, setFound] = useState<Row[] | null>(null);
  const [proUsers, setProUsers] = useState<Row[]>([]);
  const [codes, setCodes] = useState<CodeRow[]>([]);
  const [busy, setBusy] = useState("");

  // pembuat kode
  const [cDays, setCDays] = useState(30);
  const [cUses, setCUses] = useState(1);
  const [cValid, setCValid] = useState(30);
  const [cNote, setCNote] = useState("");
  const [newCode, setNewCode] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/admin/pro");
  }, [loading, user, router]);

  const reload = useCallback(async () => {
    const sb = getSupabase();
    if (!sb) return;
    const [{ data: pu }, { data: cs }] = await Promise.all([
      sb.rpc("admin_list_pro"),
      sb.from("pro_codes").select("*").order("created_at", { ascending: false }).limit(50),
    ]);
    setProUsers((pu as Row[]) ?? []);
    setCodes((cs as CodeRow[]) ?? []);
  }, []);

  useEffect(() => {
    if (info?.staff) reload();
  }, [info?.staff, reload]);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb) return;
    setErr("");
    setOk("");
    setBusy("search");
    const { data, error } = await sb.rpc("admin_find_user", { p_query: q });
    setBusy("");
    if (error) return setErr(error.message);
    setFound((data as Row[]) ?? []);
  };

  const grant = async (id: string, days: number) => {
    const sb = getSupabase();
    if (!sb) return;
    setErr("");
    setOk("");
    setBusy(`g${id}`);
    const { data, error } = await sb.rpc("grant_pro", { p_user: id, p_days: days });
    setBusy("");
    if (error) return setErr(error.message);
    setOk(`Pro ditambah ${days} hari${data ? ` (sampai ${fmtDate(data as string)})` : ""}.`);
    setFound((f) => (f ? f.map((r) => (r.id === id ? { ...r, is_pro: true, pro_until: (data as string) ?? null } : r)) : f));
    reload();
  };

  const revoke = async (id: string) => {
    if (!confirm("Cabut status Pro pengguna ini?")) return;
    const sb = getSupabase();
    if (!sb) return;
    setErr("");
    setOk("");
    const { error } = await sb.rpc("revoke_pro", { p_user: id });
    if (error) return setErr(error.message);
    setOk("Pro dicabut.");
    setFound((f) => (f ? f.map((r) => (r.id === id ? { ...r, is_pro: false, pro_until: null } : r)) : f));
    reload();
  };

  const makeCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb) return;
    setErr("");
    setOk("");
    setNewCode("");
    setBusy("code");
    const { data, error } = await sb.rpc("create_pro_code", {
      p_days: cDays,
      p_max_uses: cUses,
      p_valid_days: cValid,
      ...(cNote.trim() ? { p_note: cNote.trim() } : {}),
    });
    setBusy("");
    if (error) return setErr(error.message);
    setNewCode(data as string);
    setCNote("");
    reload();
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* abaikan */
    }
  };

  const delCode = async (code: string) => {
    if (!confirm(`Hapus kode ${code}?`)) return;
    const { error } = await getSupabase()!.rpc("delete_pro_code", { p_code: code });
    if (error) return setErr(error.message);
    reload();
  };

  if (loading || !user) {
    return (
      <main className="container max-w-3xl py-10">
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface-muted" />
      </main>
    );
  }

  if (!info?.staff) {
    return (
      <main className="container max-w-xl py-16 text-center">
        <div className="text-5xl">🔒</div>
        <h1 className="mt-3 text-xl font-extrabold text-ink">Khusus admin</h1>
        <p className="mt-1 text-ink-muted">Halaman ini hanya bisa dibuka oleh admin atau moderator.</p>
        <Link href="/" className="mx-auto mt-5 flex h-11 w-fit items-center rounded-xl bg-brand-500 px-6 font-semibold text-white">Ke Beranda</Link>
      </main>
    );
  }

  const person = (r: Row) => (
    <>
      <span className="font-semibold text-ink">{r.display_name || r.username || "Tanpa nama"}</span>
      {r.username && <span className="text-ink-muted"> @{r.username}</span>}
      <span className="block break-all text-xs text-ink-muted">{r.email}</span>
    </>
  );

  const status = (r: Row) =>
    r.role !== "member" ? (
      <span className="rounded bg-indigo-500 px-1.5 py-0.5 text-[10px] font-bold capitalize text-white">{r.role}</span>
    ) : r.is_pro && (!r.pro_until || new Date(r.pro_until) > new Date()) ? (
      <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-black">★ PRO {r.pro_until ? `· s/d ${fmtDate(r.pro_until)}` : ""}</span>
    ) : (
      <span className="rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-bold text-ink-muted">Gratis</span>
    );

  return (
    <main className="container max-w-3xl py-6 sm:py-10">
      <Link href="/pro" className="text-sm text-ink-muted hover:text-brand-600">← Halaman Pro</Link>
      <h1 className="mt-3 text-2xl font-extrabold text-ink">Kelola Pro</h1>

      {err && <p role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">{err}</p>}
      {ok && <p role="status" className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">✓ {ok}</p>}

      {/* Cari pengguna */}
      <section className="mt-6 rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <h2 className="text-lg font-bold text-ink">1. Beri Pro ke pengguna</h2>
        <form onSubmit={search} className="mt-3 flex gap-2">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari email, nama, atau username (min. 3 huruf)" aria-label="Cari pengguna" className={`${inp} flex-1`} />
          <button type="submit" disabled={busy === "search" || q.trim().length < 3} className="h-10 rounded-xl bg-brand-500 px-5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-40">Cari</button>
        </form>

        {found && found.length === 0 && <p className="mt-3 text-sm text-ink-muted">Tidak ada pengguna yang cocok.</p>}
        {found && found.length > 0 && (
          <ul className="mt-3 grid gap-2">
            {found.map((r) => (
              <li key={r.id} className="rounded-xl border border-line p-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 text-sm">{person(r)}</div>
                  {status(r)}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[7, 30, 90, 365].map((d) => (
                    <button key={d} type="button" disabled={busy === `g${r.id}`} onClick={() => grant(r.id, d)} className={btn}>+{d} hari</button>
                  ))}
                  {r.is_pro && <button type="button" onClick={() => revoke(r.id)} className={`${btn} text-red-500 hover:!border-red-500`}>Cabut Pro</button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Buat kode */}
      <section className="mt-6 rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <h2 className="text-lg font-bold text-ink">2. Buat kode Pro</h2>
        <p className="mt-1 text-xs text-ink-muted">Cocok untuk beta: kirim kode ke 10–20 pengguna, mereka memakainya sendiri di halaman Pro.</p>
        <form onSubmit={makeCode} className="mt-3 grid gap-3 sm:grid-cols-3">
          <label className="text-sm font-semibold text-ink">Hari Pro
            <input type="number" min={1} max={3650} value={cDays} onChange={(e) => setCDays(Number(e.target.value))} className={`${inp} mt-1 w-full`} />
          </label>
          <label className="text-sm font-semibold text-ink">Bisa dipakai berapa orang
            <input type="number" min={1} max={1000} value={cUses} onChange={(e) => setCUses(Number(e.target.value))} className={`${inp} mt-1 w-full`} />
          </label>
          <label className="text-sm font-semibold text-ink">Kode berlaku (hari)
            <input type="number" min={1} max={365} value={cValid} onChange={(e) => setCValid(Number(e.target.value))} className={`${inp} mt-1 w-full`} />
          </label>
          <label className="text-sm font-semibold text-ink sm:col-span-3">Catatan <span className="font-normal text-ink-muted">(opsional, mis. "Beta Gelombang 1")</span>
            <input value={cNote} onChange={(e) => setCNote(e.target.value.slice(0, 80))} className={`${inp} mt-1 w-full`} />
          </label>
          <button type="submit" disabled={busy === "code"} className="h-11 rounded-xl bg-brand-500 font-semibold text-white hover:bg-brand-600 disabled:opacity-50 sm:col-span-3">
            {busy === "code" ? "Membuat…" : "＋ Buat kode"}
          </button>
        </form>
        {newCode && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3">
            <span className="font-mono text-lg font-bold tracking-wide text-ink">{newCode}</span>
            <button type="button" onClick={() => copy(newCode)} className={btn}>{copied ? "✓ Tersalin" : "📋 Salin"}</button>
          </div>
        )}
      </section>

      {/* Daftar kode */}
      <section className="mt-6 rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <h2 className="text-lg font-bold text-ink">Kode yang sudah dibuat ({codes.length})</h2>
        {codes.length === 0 ? (
          <p className="mt-2 text-sm text-ink-muted">Belum ada kode.</p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {codes.map((c) => {
              const expired = c.expires_at && new Date(c.expires_at) < new Date();
              const full = c.used_count >= c.max_uses;
              return (
                <li key={c.code} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3">
                  <div className="min-w-0">
                    <p className="font-mono text-sm font-bold tracking-wide text-ink">{c.code}</p>
                    <p className="text-xs text-ink-muted">
                      {c.days} hari · dipakai {c.used_count}/{c.max_uses}
                      {c.expires_at ? ` · berlaku s/d ${fmtDate(c.expires_at)}` : ""}
                      {c.note ? ` · ${c.note}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {(expired || full) && <span className="rounded bg-surface-muted px-1.5 py-0.5 text-[10px] font-bold text-ink-muted">{expired ? "Kedaluwarsa" : "Habis"}</span>}
                    <button type="button" onClick={() => copy(c.code)} className={btn}>Salin</button>
                    <button type="button" onClick={() => delCode(c.code)} className={`${btn} text-red-500 hover:!border-red-500`}>Hapus</button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Pro aktif */}
      <section className="mt-6 rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <h2 className="text-lg font-bold text-ink">Pengguna Pro aktif ({proUsers.length})</h2>
        {proUsers.length === 0 ? (
          <p className="mt-2 text-sm text-ink-muted">Belum ada pengguna Pro.</p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {proUsers.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line p-3 text-sm">
                <div className="min-w-0">{person(r)}</div>
                <div className="flex items-center gap-2">
                  {status(r)}
                  <button type="button" onClick={() => revoke(r.id)} className={`${btn} text-red-500 hover:!border-red-500`}>Cabut</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
