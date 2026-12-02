import type { Metadata } from "next";
import { VOCABULARY } from "@/data";
import { pageMetadata } from "@/lib/seo";
import { parseLevelParam } from "@/lib/params";
import { KotobaSearch } from "@/components/kotoba/KotobaSearch";
import LevelGate from "../../components/LevelGate";

export const metadata: Metadata = pageMetadata({
  title: "Kamus Kotoba Jepang-Indonesia",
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
      specials={[
        {
          href: "/kotoba/kerja",
          icon: "🏭",
          title: "Kosakata Industri",
          jp: "工場の言葉",
          desc: "Produksi, maintenance, QC, gudang, K3, printing.",
          count: 110,
        },
             {
       href: "/kotoba/k3",
       icon: "⛑️",
       title: "K3 / Safety",
       jp: "安全第一",
       desc: "Rambu, instruksi darurat, budaya K3 & kuis.",
       count: 30,
     },
             {
       href: "/kotoba/keigo",
       icon: "🙇",
       title: "Keigo Praktis",
       jp: "敬語",
       desc: "Sonkeigo, kenjougo, frasa kantor & kuis.",
       count: 30,
     },
      ]}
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
        <p className="mt-1 text-ink-muted">Mesin pencarian kosakata. Kosakata tersimpan dan riwayat pencarian disimpan di perangkat ini.</p>
      </header>
      <KotobaSearch key={initialLevel} items={VOCABULARY} initialLevel={initialLevel} />
      <p className="mt-8 text-xs text-ink-muted">
        Data kosakata saat ini adalah contoh orisinal platform. Integrasi kamus berlisensi terbuka akan menyertakan atribusi sumber.
      </p>
    </div>
  );
}
