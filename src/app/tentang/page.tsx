import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { LegalPage } from "@/components/other/LegalPage";
import { SITE_NAME } from "@/lib/info-situs";

export const metadata: Metadata = pageMetadata({
  title: "Tentang Kami",
  description: "Perkenalan Nihongo Career Hub: platform belajar bahasa Jepang untuk orang Indonesia yang ingin berkarier di perusahaan Jepang.",
  path: "/tentang",
});

const FEATURES = [
  { jp: "学", title: "Pelajaran JLPT", desc: "Kanji, Kotoba, Bunpou, dan Dokkai level N5–N2 dengan penjelasan Bahasa Indonesia dan furigana." },
  { jp: "試", title: "Latihan", desc: "Simulasi JLPT Test dan Hafalan flashcard dengan pengulangan berjarak." },
  { jp: "工", title: "Bahasa Kerja", desc: "Kosakata industri, K3/safety, dan keigo untuk situasi kerja nyata." },
  { jp: "訳", title: "Kamus & Terjemah", desc: "Terjemah otomatis Indonesia ⇄ Jepang ⇄ Inggris, lengkap dengan furigana dan input suara." },
  { jp: "職", title: "Career", desc: "Informasi lowongan bagi pencari kerja yang menguasai bahasa Jepang." },
];

export default function TentangPage() {
  return (
    <LegalPage title={`Tentang ${SITE_NAME}`} jp="私たちについて">
      <section>
        <p>
          <b className="text-ink">{SITE_NAME}</b> adalah platform belajar bahasa Jepang untuk orang Indonesia — dari JLPT N5
          sampai N2 — yang dirancang khusus untuk mereka yang ingin bekerja di perusahaan Jepang atau lingkungan kerja yang
          memakai bahasa Jepang.
        </p>
      </section>

      <section>
        <h2>Misi kami</h2>
        <p>
          Membuat belajar bahasa Jepang terasa praktis: bukan hanya lulus ujian, tetapi juga siap memakai bahasa Jepang di
          pabrik, kantor, dan saat wawancara kerja.
        </p>
      </section>

      <section>
        <h2>Apa yang ada di sini</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div key={f.title} className="flex gap-3 rounded-2xl border border-line bg-surface p-4">
              <span lang="ja" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500 font-jp text-lg font-bold text-white">
                {f.jp}
              </span>
              <div className="min-w-0">
                <p className="font-bold !text-ink">{f.title}</p>
                <p className="text-sm">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>Ikut membangun bersama</h2>
        <p>
          Platform ini terus dikembangkan. Punya ide atau menemukan kesalahan? Kirim lewat halaman{" "}
          <Link href="/saran" className="font-semibold text-brand-600 hover:underline dark:text-brand-300">
            Saran & Laporan Bug
          </Link>{" "}
          atau bergabung di{" "}
          <Link href="/komunitas" className="font-semibold text-brand-600 hover:underline dark:text-brand-300">
            Komunitas
          </Link>
          .
        </p>
        <p lang="ja" className="mt-2">一緒に頑張りましょう！</p>
      </section>
    </LegalPage>
  );
}
