import Link from "next/link";

// Halaman 404 — muncul otomatis saat alamat tidak ditemukan
const LINKS = [
  { href: "/kanji", jp: "漢", label: "Kanji", color: "bg-emerald-500" },
  { href: "/kotoba", jp: "言", label: "Kotoba", color: "bg-sky-500" },
  { href: "/bunpou", jp: "文", label: "Bunpou", color: "bg-amber-500" },
  { href: "/dokkai", jp: "読", label: "Dokkai", color: "bg-rose-500" },
];

export default function NotFound() {
  return (
    <main className="container flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
      <div lang="ja" className="font-jp text-7xl font-black text-brand-500 sm:text-8xl">
        迷子
      </div>
      <p lang="ja" className="mt-2 text-sm text-ink-muted">まいご · tersesat</p>

      <h1 className="mt-6 text-2xl font-extrabold text-ink sm:text-3xl">
        404 — Halaman tidak ditemukan
      </h1>
      <p className="mt-2 max-w-md text-ink-muted">
        Sepertinya Anda tersesat. Alamatnya mungkin salah ketik atau halamannya sudah dipindah.
      </p>
      <p lang="ja" className="mt-1 text-sm text-ink-muted">
        ページが見つかりませんでした。
      </p>

      <Link
        href="/"
        className="mt-8 rounded-xl bg-brand-500 px-6 py-3 font-semibold text-white transition hover:bg-brand-600"
      >
        ← Kembali ke Beranda
      </Link>

      <p className="mt-10 text-sm font-semibold text-ink-muted">Atau lanjut belajar:</p>
      <div className="mt-3 grid w-full max-w-lg grid-cols-2 gap-3 sm:grid-cols-4">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="flex flex-col items-center gap-2 rounded-2xl border border-line p-4 transition hover:-translate-y-0.5 hover:border-brand-500"
          >
            <span lang="ja" className={`flex h-11 w-11 items-center justify-center rounded-xl font-jp text-xl font-bold text-white ${l.color}`}>
              {l.jp}
            </span>
            <span className="text-sm font-semibold text-ink">{l.label}</span>
          </Link>
        ))}
      </div>
    </main>
  );
}
