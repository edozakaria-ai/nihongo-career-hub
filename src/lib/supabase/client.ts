"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Koneksi Supabase untuk browser.
 * Kunci diambil dari Environment Variables di Vercel:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
 */
let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || typeof window === "undefined") return null;
  client = createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  return client;
}

export const SUPABASE_NOT_READY = "Koneksi akun belum siap. Pastikan Environment Variables Supabase sudah diisi di Vercel.";

/** Ubah pesan error Supabase (bahasa Inggris) menjadi Bahasa Indonesia */
export function authErrorId(message?: string): string {
  const m = (message ?? "").toLowerCase();
  if (m.includes("invalid login credentials")) return "Email atau kata sandi salah.";
  if (m.includes("email not confirmed")) return "Email belum dikonfirmasi. Buka email Anda dan klik link konfirmasi terlebih dahulu.";
  if (m.includes("already registered") || m.includes("already been registered")) return "Email ini sudah terdaftar. Silakan masuk.";
  if (m.includes("password should be") || m.includes("weak password")) return "Kata sandi terlalu lemah. Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.";
  if (m.includes("rate limit") || m.includes("too many") || m.includes("security purposes"))
    return "Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.";
  if (m.includes("invalid email") || m.includes("unable to validate email")) return "Format email tidak valid.";
  if (m.includes("same password") || m.includes("different from the old")) return "Kata sandi baru harus berbeda dari yang lama.";
  if (m.includes("duplicate key") && m.includes("username")) return "Username sudah dipakai orang lain.";
  if (m.includes("username")) return "Username harus 3–30 karakter.";
  if (m.includes("fetch") || m.includes("network")) return "Koneksi internet bermasalah. Coba lagi.";
  return message || "Terjadi kesalahan. Coba lagi.";
}
