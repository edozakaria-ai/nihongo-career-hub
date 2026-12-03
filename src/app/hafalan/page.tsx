import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import FlashcardApp from "@/components/hafalan/FlashcardApp";

export const metadata: Metadata = pageMetadata({
  title: "Hafalan Pintar (Flashcard JLPT)",
  description: "Flashcard kosakata dan kanji JLPT N5–N2 dengan sistem pengulangan berjarak: kata yang sering lupa muncul lebih sering.",
  path: "/hafalan",
});

export default function HafalanPage() {
  return (
    <main className="container py-6 sm:py-10">
      <header className="mb-6">
        <h1 className="flex items-baseline gap-2 text-2xl font-extrabold text-ink sm:text-3xl">
          Hafalan Pintar <span lang="ja" className="font-jp text-base font-medium text-brand-600 dark:text-brand-300">復習</span>
        </h1>
        <p className="mt-1 text-ink-muted">Ulangi sedikit setiap hari. Kartu yang sulit akan muncul lebih sering sampai benar-benar hafal.</p>
      </header>
      <FlashcardApp />
    </main>
  );
}
