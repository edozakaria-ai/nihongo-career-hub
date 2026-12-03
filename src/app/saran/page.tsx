import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import FeedbackForm from "@/components/other/FeedbackForm";

export const metadata: Metadata = pageMetadata({
  title: "Saran & Laporan Bug",
  description: "Kirim saran fitur atau laporkan kesalahan di Nihongo Career Hub.",
  path: "/saran",
});

export default function SaranPage() {
  return (
    <main className="container max-w-2xl py-6 sm:py-10">
      <h1 className="flex flex-wrap items-baseline gap-2 text-2xl font-extrabold text-ink sm:text-3xl">
        Saran & Laporan Bug <span lang="ja" className="font-jp text-base font-medium text-brand-600 dark:text-brand-300">ご意見</span>
      </h1>
      <p className="mt-1 text-ink-muted">Setiap masukan sangat berarti untuk membuat platform ini lebih baik. ありがとうございます！</p>
      <FeedbackForm />
    </main>
  );
}
