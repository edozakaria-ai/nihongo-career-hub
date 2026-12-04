import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import JlptLanding from "@/components/tes/JlptLanding";

export const metadata: Metadata = pageMetadata({
  title: "Simulasi Test JLPT",
  description: "Latihan soal JLPT N5–N2: Mini Test gratis dan Real Test dengan timer untuk anggota Pro.",
  path: "/simulasi/jlpt",
});

export default function JlptPage() {
  return <JlptLanding />;
}
