import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Karier Penerjemah & Interpreter Jepang",
  description: "Cari dan pasang lowongan penerjemah, interpreter, dan pekerjaan berbahasa Jepang. Khusus anggota terdaftar.",
  robots: { index: false, follow: false },
};

export default function CareerLayout({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:py-8">{children}</div>;
}
