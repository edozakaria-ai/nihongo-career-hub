"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase, authErrorId, SUPABASE_NOT_READY } from "@/lib/supabase/client";
import { AuthCard, Alert, labelClass, primaryBtn } from "@/components/auth/AuthCard";
import { PasswordInput } from "@/components/auth/PasswordInput";

export default function AturSandiPage() {
  const router = useRouter();
  const [ready, setReady] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) {
      setReady(false);
      return;
    }
    // Link dari email membuat sesi sementara; tunggu sesi terbaca
    const { data } = sb.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setReady(true);
    });
    sb.auth.getSession().then(({ data: d }) => {
      if (d.session) setReady(true);
      else setTimeout(() => setReady((r) => (r === null ? false : r)), 2500);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const strong = password.length >= 8 && /[a-zA-Z]/.test(password) && /\d/.test(password);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!strong) return setError("Kata sandi minimal 8 karakter dan harus berisi huruf serta angka.");
    if (password !== confirm) return setError("Konfirmasi kata sandi tidak sama.");
    const sb = getSupabase();
    if (!sb) return setError(SUPABASE_NOT_READY);
    setLoading(true);
    const { error } = await sb.auth.updateUser({ password });
    setLoading(false);
    if (error) return setError(authErrorId(error.message));
    await sb.auth.signOut();
    router.replace("/login?sandi=1");
  };

  return (
    <AuthCard title="Kata Sandi Baru" jp="新しいパスワード">
      {ready === null ? (
        <p className="text-center text-ink-muted">Memeriksa link…</p>
      ) : ready === false ? (
        <div className="space-y-4">
          <Alert kind="error">Link sudah kedaluwarsa atau tidak valid. Silakan minta link baru.</Alert>
          <Link href="/lupa-sandi" className={primaryBtn}>Minta link baru</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && <Alert kind="error">{error}</Alert>}
          <div>
            <label htmlFor="password" className={labelClass}>Kata sandi baru</label>
            <PasswordInput id="password" value={password} onChange={setPassword} autoComplete="new-password" placeholder="Min. 8 karakter, huruf + angka" />
          </div>
          <div>
            <label htmlFor="confirm" className={labelClass}>Ulangi kata sandi baru</label>
            <PasswordInput id="confirm" value={confirm} onChange={setConfirm} autoComplete="new-password" />
          </div>
          <button type="submit" disabled={loading} className={primaryBtn}>
            {loading ? "Menyimpan…" : "Simpan kata sandi"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
