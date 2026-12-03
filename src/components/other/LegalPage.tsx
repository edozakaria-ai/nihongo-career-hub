import type { ReactNode } from "react";
import Link from "next/link";

/** Tata letak bersama untuk halaman About Us / Ketentuan / Privasi */
export function LegalPage({
  title,
  jp,
  updated,
  children,
}: {
  title: string;
  jp?: string;
  updated?: string;
  children: ReactNode;
}) {
  const links = [
    { href: "/tentang", label: "Tentang Kami" },
    { href: "/ketentuan", label: "Ketentuan Penggunaan" },
    { href: "/privasi", label: "Kebijakan Privasi" },
  ];
  return (
    <main className="container max-w-3xl py-6 sm:py-10">
      <nav aria-label="About Us" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="flex h-9 shrink-0 items-center rounded-full border border-line px-4 text-sm font-semibold text-ink transition-colors hover:border-brand-500 hover:text-brand-600"
          >
            {l.label}
          </Link>
        ))}
      </nav>
      <h1 className="flex flex-wrap items-baseline gap-2 text-2xl font-extrabold text-ink sm:text-3xl">
        {title}
        {jp && (
          <span lang="ja" className="font-jp text-base font-medium text-brand-600 dark:text-brand-300">
            {jp}
          </span>
        )}
      </h1>
      {updated && <p className="mt-1 text-sm text-ink-muted">Terakhir diperbarui: {updated}</p>}
      <div className="mt-6 space-y-6 leading-relaxed text-ink [&_h2]:mb-2 [&_h2]:text-lg [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_li]:text-ink-muted [&_p]:text-ink-muted [&_ul]:space-y-1">
        {children}
      </div>
    </main>
  );
}
