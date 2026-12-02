"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  KOSAKATA_INDUSTRI,
  KATEGORI_INDUSTRI,
  type KategoriIndustri,
} from "../../../data/kerja/kosakata-industri";

const PER_PAGE = 12;

// Tema warna & ikon per kategori
const CAT_STYLE: Record<KategoriIndustri, { icon: string; ring: string; bg: string; text: string; dot: string }> = {
  produksi:    { icon: "⚙️", ring: "border-orange-500/50", bg: "bg-orange-500/10", text: "text-orange-300", dot: "bg-orange-500" },
  maintenance: { icon: "🔧", ring: "border-sky-500/50",    bg: "bg-sky-500/10",    text: "text-sky-300",    dot: "bg-sky-500" },
  qc:          { icon: "🔍", ring: "border-emerald-500/50",bg: "bg-emerald-500/10",text: "text-emerald-300",dot: "bg-emerald-500" },
  gudang:      { icon: "📦", ring: "border-amber-500/50",  bg: "bg-amber-500/10",  text: "text-amber-300",  dot: "bg-amber-500" },
  safety:      { icon: "⛑️", ring: "border-rose-500/50",   bg: "bg-rose-500/10",   text: "text-rose-300",   dot: "bg-rose-500" },
  printing:    { icon: "🖨️", ring: "border-violet-500/50", bg: "bg-violet-500/10", text: "text-violet-300", dot: "bg-violet-500" },
};

const LEVEL_STYLE: Record<string, string> = {
  N5: "bg-emerald-500",
  N4: "bg-sky-500",
  N3: "bg-amber-500",
  N2: "bg-rose-500",
};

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
            <rt className="text-[10px] text-gray-400">{m[2]}</rt>
          </ruby>
        );
      })}
    </>
  );
}

const COUNT_BY_CAT = KOSAKATA_INDUSTRI.reduce<Record<string, number>>((acc, k) => {
  acc[k.category] = (acc[k.category] ?? 0) + 1;
  return acc;
}, {});

export default function KosakataIndustriPage() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<"all" | KategoriIndustri>("all");
  const [level, setLevel] = useState("all");
  const [page, setPage] = useState(1);
  const [hideMeaning, setHideMeaning] = useState(false);
  const [opened, setOpened] = useState<Record<string, boolean>>({});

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

  const reset = () => setPage(1);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      {/* Breadcrumb */}
      <Link href="/kotoba" className="text-sm text-gray-400 hover:text-orange-400">
        ← Kembali ke Kotoba
      </Link>

      {/* Hero */}
      <section className="mt-4 overflow-hidden rounded-3xl border border-orange-500/30 bg-gradient-to-br from-orange-500/20 via-violet-500/10 to-transparent p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-500 text-4xl shadow-lg shadow-orange-500/30">
            🏭
          </div>
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">
              Kosakata Industri{" "}
              <span lang="ja" className="text-lg font-medium text-orange-300">工場の言葉</span>
            </h1>
            <p className="mt-1 text-sm text-gray-300">
              {KOSAKATA_INDUSTRI.length} istilah kerja pabrik · arti Indonesia · istilah English · contoh berfurigana
            </p>
          </div>
        </div>
      </section>

      {/* Kategori */}
      <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
        <button
          type="button"
          onClick={() => { setCat("all"); reset(); }}
          className={`rounded-2xl border-2 p-3 text-left transition ${
            cat === "all" ? "border-white/60 bg-white/10" : "border-white/10 hover:border-white/30"
          }`}
        >
          <div className="text-2xl">🗂️</div>
          <div className="mt-1 text-sm font-bold">Semua</div>
          <div className="text-xs text-gray-400">{KOSAKATA_INDUSTRI.length} kata</div>
        </button>
        {(Object.keys(KATEGORI_INDUSTRI) as KategoriIndustri[]).map((c) => {
          const s = CAT_STYLE[c];
          const active = cat === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => { setCat(c); reset(); }}
              className={`rounded-2xl border-2 p-3 text-left transition ${
                active ? `${s.ring} ${s.bg}` : "border-white/10 hover:border-white/30"
              }`}
            >
              <div className="text-2xl">{s.icon}</div>
              <div className={`mt-1 text-sm font-bold ${active ? s.text : ""}`}>{KATEGORI_INDUSTRI[c]}</div>
              <div className="text-xs text-gray-400">{COUNT_BY_CAT[c] ?? 0} kata</div>
            </button>
          );
        })}
      </section>

      {/* Toolbar */}
      <section className="sticky top-0 z-10 mt-6 rounded-2xl border border-white/10 bg-[#141418]/90 p-3 backdrop-blur">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">🔎</span>
            <input
              value={q}
              onChange={(e) => { setQ(e.target.value); reset(); }}
              placeholder="Cari: 点検 / てんけん / inspeksi / inspection"
              className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 pl-10 pr-3 outline-none focus:border-orange-500"
            />
          </div>
          <div className="flex gap-1">
            {["all", "N5", "N4", "N3", "N2"].map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => { setLevel(l); reset(); }}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${
                  level === l
                    ? `${l === "all" ? "bg-orange-500" : LEVEL_STYLE[l]} text-white`
                    : "border border-white/15 text-gray-300 hover:bg-white/10"
                }`}
              >
                {l === "all" ? "Semua" : l}
              </button>
            ))}
          </div>
          <label className="flex cursor-pointer items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-sm">
            <input type="checkbox" checked={hideMeaning} onChange={(e) => { setHideMeaning(e.target.checked); setOpened({}); }} />
            Mode hafalan
          </label>
        </div>
      </section>

      <p className="mt-4 text-sm text-gray-400">
        Menampilkan <b className="text-white">{filtered.length}</b> kata
        {hideMeaning && " · klik kartu untuk melihat arti"}
      </p>

      {/* Kartu */}
      <section className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((k) => {
          const s = CAT_STYLE[k.category];
          const show = !hideMeaning || opened[k.id];
          return (
            <article
              key={k.id}
              onClick={() => hideMeaning && setOpened((o) => ({ ...o, [k.id]: !o[k.id] }))}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition hover:-translate-y-0.5 hover:border-white/25 hover:shadow-xl ${
                hideMeaning ? "cursor-pointer" : ""
              }`}
            >
              <div className={`h-1.5 w-full ${s.dot}`} />
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${s.bg} ${s.text}`}>
                    {s.icon} {KATEGORI_INDUSTRI[k.category]}
                  </span>
                  <span className={`rounded-md px-2 py-0.5 text-xs font-bold text-white ${LEVEL_STYLE[k.level]}`}>
                    {k.level}
                  </span>
                </div>

                <div className="mt-4 text-center">
                  <div className="text-sm text-gray-400">{k.reading}</div>
                  <div lang="ja" className="text-4xl font-bold tracking-wide">{k.word}</div>
                </div>

                <div className={`mt-4 text-center transition ${show ? "" : "select-none blur-md"}`}>
                  <div className="text-lg font-semibold">{k.meaning}</div>
                  <div className="text-sm italic text-orange-300">{k.en}</div>
                </div>

                <div className={`mt-4 rounded-xl bg-black/30 p-3 text-sm transition ${show ? "" : "select-none blur-md"}`}>
                  <div lang="ja" className="leading-8"><Furigana text={k.example} /></div>
                  <div className="mt-1 text-gray-400">{k.exampleId}</div>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {filtered.length === 0 && (
        <div className="mt-10 rounded-2xl border border-dashed border-white/15 p-10 text-center text-gray-400">
          😕 Tidak ada kata yang cocok. Coba kata kunci atau filter lain.
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            disabled={current <= 1}
            onClick={() => { setPage(current - 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className="rounded-xl border border-white/15 px-3 py-2 text-sm hover:bg-white/10 disabled:opacity-30"
          >
            ‹ Sebelumnya
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => { setPage(n); window.scrollTo({ top: 0, behavior: "smooth" }); }}
              className={`h-9 w-9 rounded-xl text-sm font-semibold ${
                n === current ? "bg-orange-500 text-white" : "border border-white/15 hover:bg-white/10"
              }`}
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            disabled={current >= totalPages}
            onClick={() => { setPage(current + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className="rounded-xl border border-white/15 px-3 py-2 text-sm hover:bg-white/10 disabled:opacity-30"
          >
            Berikutnya ›
          </button>
        </nav>
      )}
    </main>
  );
}
