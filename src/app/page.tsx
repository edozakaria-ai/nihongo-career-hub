import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { StartLearning } from "@/components/home/StartLearning";
import { LatestJobsLive } from "@/components/home/LatestJobsLive";
import { CommunityHighlights } from "@/components/home/CommunityHighlights";
import TranslateBar from "@/components/translate/TranslateBar";
import { pageMetadata } from "@/lib/seo";
import styles from "./home-editorial.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Beranda",
  description: "Belajar bahasa Jepang N5–N2 dan temukan peluang karier.",
  path: "/",
});

export default function HomePage() {
  return (
    <main className={styles.home}>
      <Hero />
      <section className={`${styles.translate} container`} aria-label="Kamus dan terjemahan">
        <div className={styles.sectionKicker}>01 / KAMUS & TERJEMAH</div>
        <TranslateBar compact />
      </section>
      <StartLearning />
      <section className={styles.updates} aria-label="Kabar komunitas dan karier">
        <div className="container">
          <div className={styles.sectionKicker}>03 / DARI KOMUNITAS & KARIER</div>
          <div className={styles.updatesGrid}>
            <div className={styles.feed}><CommunityHighlights /></div>
            <div className={styles.feed}><LatestJobsLive /></div>
          </div>
        </div>
      </section>
    </main>
  );
}
