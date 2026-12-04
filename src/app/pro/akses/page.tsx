"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProGate } from "@/components/pro/ProGate";
import { accessInfo } from "@/lib/akses";

const DEFAULT = { feature: "Fitur Pro", description: "Fitur ini khusus anggota Pro." };

/** Halaman tujuan saat pengguna membuka fitur Pro tanpa akses: info benefit + aktivasi kode */
export default function AksesProPage() {
  const [key, setKey] = useState("");
  const [from, setFrom] = useState("/");

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setKey(p.get("fitur") || "");
    const d = p.get("dari") || "/";
    setFrom(d.startsWith("/") && !d.startsWith("//") ? d : "/");
  }, []);

  const info = accessInfo(key) ?? DEFAULT;

  return (
    <ProGate feature={info.feature} description={info.description}>
      <main className="container max-w-xl py-12 sm:py-16">
        <div className="rounded-3xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-center sm:p-8">
          <div className="text-5xl">🎉</div>
          <h1 className="mt-3 text-2xl font-extrabold text-ink">Pro aktif!</h1>
          <p className="mt-1 text-ink-muted">{info.feature} sudah bisa Anda buka.</p>
          <div className="mt-6 grid gap-2">
            <Link href={from} className="flex h-12 items-center justify-center rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600">
              Buka {info.feature}
            </Link>
            <Link href="/dashboard" className="flex h-12 items-center justify-center rounded-xl border border-line font-semibold text-ink transition-colors hover:border-brand-500">
              Ke Dashboard
            </Link>
          </div>
        </div>
      </main>
    </ProGate>
  );
}
