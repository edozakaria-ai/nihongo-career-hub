import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import ForumHome from "@/components/forum/ForumHome";

export const metadata: Metadata = pageMetadata({
  title: "Komunitas",
  description: "Forum komunitas Nihongo Career Hub: berbagi pelajaran bahasa Jepang, tanya jawab, video belajar, dan cari teman kaiwa.",
  path: "/komunitas",
});

export default function KomunitasPage() {
  return <ForumHome />;
}
