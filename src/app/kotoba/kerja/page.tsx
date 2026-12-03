"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  KOSAKATA_INDUSTRI,
  KATEGORI_INDUSTRI,
  type KategoriIndustri,
} from "../../../data/kerja/kosakata-industri";

const PER_PAGE = 12;

const CAT_STYLE: Record<KategoriIndustri, { icon: string; on: string; dot: string; chip: string }> = {
  produksi:    { icon: "⚙️", on: "border-orange-500 bg-orange-500/10",   dot: "bg-orange-500",  chip: "bg-orange-500/10 text-orange-600 dark:text-orange-300" },
  maintenance: { icon: "🔧", on: "border-sky-500 bg-sky-500/10",         dot: "bg-sky-500",     chip: "bg-sky-500/10 text-sky-600 dark:text-sky-300" },
  qc:          { icon: "🔍", on: "border-emerald-500 bg-emerald-500/10", dot: "bg-emerald-500", chip: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300" },
  gudang:      { icon: "📦", on: "border-amber-500 bg-amber-500/10",     dot: "bg-amber-500",   chip: "bg-amber-500/10 text-amber-600 dark:text-amber-300" },
  safety:      { icon: "⛑️", on: "border-rose-500 bg-rose-500/10",       dot: "bg-rose-500",    chip: "bg-rose-500/10 text-rose-600 dark:text-rose-300" },
  printing:    { icon: "🖨️", on: "border-violet-500 bg-violet-500/10",   dot: "bg-violet-500",  chip: "bg-violet-500/10 text-violet-600 dark:text-violet-300" },
};

const LEVEL_STYLE: Record<string, string> = {
  N5: "bg-emerald-500", N4: "bg-sky-500", N3: "bg-amber-500", N2: "bg-rose-500",
};

function Furigana({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\{[^}]+\})/g).map((p, i) => {
        const m = p.match(/^\{([^|]+)\|([^}]+)\}$/);
        return m ? (
          <ruby key={i}>{m[1]}<rt className="text-[10px] text-ink-muted">{m[2]}</rt></ruby>
        ) : (
          <span key={i}>{p}</span>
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
        (!s || k.word.includes(s) || k.reading.includes(s) || k.meaning.toLowerCase().includes(s) || k.en.toLowerCase().includes(s)),
    );
  }, [q, cat, level]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const items = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  const goPage = (n: number) => { setPage(n); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const cats: { key: "all" | KategoriIndustri; icon: string; label: string; n: number }[] = [
    { key: "all", icon: "🗂️", label: "Semua", n: KOSAKATA_INDUSTRI.length },
    ...(Object.keys(KATEGORI_INDUSTRI) as KategoriIndustri[]).map((c) => ({
      key: c, icon: CAT_STYLE[c].icon, label: KATEGORI_INDUSTRI[c], n: COUNT_BY_CAT[c] ?? 0,
    })),
  ];

  return (
    <main className="container py-5 sm:py-8">
      <Link href="/kotoba" className="text-sm text-ink-muted hover:text-brand-600">← Kembali ke Kotoba</Link>

      {/* Hero */}
      <section className="mt-3 rounded-2xl border border-brand-500/30 bg-gradient-to-br from-brand-500/15 via-violet-500/5 to-transparent p-4 sm:rounded-3xl sm:p-8">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-2xl sm:h-16 sm:w-16 sm:rounded-2xl sm:text-4xl">🏭</div>
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold text-ink sm:text-3xl">
              Kosakata Industri <span lang="ja" className="block text-sm font-medium text-brand-600 dark:text-brand-300 sm:inline sm:text-lg">工場の言葉</span>
            </h1>
            <p className="mt-1 hidden text-sm text-ink-muted sm:block">
              {KOSAKATA_INDUSTRI.length} istilah kerja pabrik · arti Indonesia · istilah English · contoh berfurigana
            </p>
          </div>
        </div>
      </section>

      {/* Kategori: geser horizontal di HP, grid di layar besar */}
      <section className="-mx-4 mt-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-6 sm:grid sm:grid-cols-4 sm:gap-3 sm:overflow-visible sm:px-0 lg:grid-cols-7">
        {cats.map((c) => {
          const active = cat === c.key;
          const on = c.key === "all" ? "border-brand-500 bg-brand-500/10" : CAT_STYLE[c.key].on;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => { setCat(c.key); setPage(1); }}
              className={`flex shrink-0 snap-start items-center gap-2 rounded-xl border-2 px-3 py-2 text-left transition sm:block sm:rounded-2xl sm:p-3 ${active ? on : "border-line hover:border-brand-500/50"}`}
            >
              <span className="text-xl sm:text-2xl">{c.icon}</span>
              <span className="block">
                <span className="block whitespace-nowrap text-sm font-bold text-ink sm:mt-1">{c.label}</span>
                <span className="block text-xs text-ink-muted">{c.n} kata</span>
              </span>
            </button>
          );
        })}
      </section>

      {/* Toolbar (menempel di bawah header saat di-scroll) */}
      <section className="sticky top-16 z-30 -mx-4 mt-4 border-y border-line bg-surface/95 px-4 py-3 backdrop-blur sm:top-24 sm:mx-0 sm:rounded-2xl sm:border">
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted">🔎</span>
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
            placeholder="Cari: 点検 / inspeksi / inspection"
            className="w-full rounded-xl border border-line bg-surface-muted py-2.5 pl-10 pr-3 text-base text-ink outline-none focus:border-brand-500 sm:text-sm"
          />
        </div>
        <div className="mt-2 flex items-center gap-2">
          <div className="flex flex-1 gap-1 overflow-x-auto">
            {["all", "N5", "N4", "N3", "N2"].map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => { setLevel(l); setPage(1); }}
                className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold transition ${
                  level === l ? `${l === "all" ? "bg-brand-500" : LEVEL_STYLE[l]} text-white` : "border border-line text-ink-muted"
                }`}
              >
                {l === "all" ? "Semua" : l}
              </button>
            ))}
          </div>
          <label className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-sm text-ink">
            <input type="checkbox" checked={hideMeaning} onChange={(e) => { setHideMeaning(e.target.checked); setOpened({}); }} />
            <span className="hidden sm:inline">Mode hafalan</span>
            <span className="sm:hidden">Hafalan</span>
          </label>
        </div>
      </section>

      <p className="mt-3 text-sm text-ink-muted">
        <b className="text-ink">{filtered.length}</b> kata{hideMeaning && " · ketuk kartu untuk melihat arti"}
      </p>

      {/* Kartu */}
      <section className="mt-3 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {items.map((k) => {
          const s = CAT_STYLE[k.category];
          const show = !hideMeaning || opened[k.id];
          return (
            <article
              key={k.id}
              onClick={() => hideMeaning && setOpened((o) => ({ ...o, [k.id]: !o[k.id] }))}
              className={`flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition hover:border-brand-500/50 ${hideMeaning ? "cursor-pointer" : ""}`}
            >
              <div className={`h-1.5 w-full ${s.dot}`} />
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${s.chip}`}>{s.icon} {KATEGORI_INDUSTRI[k.category]}</span>
                  <span className={`rounded-md px-2 py-0.5 text-xs font-bold text-white ${LEVEL_STYLE[k.level]}`}>{k.level}</span>
                </div>
                <div className="mt-3 text-center">
                  <div className="text-sm text-ink-muted">{k.reading}</div>
                  <div lang="ja" className="font-jp text-3xl font-bold text-ink sm:text-4xl">{k.word}</div>
                </div>
                <div className={`mt-3 text-center transition ${show ? "" : "select-none blur-md"}`}>
                  <div className="text-base font-semibold text-ink sm:text-lg">{k.meaning}</div>
                  <div className="text-sm italic text-brand-600 dark:text-brand-300">{k.en}</div>
                </div>
                <div className={`mt-3 rounded-xl bg-surface-muted p-3 text-sm transition ${show ? "" : "select-none blur-md"}`}>
                  <div lang="ja" className="leading-8 text-ink"><Furigana text={k.example} /></div>
                  <div className="mt-1 text-ink-muted">{k.exampleId}</div>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {filtered.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-line p-8 text-center text-ink-muted">
          😕 Tidak ada kata yang cocok. Coba kata kunci atau filter lain.
        </div>
      )}

      {/* Pagination: ringkas di HP, nomor lengkap di layar besar */}
      {totalPages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-2">
          <button type="button" disabled={current <= 1} onClick={() => goPage(current - 1)} className="rounded-xl border border-line px-4 py-2 text-sm text-ink disabled:opacity-30">‹</button>
          <span className="px-2 text-sm text-ink sm:hidden">Hal {current} / {totalPages}</span>
          <div className="hidden gap-2 sm:flex">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button key={n} type="button" onClick={() => goPage(n)} className={`h-9 w-9 rounded-xl text-sm font-semibold ${n === current ? "bg-brand-500 text-white" : "border border-line text-ink"}`}>{n}</button>
            ))}
          </div>
          <button type="button" disabled={current >= totalPages} onClick={() => goPage(current + 1)} className="rounded-xl border border-line px-4 py-2 text-sm text-ink disabled:opacity-30">›</button>
        </nav>
      )}
    </main>
  );
}
