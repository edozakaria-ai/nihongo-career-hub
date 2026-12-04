export const fmtDate = (iso: string | null | undefined): string =>
  iso ? new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "";

/** Sisa hari sampai tanggal tertentu (minimal 0) */
export const daysLeft = (iso: string | null | undefined): number | null =>
  iso ? Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000)) : null;

/** Yang didapat akun Gratis */
export const FREE_FEATURES: string[] = [
  "Kanji, Kotoba, Bunpou, Dokkai N5–N2",
  "Kamus & Terjemah (furigana + suara)",
  "JLPT Mini Test: latihan singkat dengan pembahasan langsung (perlu akun gratis)",
  "Flashcard dasar: 10 kata Kotoba & Kanji per level (perlu akun gratis)",
  "Komunitas dan lowongan kerja",
];

/**
 * Daftar benefit Pro — dipakai di halaman /pro dan kartu gerbang Pro.
 * ready: true = sudah bisa dipakai, false = tampil "Segera hadir".
 */
export const PRO_FEATURES: { t: string; d: string; ready: boolean }[] = [
  { t: "JLPT Real Test", d: "Simulasi ujian lengkap: timer, skor per bagian, analisis jawaban, dan riwayat hasil", ready: true },
  { t: "Flashcard penuh", d: "Semua kartu Kotoba & Kanji N5–N2, tanpa batas per level", ready: true },
  { t: "Kosakata khusus", d: "Kosakata Industri, K3 / Safety, dan Keigo Praktis", ready: true },
  { t: "Dashboard belajar", d: "Progres belajar, kosakata harian, dan ringkasan flashcard", ready: true },
  { t: "Riwayat skor di akun", d: "Hasil Real Test tersimpan di akun dan bisa dilihat dari perangkat mana pun", ready: false },
  { t: "Flashcard sinkron", d: "Progres tersimpan di akun, dek buatan sendiri", ready: false },
  { t: "Akses awal lowongan", d: "Lowongan baru tampil lebih dulu untuk Pro", ready: false },
  { t: "Profil Siap Kerja", d: "Badge kemampuan terverifikasi yang bisa dilihat perusahaan", ready: false },
  { t: "Pembuat CV Jepang", d: "Rirekisho & shokumu keirekisho dalam PDF", ready: false },
];
