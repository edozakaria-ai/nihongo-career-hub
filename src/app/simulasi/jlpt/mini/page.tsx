import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import MiniTest from "@/components/tes/MiniTest";

export const metadata: Metadata = pageMetadata({
  title: "JLPT Mini Test",
  description: "Latihan singkat soal JLPT N5–N2 dengan pembahasan langsung. Gratis.",
  path: "/simulasi/jlpt/mini",
});

export default function MiniTestPage() {
  return (
    <main className="container py-6 sm:py-10">
      <Link href="/simulasi/jlpt" className="text-sm text-ink-muted hover:text-brand-600">← JLPT Test</Link>
      <header className="mb-6 mt-2">
        <h1 className="flex flex-wrap items-baseline gap-2 text-2xl font-extrabold text-ink sm:text-3xl">
          Mini Test <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] font-black text-white">GRATIS</span>
        </h1>
        <p className="mt-1 text-ink-muted">Latihan singkat dengan pembahasan langsung.</p>
      </header>
      <MiniTest />
    </main>
  );
}
