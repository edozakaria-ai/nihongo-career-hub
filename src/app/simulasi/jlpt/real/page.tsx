import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import RealTest from "@/components/tes/RealTest";

export const metadata: Metadata = pageMetadata({
  title: "JLPT Real Test",
  description: "Simulasi ujian JLPT dengan timer, skor per bagian, dan riwayat hasil (khusus Pro).",
  path: "/simulasi/jlpt/real",
});

export default function RealTestPage() {
  return (
    <main className="container py-6 sm:py-10">
      <Link href="/simulasi/jlpt" className="text-sm text-ink-muted hover:text-brand-600">← JLPT Test</Link>
      <header className="mb-6 mt-2">
        <h1 className="flex flex-wrap items-baseline gap-2 text-2xl font-extrabold text-ink sm:text-3xl">
          Real Test <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-black">★ PRO</span>
        </h1>
        <p className="mt-1 text-ink-muted">Simulasi ujian dengan timer dan skor per bagian.</p>
      </header>
      <RealTest />
    </main>
  );
}
