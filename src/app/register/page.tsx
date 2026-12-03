"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase, authErrorId, SUPABASE_NOT_READY } from "@/lib/supabase/client";
import { AuthCard, Alert, inputClass, labelClass, primaryBtn } from "@/components/auth/AuthCard";
import { PasswordInput } from "@/components/auth/PasswordInput";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  const strong = password.length >= 8 && /[a-zA-Z]/.test(password) && /\d/.test(password);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Nama minimal 2 karakter.");
    if (!strong) return setError("Kata sandi minimal 8 karakter dan harus berisi huruf serta angka.");
    if (password !== confirm) return setError("Konfirmasi kata sandi tidak sama.");
    if (!agree) return setError("Anda perlu menyetujui Ketentuan Penggunaan dan Kebijakan Privasi.");
    const sb = getSupabase();
    if (!sb) return setError(SUPABASE_NOT_READY);

    setLoading(true);
    const { data, error } = await sb.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { display_name: name.trim() },
        emailRedirectTo: `${window.location.origin}/akun`,
      },
    });
    setLoading(false);
    if (error) return setError(authErrorId(error.message));
    // Supabase tidak memberi error untuk email yang sudah terdaftar (demi keamanan); identities kosong = sudah terdaftar
    if (data.user && data.user.identities && data.user.identities.length === 0) {
      return setError("Email ini sudah terdaftar. Silakan masuk atau gunakan Lupa kata sandi.");
    }
    if (data.session) {
      router.replace("/akun"); // konfirmasi email dimatikan → langsung masuk
      return;
    }
    setSentTo(email.trim());
  };

  if (sentTo) {
    return (
      <AuthCard title="Cek email Anda" jp="メールを確認してください">
        <div className="space-y-4 text-center">
          <div className="text-5xl">📩</div>
          <p className="text-ink">
            Kami mengirim link konfirmasi ke <b className="break-all">{sentTo}</b>.
          </p>
          <p className="text-sm text-ink-muted">Klik link tersebut untuk mengaktifkan akun. Tidak ada di kotak masuk? Cek folder <b>Spam</b> atau <b>Promosi</b>.</p>
          <Link href="/login" className={primaryBtn}>Ke halaman Masuk</Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Daftar Akun" jp="新規登録" subtitle="Gratis. Simpan progres belajar dan ikut komunitas.">
      <form onSubmit={submit} className="space-y-4">
        {error && <Alert kind="error">{error}</Alert>}
        <div>
          <label htmlFor="name" className={labelClass}>Nama tampilan</label>
          <input id="name" value={name} onChange={(e) => setName(e.target.value.slice(0, 50))} autoComplete="name" required placeholder="mis. Edo" className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required placeholder="nama@email.com" className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className={labelClass}>Kata sandi</label>
          <PasswordInput id="password" value={password} onChange={setPassword} autoComplete="new-password" placeholder="Min. 8 karakter, huruf + angka" />
          {password && (
            <p className={`mt-1 text-xs ${strong ? "text-emerald-600 dark:text-emerald-400" : "text-ink-muted"}`}>
              {strong ? "✓ Kata sandi cukup kuat" : "Minimal 8 karakter, berisi huruf dan angka"}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="confirm" className={labelClass}>Ulangi kata sandi</label>
          <PasswordInput id="confirm" value={confirm} onChange={setConfirm} autoComplete="new-password" />
          {confirm && confirm !== password && <p className="mt-1 text-xs text-red-500">Belum sama dengan kata sandi di atas</p>}
        </div>
        <label className="flex items-start gap-2 text-sm text-ink-muted">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Saya menyetujui{" "}
            <Link href="/ketentuan" target="_blank" className="text-brand-600 hover:underline dark:text-brand-300">Ketentuan Penggunaan</Link> dan{" "}
            <Link href="/privasi" target="_blank" className="text-brand-600 hover:underline dark:text-brand-300">Kebijakan Privasi</Link>.
          </span>
        </label>
        <button type="submit" disabled={loading} className={primaryBtn}>
          {loading ? "Memproses…" : "Daftar"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-muted">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-semibold text-brand-600 hover:underline dark:text-brand-300">Masuk</Link>
      </p>
    </AuthCard>
  );
}
