import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import LevelGate from "../../components/LevelGate";
import KanjiContent from "./KanjiContent";

export const metadata: Metadata = pageMetadata({
  title: "Kanji Jepang per Level JLPT",
  description: "Belajar kanji N5 sampai N2 dengan arti Bahasa Indonesia, onyomi, kunyomi, dan contoh kata.",
  path: "/kanji",
});

export default function KanjiPage({
  searchParams,
}: {
  searchParams: { level?: string };
}) {
  return (
    <LevelGate module="kanji" title="Kanji" jp="漢字">
      <KanjiContent searchParams={searchParams} />
    </LevelGate>
  );
}
