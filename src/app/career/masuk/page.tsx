"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/career/supabase";
import { translateError } from "@/lib/career/api";
import { useCareerAuth } from "@/components/career/useCareerAuth";

type Mode = "masuk" | "daftar" | "lupa" | "reset";

const inputCls = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 dark:border-gray-600 dark:bg-gray-800";

/** Hanya izinkan redirect ke halaman internal /career */
function safeNext(v: string | null): string {
  return v && v.startsWith("/career") && !v.startsWith("//") ? v : "/career";
}

export default function LoginPage() {
  const router = useRouter();
  const auth = useCareerAuth();
  const [mode, setMode] = useState<Mode>("masuk");
  const [next, setNext] = useState("/career");
  const [form, setForm] = useState({ email: "", password: "", full_name: "", account_type: "kandidat", company_name: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setNext(safeNext(params.get("next")));
    const m = params.get("mode");
    if (m === "daftar" || m === "lupa" || m === "reset") setMode(m);
  }, []);

  // Sudah login → langsung ke halaman tujuan (kecuali sedang mengganti kata sandi)
  useEffect(() => {
    if (!auth.loading && auth.user && mode !== "reset") router.replace(next);
  }, [auth.loading, auth.user, mode, next, router]);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    const sb = getSupabase();
    if (!sb) return setError("Supabase belum dikonfigurasi. Lihat docs/TAHAP4_KARIER.md.");
    setBusy(true);
    try {
      const origin = window.location.origin;
      if (mode === "masuk") {
        const { error: err } = await sb.auth.signInWithPassword({ email: form.email.trim(), password: form.password });
        if (err) throw err;
        router.replace(next);
      } else if (mode === "daftar") {
        if (form.full_name.trim().length < 2) throw new Error("Nama lengkap wajib diisi.");
        if (form.password.length < 8) throw new Error("Kata sandi minimal 8 karakter.");
        if (form.account_type === "perusahaan" && !form.company_name.trim()) throw new Error("Nama perusahaan wajib diisi.");
        const { data, error: err } = await sb.auth.signUp({
          email: form.email.trim(),
          password: form.password,
          options: {
            emailRedirectTo: `${origin}/career/masuk?next=${encodeURIComponent(next)}`,
            data: { full_name: form.full_name.trim(), account_type: form.account_type, company_name: form.company_name.trim() },
          },
        });
        if (err) throw err;
        if (data.session) router.replace(next);
        else setInfo("Pendaftaran berhasil! Kami mengirim link konfirmasi ke email Anda. Klik link tersebut, lalu masuk.");
      } else if (mode === "lupa") {
        const { error: err } = await sb.auth.resetPasswordForEmail(form.email.trim(), { redirectTo: `${origin}/career/masuk?mode=reset` });
        if (err) throw err;
        setInfo("Jika email terdaftar, link untuk mengganti kata sandi sudah dikirim.");
      } else {
        if (form.password.length < 8) throw new Error("Kata sandi minimal 8 karakter.");
        const { error: err } = await sb.auth.updateUser({ password: form.password });
        if (err) throw err;
        setInfo("Kata sandi berhasil diganti.");
        setTimeout(() => router.replace("/career"), 1200);
      }
    } catch (err) {
      setError(translateError(err instanceof Error ? err.message : String(err)));
    } finally {
      setBusy(false);
    }
  }

  const titles: Record<Mode, string> = {
    masuk: "Masuk ke Karier",
    daftar: "Daftar akun gratis",
    lupa: "Lupa kata sandi",
    reset: "Buat kata sandi baru",
  };

  return (
    <div className="mx-auto max-w-md">
      <Link href="/" className="text-sm text-gray-500 hover:underline">← Kembali ke beranda</Link>
      <div className="mt-3 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900">
        <h1 className="text-xl font-bold">{titles[mode]}</h1>

        {(mode === "masuk" || mode === "daftar") && (
          <div className="mt-4 grid grid-cols-2 rounded-lg bg-gray-100 p-1 text-sm dark:bg-gray-800" role="tablist">
            {(["masuk", "daftar"] as const).map((m) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m}
                onClick={() => { setMode(m); setError(""); setInfo(""); }}
                className={`rounded-md py-1.5 font-medium ${mode === m ? "bg-white shadow dark:bg-gray-700" : "text-gray-500"}`}>
                {m === "masuk" ? "Masuk" : "Daftar"}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={submit} className="mt-4 space-y-3">
          {mode === "daftar" && (
            <>
              <fieldset>
                <legend className="text-sm font-medium">Saya mendaftar sebagai</legend>
                <div className="mt-1 grid grid-cols-2 gap-2 text-sm">
                  {[{ v: "kandidat", l: "Pencari kerja" }, { v: "perusahaan", l: "Perusahaan / HR" }].map((o) => (
                    <label key={o.v} className={`cursor-pointer rounded-lg border px-3 py-2 text-center ${form.account_type === o.v ? "border-orange-500 bg-orange-50 text-orange-700 dark:bg-orange-950" : "border-gray-300 dark:border-gray-600"}`}>
                      <input type="radio" name="account_type" value={o.v} checked={form.account_type === o.v} onChange={set("account_type")} className="sr-only" />
                      {o.l}
                    </label>
                  ))}
                </div>
              </fieldset>
              <label className="block text-sm font-medium">Nama lengkap
                <input className={inputCls} value={form.full_name} onChange={set("full_name")} autoComplete="name" required />
              </label>
              {form.account_type === "perusahaan" && (
                <label className="block text-sm font-medium">Nama perusahaan
                  <input className={inputCls} value={form.company_name} onChange={set("company_name")} autoComplete="organization" />
                </label>
              )}
            </>
          )}
          {mode !== "reset" && (
            <label className="block text-sm font-medium">Email
              <input type="email" className={inputCls} value={form.email} onChange={set("email")} autoComplete="email" required />
            </label>
          )}
          {mode !== "lupa" && (
            <label className="block text-sm font-medium">{mode === "reset" ? "Kata sandi baru" : "Kata sandi"}
              <input type="password" className={inputCls} value={form.password} onChange={set("password")}
                autoComplete={mode === "masuk" ? "current-password" : "new-password"} minLength={mode === "masuk" ? 6 : 8} required />
            </label>
          )}

          {error && <p className="rounded-lg bg-red-50 p-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-200" role="alert">{error}</p>}
          {info && <p className="rounded-lg bg-green-50 p-2 text-sm text-green-700 dark:bg-green-950 dark:text-green-200" role="status">{info}</p>}

          <button type="submit" disabled={busy} className="w-full rounded-lg bg-orange-500 py-2.5 font-semibold text-white hover:bg-orange-600 disabled:opacity-60">
            {busy ? "Memproses…" : mode === "masuk" ? "Masuk" : mode === "daftar" ? "Daftar" : mode === "lupa" ? "Kirim link reset" : "Simpan kata sandi"}
          </button>
        </form>

        <div className="mt-4 text-center text-sm">
          {mode === "masuk" && <button type="button" className="text-orange-600 hover:underline" onClick={() => setMode("lupa")}>Lupa kata sandi?</button>}
          {mode === "lupa" && <button type="button" className="text-orange-600 hover:underline" onClick={() => setMode("masuk")}>← Kembali ke masuk</button>}
        </div>
      </div>
    </div>
  );
}
