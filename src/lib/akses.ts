import { MAIN_NAV } from "@/lib/constants";

/**
 * PUSAT PENGATURAN AKSES — ubah di sini kalau ingin menambah / mengurangi halaman khusus Pro.
 * Halaman di daftar PRO_AREAS dikunci: pengunjung Gratis / belum masuk diarahkan ke halaman info Pro.
 */

// ===== Alamat Simulasi Test =====
export const JLPT_HOME_HREF = "/simulasi/jlpt";
export const MINI_TEST_HREF = "/simulasi/jlpt/mini";
export const REAL_TEST_HREF = "/simulasi/jlpt/real";

/** true = Mini Test hanya untuk yang sudah masuk (akun gratis cukup). false = terbuka untuk semua pengunjung */
export const MINI_TEST_REQUIRES_LOGIN = true;

// Alamat halaman "Latihan JLPT" LAMA (diambil otomatis dari menu utama) — tetap dikunci sebagai area Pro
const OLD_JLPT = MAIN_NAV.find((i) => /latihan|jlpt/i.test(i.label));
export const JLPT_HREF = OLD_JLPT && OLD_JLPT.href.length > 1 ? OLD_JLPT.href : "/latihan";

/** Jumlah kartu Flashcard per level (Kotoba & Kanji) untuk akun Gratis */
export const FREE_CARDS_PER_LEVEL = 10;

export type ProArea = { href: string; key: string; feature: string; description: string };

const REAL_TEST_INFO = {
  key: "real-test",
  feature: "JLPT Real Test",
  description: "Simulasi ujian lengkap: timer, tanpa pembahasan sampai selesai, skor per bagian, dan riwayat hasil.",
};

export const PRO_AREAS: ProArea[] = [
  { href: REAL_TEST_HREF, ...REAL_TEST_INFO },
  // halaman Latihan JLPT lama ikut dikunci (kecuali alamatnya sudah di dalam /simulasi)
  ...(JLPT_HREF.startsWith("/simulasi") ? [] : [{ href: JLPT_HREF, ...REAL_TEST_INFO }]),
  {
    href: "/kotoba/kerja",
    key: "industri",
    feature: "Kosakata Industri",
    description: "Istilah produksi, maintenance, QC, gudang, K3, dan printing lengkap dengan contoh kalimat berfurigana.",
  },
  {
    href: "/kotoba/k3",
    key: "k3",
    feature: "K3 / Safety",
    description: "Rambu keselamatan, instruksi darurat, budaya K3, dan kuis dalam bahasa Jepang.",
  },
  {
    href: "/kotoba/keigo",
    key: "keigo",
    feature: "Keigo Praktis",
    description: "Sonkeigo, kenjougo, frasa kantor, dan kuis untuk situasi kerja nyata.",
  },
];

/** Informasi tambahan untuk halaman /pro/akses (selain PRO_AREAS) */
export const EXTRA_ACCESS: Record<string, { feature: string; description: string }> = {
  "flashcard-pro": {
    feature: "Flashcard penuh",
    description: "Buka semua kartu Kotoba dan Kanji N5–N2, dek Kosakata Industri, dan dek ⭐ Tersimpan.",
  },
};

export const accessInfo = (key: string): { feature: string; description: string } | null => {
  const area = PRO_AREAS.find((a) => a.key === key);
  if (area) return { feature: area.feature, description: area.description };
  return EXTRA_ACCESS[key] ?? null;
};

/** Cari area Pro yang cocok dengan alamat halaman (termasuk sub-halaman) */
export const proAreaFor = (pathname: string): ProArea | null =>
  PRO_AREAS.find((a) => a.href.length > 1 && (pathname === a.href || pathname.startsWith(`${a.href}/`))) ?? null;
