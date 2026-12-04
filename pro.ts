export const fmtDate = (iso: string | null | undefined): string =>
  iso ? new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "";

/** Sisa hari sampai tanggal tertentu (minimal 0) */
export const daysLeft = (iso: string | null | undefined): number | null =>
  iso ? Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000)) : null;

/**
 * Daftar benefit Pro — dipakai di halaman /pro dan kartu gerbang Pro.
 * ready: true = sudah bisa dipakai, false = tampil "Segera hadir".
 */
export const PRO_FEATURES: { t: string; d: string; ready: boolean }[] = [
  { t: "Dashboard belajar", d: "Progres belajar, kosakata harian, dan ringkasan hafalan dalam satu halaman", ready: true },
  { t: "JLPT Real Test", d: "Simulasi dengan timer, skor per bagian, dan analisis kelemahan", ready: false },
  { t: "Flashcard sinkron", d: "Progres tersimpan di akun, dek buatan sendiri", ready: false },
  { t: "Akses awal lowongan", d: "Lowongan baru tampil lebih dulu untuk Pro", ready: false },
  { t: "Profil Siap Kerja", d: "Badge kemampuan terverifikasi yang bisa dilihat perusahaan", ready: false },
  { t: "Pembuat CV Jepang", d: "Rirekisho & shokumu keirekisho dalam PDF", ready: false },
];
