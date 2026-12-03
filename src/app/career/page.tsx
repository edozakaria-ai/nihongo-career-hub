import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import CareerBoard from "@/components/career/CareerBoard";

export const metadata: Metadata = pageMetadata({
  title: "Lowongan Kerja Berbahasa Jepang",
  description: "Cari lowongan interpreter, translator, operator pabrik, dan pekerjaan lain yang membutuhkan bahasa Jepang. Perusahaan bisa memasang lowongan gratis.",
  path: "/career",
});

export default function CareerPage() {
  return <CareerBoard />;
}
