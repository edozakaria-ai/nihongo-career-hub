import type { Metadata } from "next";
import { VOCABULARY } from "@/data";
import { pageMetadata } from "@/lib/seo";
import { parseLevelParam } from "@/lib/params";
import KotobaExplorer from "@/components/kotoba/KotobaExplorer";
import VocabSearch from "../../components/VocabSearch";
import Link from "next/link";
import LevelGate from "../../components/LevelGate";

export const metadata: Metadata = pageMetadata({
  title: "Kamus Kotoba Jepang–Indonesia",
  description: "Cari kosakata bahasa Jepang dengan kanji, hiragana, katakana, romaji, Bahasa Indonesia, atau Inggris. Lengkap dengan level JLPT, contoh kalimat berfurigana, dan daftar simpan pribadi.",
  path: "/kotoba",
});

export default function KotobaPage({
  searchParams,
}: {
  searchParams: { level?: string };
}) {
  return (
    <LevelGate
      module="kotoba"
      title="Kotoba"
      jp="言葉"
      counts={{ N5: 666, N4: 628, N3: 1644, N2: 1740 }}
    >
      <KotobaContent searchParams={searchParams} />
    </LevelGate>
  );
}
function KotobaContent({ searchParams }: { searchParams: { level?: string } }) {
  const initialLevel = parseLevelParam(searchParams.level);
  return (
    <div className="container py-8 sm:py-10">
      <header className="mb-6">
        <h1 className="flex items-baseline gap-2 text-2xl font-extrabold text-ink sm:text-3xl">
          Kotoba <span lang="ja" className="font-jp text-base font-medium text-brand-600 dark:text-brand-300">言葉</span>
        </h1>
        <Link
  href="/kotoba/kerja"
  className="mb-4 inline-block rounded bg-orange-500 px-4 py-2 text-white hover:bg-orange-600"
>
  🏭 Kosakata Industri (110 kata) →
</Link>
        <p className="mt-1 text-ink-muted">Mesin pencarian kosakata. Kosakata tersimpan dan riwayat pencarian disimpan di perangkat ini.</p>
      </header>
      <KotobaSearch key={initialLevel} items={VOCABULARY} initialLevel={initialLevel} />
      <p className="mt-8 text-xs text-ink-muted">
        Data kosakata saat ini adalah contoh orisinal platform. Integrasi kamus berlisensi terbuka akan menyertakan atribusi sumber.
      </p>
    </div>
  );
}
