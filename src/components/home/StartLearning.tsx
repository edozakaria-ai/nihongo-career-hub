import Link from "next/link";
import styles from "@/app/home-editorial.module.css";

const lessons = [
  { href: "/kanji", no: "01", jp: "漢字", title: "Kanji", desc: "Mengenali karakter dan cara membacanya." },
  { href: "/kotoba", no: "02", jp: "言葉", title: "Kotoba", desc: "Memperluas kosakata sehari-hari dan kerja." },
  { href: "/bunpou", no: "03", jp: "文法", title: "Bunpou", desc: "Memahami pola dan struktur kalimat." },
  { href: "/dokkai", no: "04", jp: "読解", title: "Dokkai", desc: "Melatih pemahaman bacaan bertahap." },
];

export function StartLearning() {
  return (
    <section id="mulai-belajar" className={`${styles.learning} container`}>
      <div className={styles.sectionKicker}>02 / BELAJAR BERTAHAP</div>
      <div className={styles.sectionHeading}>
        <div><h2>Mulai dari yang ingin<br />Anda kuasai.</h2><p>Materi N5–N2, disusun agar mudah dijelajahi.</p></div>
        <span className={styles.sectionJapanese}>学ぶことから、始めよう。</span>
      </div>
      <div className={styles.lessonGrid}>
        {lessons.map(item => (
          <Link href={item.href} key={item.no} className={styles.lesson}>
            <span className={styles.lessonNumber}>{item.no} / LEARNING</span>
            <span className={styles.lessonJapanese} lang="ja">{item.jp}</span>
            <span className={styles.lessonTitle}>{item.title} <span aria-hidden="true">↗</span></span>
            <span className={styles.lessonDesc}>{item.desc}</span>
          </Link>
        ))}
      </div>
      <div className={styles.practiceGrid}>
        <Link href="/simulasi/jlpt" className={styles.practice}><span>01 / PRACTICE</span><strong>Simulasi Test</strong><small>Mini Test gratis & Real Test Pro</small><b aria-hidden="true">↗</b></Link>
        <Link href="/flashcard" className={styles.practice}><span>02 / REVIEW</span><strong>Flashcard</strong><small>Ulangi dan ingat lebih lama</small><b aria-hidden="true">↗</b></Link>
      </div>
    </section>
  );
}
