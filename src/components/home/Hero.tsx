import Link from "next/link";
import styles from "@/app/home-editorial.module.css";

export function Hero() {
  return (
    <section className={styles.hero}>
      <div className={`container ${styles.heroInner}`}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}><span className={styles.dot} /> NIHONGO CAREER HUB <span className={styles.eyebrowDivider}>/</span> 日本語を学ぶ</p>
          <h1 className={styles.heroTitle}>Bahasa Jepang<br /><span>untuk langkah</span><br />berikutnya.</h1>
          <p className={styles.heroLead}>Dari kanji pertama hingga percakapan di tempat kerja. Belajar dengan arah yang jelas, lalu temukan peluang karier yang sesuai.</p>
          <div className={styles.heroActions}>
            <a className={styles.primaryAction} href="#mulai-belajar">Jelajahi materi <span aria-hidden="true">↗</span></a>
            <Link className={styles.secondaryAction} href="/career">Lihat lowongan <span aria-hidden="true">→</span></Link>
          </div>
        </div>
        <div className={styles.heroAside} aria-hidden="true">
          <div className={styles.asideNumber}>日本語</div>
          <div className={styles.asideRule} />
          <p>LEARN THE LANGUAGE.<br />BUILD THE FUTURE.</p>
          <span>JLPT N5 — N2 / CAREER</span>
        </div>
      </div>
    </section>
  );
}
