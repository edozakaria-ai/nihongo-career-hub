import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import MiniTestSupabase from "@/components/tes/MiniTestSupabase";

export const metadata: Metadata = pageMetadata({
  title: "JLPT Mini Test",
  description: "Mini Test JLPT N5 gratis: 20 soal acak, timer 20 menit, dan hasil penilaian. Level N4–N2 sedang disiapkan.",
  path: "/simulasi/jlpt/mini",
});

export default function MiniTestPage() {
  return (
    <main className="container py-6 sm:py-10">
      <Link href="/simulasi/jlpt" className="text-sm text-ink-muted hover:text-brand-600">
        ← JLPT Test
      </Link>
      <header className="mb-6 mt-2">
        <h1 className="flex flex-wrap items-baseline gap-2 text-2xl font-extrabold text-ink sm:text-3xl">
          Mini Test
          <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] font-black text-white">GRATIS</span>
        </h1>
        <p className="mt-1 text-ink-muted">
          Mini Test N5: 20 soal dalam 20 menit. N4, N3, dan N2 sedang dipersiapkan.
        </p>
      </header>
      <MiniTestSupabase />
    </main>
  );
}
