import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { StartLearning } from "@/components/home/StartLearning";
import { LatestJobsLive } from "@/components/home/LatestJobsLive";
import { CommunityHighlights } from "@/components/home/CommunityHighlights";
import TranslateBar from "@/components/translate/TranslateBar";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Beranda",
  description: "Belajar kanji, kotoba, bunpou, dan dokkai JLPT N5–N2 dalam Bahasa Indonesia, lalu temukan lowongan kerja berbahasa Jepang.",
  path: "/",
});

/**
 * Beranda dibuat ringkas: Hero → Kamus & Terjemah → Mulai belajar → Komunitas + Lowongan.
 * "Progres belajar" dan "Kosakata harian" dipindah ke /dashboard (fitur Pro).
 */
export default function HomePage() {
  return (
    <>
      <Hero />

      <section className="container py-8 sm:py-10">
        <TranslateBar compact />
      </section>

      <StartLearning />

      <div className="border-t border-line bg-surface-muted/40">
        <div className="container grid gap-8 py-10 sm:py-14 lg:grid-cols-2 [&>*]:min-w-0">
          <CommunityHighlights />
          <LatestJobsLive />
        </div>
      </div>
    </>
  );
}
