"use client";

import { useState } from "react";
import Link from "next/link";
import { getSupabase, authErrorId, SUPABASE_NOT_READY } from "@/lib/supabase/client";
import { AuthCard, Alert, inputClass, labelClass, primaryBtn } from "@/components/auth/AuthCard";

export default function LupaSandiPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb) return setError(SUPABASE_NOT_READY);
    setLoading(true);
    setError("");
    const { error } = await sb.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/atur-sandi`,
    });
    setLoading(false);
    if (error) return setError(authErrorId(error.message));
    setSent(true);
  };

  return (
    <AuthCard title="Lupa Kata Sandi" jp="パスワードを忘れた" subtitle="Masukkan email akun Anda. Kami kirim link untuk membuat kata sandi baru.">
      {sent ? (
        <div className="space-y-4">
          <Alert kind="success">Jika email terdaftar, link atur ulang kata sandi sudah dikirim. Cek juga folder Spam.</Alert>
          <Link href="/login" className={primaryBtn}>Kembali ke Masuk</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          {error && <Alert kind="error">{error}</Alert>}
          <div>
            <label htmlFor="email" className={labelClass}>Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required placeholder="nama@email.com" className={inputClass} />
          </div>
          <button type="submit" disabled={loading} className={primaryBtn}>
            {loading ? "Mengirim…" : "Kirim link"}
          </button>
          <p className="text-center text-sm">
            <Link href="/login" className="text-brand-600 hover:underline dark:text-brand-300">← Kembali ke Masuk</Link>
          </p>
        </form>
      )}
    </AuthCard>
  );
}
