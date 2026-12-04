import Link from "next/link";

/** Hero Beranda — ringkas, terang, satu pesan + dua tombol */
export function Hero() {
  const points = ["Level N5 – N2", "Furigana otomatis", "Kamus, terjemah & suara"];

  return (
    <section className="relative overflow-hidden border-b border-line bg-gradient-to-b from-brand-500/10 via-brand-500/[0.03] to-transparent">
      <div className="container py-12 sm:py-16 lg:py-20">
        <p className="inline-flex h-8 items-center rounded-full border border-brand-500/30 bg-surface px-3 text-xs font-bold text-brand-600 dark:text-brand-300">
          <span lang="ja" className="mr-2 font-jp">日本語</span> Untuk pelajar &amp; pencari kerja Indonesia
        </p>

        <h1 className="mt-5 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
          Belajar bahasa Jepang,{" "}
          <span className="text-brand-600 dark:text-brand-300">lalu bangun kariermu.</span>
        </h1>

        <p className="mt-4 max-w-2xl text-base text-ink-muted sm:text-lg">
          Kanji, kotoba, bunpou, dokkai, dan latihan JLPT dalam Bahasa Indonesia — lengkap dengan lowongan kerja yang membutuhkan bahasa Jepang.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <a
            href="#mulai-belajar"
            className="flex h-12 items-center justify-center rounded-xl bg-brand-500 px-8 font-semibold text-white shadow-sm transition-colors hover:bg-brand-600"
          >
            Mulai Belajar
          </a>
          <Link
            href="/career"
            className="flex h-12 items-center justify-center rounded-xl border border-line bg-surface px-8 font-semibold text-ink transition-colors hover:border-brand-500 hover:text-brand-600"
          >
            Cari Pekerjaan
          </Link>
        </div>

        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-muted">
          {points.map((p) => (
            <li key={p} className="flex items-center gap-2">
              <span className="text-brand-500" aria-hidden="true">✓</span>
              {p}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
