"use client";

import { useMemo, useState } from "react";
import {
  KOSAKATA_INDUSTRI,
  KATEGORI_INDUSTRI,
  type KategoriIndustri,
} from "../../../data/kerja/kosakata-industri";

const PER_PAGE = 12;

// Ubah "{漢字|かんじ}" menjadi <ruby>
function Furigana({ text }: { text: string }) {
  const parts = text.split(/(\{[^}]+\})/g);
  return (
    <>
      {parts.map((p, i) => {
        const m = p.match(/^\{([^|]+)\|([^}]+)\}$/);
        if (!m) return <span key={i}>{p}</span>;
        return (
          <ruby key={i}>
            {m[1]}
            <rt className="text-[10px] text-gray-500">{m[2]}</rt>
          </ruby>
        );
      })}
    </>
  );
}

export default function KosakataIndustriPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<"all" | KategoriIndustri>("all");
  const [level, setLevel] = useState("all");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return KOSAKATA_INDUSTRI.filter(
      (k) =>
        (cat === "all" || k.category === cat) &&
        (level === "all" || k.level === level) &&
        (!s ||
          k.word.includes(s) ||
          k.reading.includes(s) ||
          k.meaning.toLowerCase().includes(s) ||
          k.en.toLowerCase().includes(s))
    );
  }, [q, cat, level]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const items = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="text-2xl font-bold">Kosakata Industri（工場の言葉）</h1>
      <p className="mb-4 text-sm text-gray-600">
        {KOSAKATA_INDUSTRI.length} istilah pabrik, maintenance, QC, gudang, K3, dan printing.
      </p>

      <div className="mb-4 flex flex-wrap gap-2">
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setPage(1); }}
          placeholder="Cari: 点検 / てんけん / inspeksi / inspection"
          className="min-w-[220px] flex-1 rounded border px-3 py-2"
        />
        <select value={cat} onChange={(e) => { setCat(e.target.value as any); setPage(1); }} className="rounded border px-3 py-2">
          <option value="all">Semua kategori</option>
          {Object.entries(KATEGORI_INDUSTRI).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <select value={level} onChange={(e) => { setLevel(e.target.value); setPage(1); }} className="rounded border px-3 py-2">
          <option value="all">Semua level</option>
          {["N5", "N4", "N3", "N2"].map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>

      <p className="mb-2 text-sm">Ditemukan: {filtered.length} kata</p>

      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((k) => (
          <div key={k.id} className="rounded-lg border p-3 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xl font-bold">{k.word}</div>
                <div className="text-sm text-gray-500">{k.reading}</div>
              </div>
              <div className="flex gap-1 text-xs">
                <span className="rounded bg-blue-100 px-2 py-0.5 text-blue-800">{k.level}</span>
                <span className="rounded bg-gray-100 px-2 py-0.5">{KATEGORI_INDUSTRI[k.category]}</span>
              </div>
            </div>
            <div className="mt-1">{k.meaning}</div>
            <div className="text-sm italic text-gray-600">EN: {k.en}</div>
            <div className="mt-2 rounded bg-gray-50 p-2 text-sm leading-8">
              <Furigana text={k.example} />
              <div className="leading-normal text-gray-600">{k.exampleId}</div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && <p className="mt-6 text-center text-gray-500">Tidak ada hasil.</p>}

      <div className="mt-6 flex items-center justify-center gap-2">
        <button type="button" disabled={current <= 1} onClick={() => setPage(current - 1)} className="rounded border px-3 py-1 disabled:opacity-40">‹ Prev</button>
        <span className="text-sm">Hal {current} / {totalPages}</span>
        <button type="button" disabled={current >= totalPages} onClick={() => setPage(current + 1)} className="rounded border px-3 py-1 disabled:opacity-40">Next ›</button>
      </div>
    </main>
  );
}
