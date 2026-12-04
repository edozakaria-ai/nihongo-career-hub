"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase, authErrorId } from "@/lib/supabase/client";
import { useUser } from "@/components/auth/useUser";
import { Alert, inputClass, labelClass } from "@/components/auth/AuthCard";
import { daysLeft, fmtDate } from "@/lib/pro";

type Profile = {
  username: string | null;
  display_name: string | null;
  jlpt_level: string | null;
  bio: string | null;
  role: string;
  is_pro: boolean;
  pro_until: string | null;
  created_at: string;
};

const LEVELS = ["N5", "N4", "N3", "N2", "N1"];
const LEVEL_COLOR: Record<string, string> = {
  N5: "bg-emerald-500",
  N4: "bg-sky-500",
  N3: "bg-amber-500",
  N2: "bg-rose-500",
  N1: "bg-violet-500",
};

export default function AkunPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [form, setForm] = useState({ display_name: "", username: "", jlpt_level: "", bio: "" });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: "error" | "success"; text: string } | null>(null);

  // Belum login → ke halaman Masuk
  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/akun");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    const sb = getSupabase();
    sb?.from("profiles")
      .select("username, display_name, jlpt_level, bio, role, is_pro, pro_until, created_at")
      .eq("id", user.id)
      .single()
      .then(({ data, error }) => {
        if (error) {
          setMsg({ kind: "error", text: "Profil belum ditemukan. Pastikan Langkah 3 (tabel profiles) sudah dijalankan." });
          return;
        }
        const p = data as Profile;
        setProfile(p);
        setForm({
          display_name: p.display_name ?? "",
          username: p.username ?? "",
          jlpt_level: p.jlpt_level ?? "",
          bio: p.bio ?? "",
        });
      });
  }, [user]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setMsg(null);
    const username = form.username.trim().toLowerCase();
    if (form.display_name.trim().length < 2) return setMsg({ kind: "error", text: "Nama tampilan minimal 2 karakter." });
    if (username && !/^[a-z0-9_]{3,30}$/.test(username))
      return setMsg({ kind: "error", text: "Username 3–30 karakter, hanya huruf kecil, angka, dan garis bawah ( _ )." });

    setSaving(true);
    const { error } = await getSupabase()!
      .from("profiles")
      .update({
        display_name: form.display_name.trim(),
        username: username || null,
        jlpt_level: form.jlpt_level || null,
        bio: form.bio.trim() || null,
      })
      .eq("id", user.id);
    setSaving(false);
    if (error) return setMsg({ kind: "error", text: authErrorId(error.message) });
    setMsg({ kind: "success", text: "Profil tersimpan ✓" });
  };

  const logout = async () => {
    await getSupabase()?.auth.signOut();
    router.replace("/");
    router.refresh();
  };

  if (loading || !user) {
    return (
      <main className="container max-w-2xl py-10">
        <div className="h-64 animate-pulse rounded-2xl border border-line bg-surface-muted" />
      </main>
    );
  }

  const name = form.display_name || user.email?.split("@")[0] || "?";
  const joined = profile ? new Date(profile.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "";
  const staff = profile?.role === "admin" || profile?.role === "moderator";
  const proActive = !!profile && (staff || (profile.is_pro && (!profile.pro_until || new Date(profile.pro_until).getTime() > Date.now())));
  const left = daysLeft(profile?.pro_until);

  return (
    <main className="container max-w-2xl py-6 sm:py-10">
      {/* Kartu identitas */}
      <section className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-500 text-2xl font-black uppercase text-white">
          {name.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-extrabold text-ink sm:text-2xl">{name}</h1>
          <p className="truncate text-sm text-ink-muted">{user.email}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {profile?.jlpt_level && (
              <span className={`rounded-md px-2 py-0.5 text-xs font-bold text-white ${LEVEL_COLOR[profile.jlpt_level] ?? "bg-gray-500"}`}>{profile.jlpt_level}</span>
            )}
            <span className={`rounded-md px-2 py-0.5 text-xs font-bold ${proActive ? "bg-amber-400 text-black" : "bg-surface-muted text-ink-muted"}`}>
              {proActive ? "★ PRO" : "Gratis"}
            </span>
            {profile && profile.role !== "member" && (
              <span className="rounded-md bg-indigo-500 px-2 py-0.5 text-xs font-bold capitalize text-white">{profile.role}</span>
            )}
          </div>
        </div>
      </section>
      {joined && <p className="mt-2 text-xs text-ink-muted">Bergabung sejak {joined}</p>}

      {/* Kartu Pro */}
      {profile && (
        <section className={`mt-4 rounded-2xl border p-4 sm:p-5 ${proActive ? "border-amber-400/60 bg-amber-400/10" : "border-line bg-surface"}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink-muted">Langganan</p>
              {proActive ? (
                <>
                  <p className="text-lg font-extrabold text-ink">★ Pro aktif</p>
                  <p className="text-sm text-ink-muted">
                    {staff ? "Akses admin (tanpa batas)" : profile.pro_until ? `Berlaku sampai ${fmtDate(profile.pro_until)} (${left} hari lagi)` : "Tanpa batas waktu"}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-lg font-extrabold text-ink">Akun Gratis</p>
                  <p className="text-sm text-ink-muted">Punya kode Pro? Masukkan di halaman Pro.</p>
                </>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/pro" className="flex h-10 items-center rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white hover:bg-brand-600">
                {proActive ? "Detail Pro" : "Lihat Pro / pakai kode"}
              </Link>
              {staff && (
                <Link href="/admin/pro" className="flex h-10 items-center rounded-xl border border-line px-4 text-sm font-semibold text-ink hover:border-brand-500">
                  Kelola Pro
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Form profil */}
      <form onSubmit={save} className="mt-6 space-y-4 rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <h2 className="text-lg font-bold text-ink">Edit Profil</h2>
        {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}

        <div>
          <label htmlFor="display_name" className={labelClass}>Nama tampilan</label>
          <input id="display_name" value={form.display_name} onChange={(e) => setForm({ ...form, display_name: e.target.value.slice(0, 50) })} className={inputClass} />
        </div>

        <div>
          <label htmlFor="username" className={labelClass}>Username <span className="font-normal text-ink-muted">(untuk komunitas)</span></label>
          <div className="flex h-11 items-center rounded-xl border border-line bg-surface-muted focus-within:border-brand-500">
            <span className="pl-3 text-ink-muted">@</span>
            <input
              id="username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 30) })}
              placeholder="mis. edo_nihongo"
              className="h-full min-w-0 flex-1 bg-transparent px-1 text-base text-ink outline-none"
            />
          </div>
        </div>

        <div>
          <span className={labelClass}>Level JLPT saat ini</span>
          <div className="grid grid-cols-6 gap-2">
            {["", ...LEVELS].map((l) => (
              <button
                key={l || "none"}
                type="button"
                onClick={() => setForm({ ...form, jlpt_level: l })}
                className={`h-10 rounded-xl text-sm font-bold transition-colors ${
                  form.jlpt_level === l ? `${l ? LEVEL_COLOR[l] : "bg-gray-500"} text-white` : "border border-line text-ink hover:border-brand-500"
                }`}
              >
                {l || "–"}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="bio" className={labelClass}>Bio singkat</label>
          <textarea
            id="bio"
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value.slice(0, 300) })}
            placeholder="mis. Operator mesin di Cikarang, target lulus N3 tahun ini."
            className="w-full resize-none rounded-xl border border-line bg-surface-muted p-3 text-base text-ink outline-none focus:border-brand-500"
          />
          <p className="mt-1 text-right text-xs tabular-nums text-ink-muted">{form.bio.length}/300</p>
        </div>

        <button type="submit" disabled={saving} className="h-11 w-full rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-50 sm:w-auto sm:px-8">
          {saving ? "Menyimpan…" : "Simpan profil"}
        </button>
      </form>

      {/* Lainnya */}
      <section className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link href="/lupa-sandi" className="flex h-11 items-center justify-center rounded-xl border border-line text-sm font-semibold text-ink transition-colors hover:border-brand-500">
          🔑 Ganti kata sandi
        </Link>
        <button type="button" onClick={logout} className="h-11 rounded-xl border border-red-500/40 text-sm font-semibold text-red-600 transition-colors hover:bg-red-500 hover:text-white dark:text-red-300">
          Keluar
        </button>
      </section>
    </main>
  );
}
