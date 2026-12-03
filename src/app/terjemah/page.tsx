import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import TranslateBar from "@/components/translate/TranslateBar";

export const metadata: Metadata = pageMetadata({
  title: "Kamus & Terjemah Jepang-Indonesia",
  description: "Cari kosakata bahasa Jepang dan terjemahkan kalimat Indonesia ⇄ Jepang ⇄ Inggris, lengkap dengan suara pengucapan.",
  path: "/terjemah",
});

export default function TerjemahPage() {
  return (
    <main className="container py-6 sm:py-10">
      <header className="mb-5">
        <h1 className="flex items-baseline gap-2 text-2xl font-extrabold text-ink sm:text-3xl">
          Kamus & Terjemah <span lang="ja" className="font-jp text-base font-medium text-brand-600 dark:text-brand-300">翻訳</span>
        </h1>
        <p className="mt-1 text-ink-muted">
          Ketik kata untuk mencari di kamus, atau ketik kalimat lalu tekan <b>Terjemahkan</b> (Ctrl + Enter).
        </p>
      </header>
      <TranslateBar />
      <p className="mt-4 text-xs text-ink-muted">
        Terjemahan kalimat menggunakan layanan MyMemory (gratis, kuota harian terbatas). Hasil kamus berasal dari data Nihongo Career Hub.
      </p>
    </main>
  );
}
