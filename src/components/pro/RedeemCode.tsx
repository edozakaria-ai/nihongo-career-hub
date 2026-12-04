"use client";

import { useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { notifyProChange } from "./usePro";

/** Kotak "Punya kode Pro?" */
export function RedeemCode({ onSuccess, compact = false }: { onSuccess?: () => void; compact?: boolean }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb || !code.trim()) return;
    setBusy(true);
    setMsg(null);
    const { data, error } = await sb.rpc("redeem_pro_code", { p_code: code });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: error.message || "Terjadi kesalahan. Coba lagi." });
    const r = data as { ok: boolean; message: string };
    setMsg({ ok: r.ok, text: r.message });
    if (r.ok) {
      setCode("");
      notifyProChange();
      onSuccess?.();
    }
  };

  return (
    <form onSubmit={submit} className={compact ? "" : "rounded-2xl border border-line bg-surface p-4 sm:p-5"}>
      {!compact && <h3 className="text-base font-bold text-ink">🎟️ Punya kode Pro?</h3>}
      <div className={`flex flex-col gap-2 sm:flex-row ${compact ? "" : "mt-3"}`}>
        <input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 20))}
          placeholder="NCH-XXXX-XXXX-XXXX"
          aria-label="Kode Pro"
          autoComplete="off"
          spellCheck={false}
          className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface-muted px-3 font-mono text-base tracking-wide text-ink outline-none focus:border-brand-500"
        />
        <button type="submit" disabled={busy || code.length < 8} className="h-11 rounded-xl bg-brand-500 px-6 font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-40">
          {busy ? "Memeriksa…" : "Pakai kode"}
        </button>
      </div>
      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={`mt-2 text-sm ${msg.ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>
          {msg.ok ? "✓ " : ""}{msg.text}
        </p>
      )}
    </form>
  );
}
