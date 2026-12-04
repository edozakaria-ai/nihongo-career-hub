import { MAIN_NAV } from "@/lib/constants";

/**
 * PUSAT PENGATURAN AKSES — ubah di sini kalau ingin menambah / mengurangi halaman khusus Pro.
 * Halaman di daftar PRO_AREAS dikunci: pengunjung Gratis / belum masuk diarahkan ke halaman info Pro.
 */

// Alamat halaman Latihan JLPT diambil otomatis dari menu utama (sama seperti di Header)
const OLD_JLPT = MAIN_NAV.find((i) => /latihan|jlpt/i.test(i.label));
export const JLPT_HREF = OLD_JLPT && OLD_JLPT.href.length > 1 ? OLD_JLPT.href : "/latihan";

/** Jumlah kartu Flashcard per level (Kotoba & Kanji) untuk akun Gratis */
export const FREE_CARDS_PER_LEVEL = 10;

export type ProArea = { href: string; key: string; feature: string; description: string };

export const PRO_AREAS: ProArea[] = [
  {
    href: JLPT_HREF,
    key: "real-test",
    feature: "JLPT Real Test",
    description: "Simulasi soal JLPT N5–N2 untuk mengukur kemampuan Anda.",
  },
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
