"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Halaman masuk lama modul Career dihentikan.
 * Pengunjung diarahkan ke sistem akun utama (/login atau /register).
 */
export default function CareerMasukRedirect() {
  const router = useRouter();
  useEffect(() => {
    const mode = new URLSearchParams(window.location.search).get("mode");
    router.replace(mode === "daftar" ? "/register" : "/login?next=/career");
  }, [router]);
  return (
    <main className="container py-20 text-center text-ink-muted">
      Mengalihkan…
    </main>
  );
}
