import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import LevelGate from "../../components/LevelGate";
import BunpouContent from "./BunpouContent";

export const metadata: Metadata = pageMetadata({
  title: "Bunpou (Tata Bahasa) Jepang per Level JLPT",
  description: "Pola tata bahasa Jepang N5 sampai N2 dengan penjelasan Bahasa Indonesia dan contoh kalimat berfurigana.",
  path: "/bunpou",
});

export default function BunpouPage({
  searchParams,
}: {
  searchParams: { level?: string };
}) {
  return (
    <LevelGate module="bunpou" title="Bunpou" jp="文法">
      <BunpouContent searchParams={searchParams} />
    </LevelGate>
  );
}
