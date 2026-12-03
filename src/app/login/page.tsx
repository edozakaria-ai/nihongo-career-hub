"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase, authErrorId, SUPABASE_NOT_READY } from "@/lib/supabase/client";
import { AuthCard, Alert, inputClass, labelClass, primaryBtn } from "@/components/auth/AuthCard";
import { PasswordInput } from "@/components/auth/PasswordInput";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("terdaftar")) setInfo("Pendaftaran berhasil! Cek email Anda dan klik link konfirmasi, lalu masuk di sini.");
    if (p.get("sandi")) setInfo("Kata sandi berhasil diubah. Silakan masuk dengan kata sandi baru.");
    // Jika sudah login (mis. baru klik link konfirmasi email), langsung ke halaman akun
    getSupabase()
      ?.auth.getSession()
      .then(({ data }) => {
        if (data.session) router.replace("/akun");
      });
  }, [router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sb = getSupabase();
    if (!sb) return setError(SUPABASE_NOT_READY);
    setLoading(true);
    setError("");
    const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) return setError(authErrorId(error.message));
    const next = new URLSearchParams(window.location.search).get("next");
    router.replace(next && next.startsWith("/") ? next : "/");
    router.refresh();
  };

  return (
    <AuthCard title="Masuk" jp="ログイン" subtitle="Selamat datang kembali! お帰りなさい。">
      <form onSubmit={submit} className="space-y-4">
        {info && <Alert kind="success">{info}</Alert>}
        {error && <Alert kind="error">{error}</Alert>}
        <div>
          <label htmlFor="email" className={labelClass}>Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required placeholder="nama@email.com" className={inputClass} />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-semibold text-ink">Kata sandi</label>
            <Link href="/lupa-sandi" className="text-sm text-brand-600 hover:underline dark:text-brand-300">Lupa kata sandi?</Link>
          </div>
          <PasswordInput id="password" value={password} onChange={setPassword} autoComplete="current-password" />
        </div>
        <button type="submit" disabled={loading} className={primaryBtn}>
          {loading ? "Memproses…" : "Masuk"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-muted">
        Belum punya akun?{" "}
        <Link href="/register" className="font-semibold text-brand-600 hover:underline dark:text-brand-300">Daftar gratis</Link>
      </p>
    </AuthCard>
  );
}
