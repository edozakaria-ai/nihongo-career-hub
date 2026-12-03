"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { KEIGO_VERBS, KEIGO_PHRASES, KEIGO_TEORI, KUIS_KEIGO } from "../../../data/kerja/keigo";

type Tab = "teori" | "tabel" | "frasa" | "kuis";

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

function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/* ---------- Kuis ---------- */
function Kuis() {
  const [qs, setQs] = useState(() => KUIS_KEIGO.slice(0, 10));
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const restart = () => { setQs(shuffle(KUIS_KEIGO).slice(0, 10)); setIdx(0); setPicked(null); setScore(0); };

  if (idx >= qs.length) {
    const pct = Math.round((score / qs.length) * 100);
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-line bg-surface p-6 text-center sm:p-8">
        <div className="text-5xl sm:text-6xl">{pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📚"}</div>
        <div className="mt-3 text-3xl font-extrabold text-ink">{score} / {qs.length}</div>
        <p className="mt-1 text-ink-muted">{pct >= 80 ? "素晴らしい！ Keigo Anda sudah rapi." : pct >= 60 ? "Bagus, sedikit lagi!" : "Ayo ulangi tab Dasar & Tabel."}</p>
        <button type="button" onClick={restart} className="mt-6 w-full rounded-xl bg-brand-500 px-5 py-3 font-semibold text-white hover:bg-brand-600 sm:w-auto">
          Ulangi (soal diacak)
        </button>
      </div>
    );
  }

  const q = qs[idx];
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-2 flex items-center justify-between text-sm text-ink-muted">
        <span>Soal {idx + 1} / {qs.length}</span>
        <span>Skor: <b className="text-ink">{score}</b></span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
        <div className="h-full bg-brand-500 transition-all" style={{ width: `${(idx / qs.length) * 100}%` }} />
      </div>
      <div className="mt-4 rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <p lang="ja" className="text-lg font-bold text-ink sm:text-xl">{q.q}</p>
        <div className="mt-4 grid gap-2">
          {q.options.map((o, i) => {
            const isAns = i === q.answer;
            const style =
              picked === null ? "border-line hover:border-brand-500"
              : isAns ? "border-emerald-500 bg-emerald-500/15"
              : i === picked ? "border-red-500 bg-red-500/15"
              : "border-line opacity-50";
            return (
              <button
                key={i}
                type="button"
                disabled={picked !== null}
                onClick={() => { setPicked(i); if (isAns) setScore((s) => s + 1); }}
                className={`flex min-h-[48px] items-center gap-3 rounded-xl border-2 p-3 text-left text-ink transition ${style}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-sm font-bold">{"ABCD"[i]}</span>
                <span lang="ja">{o}</span>
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <div className="mt-4 rounded-xl bg-surface-muted p-3 text-sm">
            <p className="text-ink">
              {picked === q.answer ? "✅ Benar!" : "❌ Kurang tepat."} <span className="text-ink-muted">{q.explain}</span>
            </p>
            <button type="button" onClick={() => { setIdx(idx + 1); setPicked(null); }} className="mt-3 w-full rounded-lg bg-brand-500 px-4 py-2.5 font-semibold text-white hover:bg-brand-600 sm:w-auto">
              {idx + 1 < qs.length ? "Lanjut →" : "Lihat hasil"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Halaman ---------- */
export default function KeigoPage() {
  const [tab, setTab] = useState<Tab>("teori");
  const [q, setQ] = useState("");
  const [situ, setSitu] = useState("all");
  const [hide, setHide] = useState(false);
  const [opened, setOpened] = useState<Record<string, boolean>>({});

  const verbs = useMemo(() => {
    const s = q.trim().toLowerCase();
    return KEIGO_VERBS.filter((v) => !s || v.plain.includes(s) || v.meaning.toLowerCase().includes(s) || v.sonkei.includes(s) || v.kenjou.includes(s));
  }, [q]);
  const situations = useMemo(() => Array.from(new Set(KEIGO_PHRASES.map((p) => p.situation))), []);
  const phrases = useMemo(() => KEIGO_PHRASES.filter((p) => situ === "all" || p.situation === situ), [situ]);

  const TABS: { key: Tab; icon: string; label: string; sub: string }[] = [
    { key: "teori", icon: "🧭", label: "Dasar Keigo", sub: `${KEIGO_TEORI.length} konsep` },
    { key: "tabel", icon: "📊", label: "Tabel Kata Kerja", sub: `${KEIGO_VERBS.length} kata kerja` },
    { key: "frasa", icon: "💬", label: "Santai → Sopan", sub: `${KEIGO_PHRASES.length} frasa` },
    { key: "kuis", icon: "📝", label: "Kuis", sub: "10 soal acak" },
  ];

  return (
    <main className="container py-5 sm:py-8">
      <Link href="/kotoba" className="text-sm text-ink-muted hover:text-brand-600">← Kembali ke Kotoba</Link>

      {/* Hero */}
      <section className="mt-3 rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-500/15 via-pink-500/5 to-transparent p-4 sm:rounded-3xl sm:p-8">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500 text-2xl sm:h-16 sm:w-16 sm:rounded-2xl sm:text-4xl">🙇</div>
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold text-ink sm:text-3xl">
              Keigo Praktis <span lang="ja" className="text-sm font-medium text-indigo-500 dark:text-indigo-300 sm:text-lg">敬語</span>
            </h1>
            <p className="mt-1 hidden text-sm text-ink-muted sm:block">Bahasa hormat untuk atasan, tamu, klien, telepon, dan email kerja.</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            { jp: "丁寧語", label: "Sopan dasar", c: "bg-sky-500" },
            { jp: "尊敬語", label: "Tinggikan lawan ⬆️", c: "bg-emerald-500" },
            { jp: "謙譲語", label: "Rendahkan diri ⬇️", c: "bg-rose-500" },
          ].map((k) => (
            <div key={k.jp} className="flex flex-col items-center gap-1 rounded-xl bg-surface/60 p-2 text-center sm:flex-row sm:gap-3 sm:p-3 sm:text-left">
              <span lang="ja" className={`rounded-lg px-2 py-1 text-xs font-bold text-white sm:text-sm ${k.c}`}>{k.jp}</span>
              <span className="text-[11px] leading-tight text-ink-muted sm:text-sm">{k.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Tab */}
      <nav className="mt-4 grid grid-cols-2 gap-2 sm:mt-6 sm:grid-cols-4 sm:gap-3">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`flex items-center gap-2 rounded-xl border-2 p-2.5 text-left transition sm:block sm:rounded-2xl sm:p-3 ${tab === t.key ? "border-brand-500 bg-brand-500/10" : "border-line"}`}
          >
            <span className="text-xl sm:text-2xl">{t.icon}</span>
            <span className="block min-w-0">
              <span className={`block text-sm font-bold leading-tight sm:mt-1 ${tab === t.key ? "text-brand-600 dark:text-brand-300" : "text-ink"}`}>{t.label}</span>
              <span className="block text-xs text-ink-muted">{t.sub}</span>
            </span>
          </button>
        ))}
      </nav>

      {/* DASAR */}
      {tab === "teori" && (
        <section className="mt-4 grid gap-3 sm:mt-6 sm:gap-4 md:grid-cols-2">
          {KEIGO_TEORI.map((t, n) => (
            <article key={t.id} className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500 text-sm font-bold text-white">{n + 1}</span>
                <div className="min-w-0">
                  <div lang="ja" className="text-lg font-bold text-ink sm:text-xl">{t.term}</div>
                  <div className="text-xs text-indigo-500 dark:text-indigo-300">{t.title}</div>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">{t.text}</p>
              <div lang="ja" className="mt-3 rounded-xl bg-surface-muted p-3 leading-8 text-ink"><Furigana text={t.example} /></div>
            </article>
          ))}
        </section>
      )}

      {/* TABEL */}
      {tab === "tabel" && (
        <section className="mt-4 sm:mt-6">
          <div className="relative sm:max-w-md">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted">🔎</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari: 行く / pergi / 伺う"
              className="w-full rounded-xl border border-line bg-surface-muted py-2.5 pl-10 pr-3 text-base text-ink outline-none focus:border-brand-500 sm:text-sm"
            />
          </div>

          {/* HP: kartu */}
          <div className="mt-3 grid gap-2 md:hidden" lang="ja">
            {verbs.map((v) => (
              <article key={v.id} className="rounded-xl border border-line bg-surface p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-lg font-bold text-ink">{v.plain}</span>
                  <span lang="id" className="text-xs text-ink-muted">{v.meaning}</span>
                </div>
                <dl className="mt-2 grid gap-1.5 text-sm">
                  <div className="flex gap-2"><dt className="w-16 shrink-0 rounded bg-sky-500 px-1.5 py-0.5 text-center text-xs text-white">丁寧語</dt><dd className="text-ink">{v.teinei}</dd></div>
                  <div className="flex gap-2"><dt className="w-16 shrink-0 rounded bg-emerald-500 px-1.5 py-0.5 text-center text-xs text-white">尊敬語⬆</dt><dd className="text-ink">{v.sonkei}</dd></div>
                  <div className="flex gap-2"><dt className="w-16 shrink-0 rounded bg-rose-500 px-1.5 py-0.5 text-center text-xs text-white">謙譲語⬇</dt><dd className="text-ink">{v.kenjou}</dd></div>
                </dl>
              </article>
            ))}
          </div>

          {/* Layar besar: tabel */}
          <div className="mt-4 hidden overflow-hidden rounded-2xl border border-line md:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-surface-muted text-xs text-ink-muted">
                  <th className="p-3">Biasa</th>
                  <th className="p-3"><span className="rounded bg-sky-500 px-1.5 py-0.5 text-white">丁寧語</span></th>
                  <th className="p-3"><span className="rounded bg-emerald-500 px-1.5 py-0.5 text-white">尊敬語 ⬆️</span></th>
                  <th className="p-3"><span className="rounded bg-rose-500 px-1.5 py-0.5 text-white">謙譲語 ⬇️</span></th>
                </tr>
              </thead>
              <tbody lang="ja">
                {verbs.map((v) => (
                  <tr key={v.id} className="border-t border-line">
                    <td className="p-3"><div className="font-bold text-ink">{v.plain}</div><div lang="id" className="text-xs text-ink-muted">{v.meaning}</div></td>
                    <td className="p-3 text-sky-600 dark:text-sky-300">{v.teinei}</td>
                    <td className="p-3 text-emerald-600 dark:text-emerald-300">{v.sonkei}</td>
                    <td className="p-3 text-rose-600 dark:text-rose-300">{v.kenjou}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {verbs.length === 0 && <p className="mt-4 text-center text-ink-muted">Tidak ada hasil.</p>}
          <p className="mt-3 text-xs text-ink-muted">— = bentuk khusus jarang/tidak dipakai; gunakan pola お／ご〜になる atau お／ご〜する.</p>
        </section>
      )}

      {/* FRASA */}
      {tab === "frasa" && (
        <section className="mt-4 sm:mt-6">
          <label className="mb-2 inline-flex cursor-pointer items-center gap-2 rounded-full border border-line px-3 py-1.5 text-sm text-ink">
            <input type="checkbox" checked={hide} onChange={(e) => { setHide(e.target.checked); setOpened({}); }} />
            Mode hafalan
          </label>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {["all", ...situations].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSitu(s)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${situ === s ? "border-brand-500 bg-brand-500 text-white" : "border-line text-ink"}`}
              >
                {s === "all" ? "Semua" : s}
              </button>
            ))}
          </div>
          {hide && <p className="mt-2 text-sm text-ink-muted">Tebak versi sopannya, lalu ketuk kartu untuk melihat jawaban.</p>}

          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {phrases.map((p) => {
              const show = !hide || opened[p.id];
              return (
                <article
                  key={p.id}
                  onClick={() => hide && setOpened((o) => ({ ...o, [p.id]: !o[p.id] }))}
                  className={`overflow-hidden rounded-2xl border border-line bg-surface ${hide ? "cursor-pointer" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2">
                    <span lang="ja" className="text-sm text-ink-muted line-through decoration-red-400/60">{p.casual}</span>
                    <span className="shrink-0 rounded-full bg-indigo-500 px-2 py-0.5 text-xs font-semibold text-white">{p.situation}</span>
                  </div>
                  <div className={`p-4 transition ${show ? "" : "select-none blur-md"}`}>
                    <p lang="ja" className="text-base font-semibold leading-9 text-emerald-700 dark:text-emerald-200 sm:text-lg">✅ <Furigana text={p.polite} /></p>
                    <p className="text-sm text-ink-muted">{p.meaning}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* KUIS */}
      {tab === "kuis" && (
        <section className="mt-4 sm:mt-6">
          <Kuis />
        </section>
      )}
    </main>
  );
}
