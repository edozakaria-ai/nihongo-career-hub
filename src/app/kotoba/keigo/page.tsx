"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { KEIGO_VERBS, KEIGO_PHRASES, KEIGO_TEORI, KUIS_KEIGO } from "../../../data/kerja/keigo";

type Tab = "teori" | "tabel" | "frasa" | "kuis";

const SITU_COLOR: Record<string, string> = {
  Telepon: "bg-sky-500",
  "Menerima perintah": "bg-emerald-500",
  "Minta maaf": "bg-rose-500",
  Bertanya: "bg-amber-500",
  Meminta: "bg-violet-500",
  Konfirmasi: "bg-teal-500",
  "Pulang kerja": "bg-indigo-500",
  Salam: "bg-orange-500",
  "Email/Telepon": "bg-cyan-500",
  Izin: "bg-pink-500",
  Menawarkan: "bg-lime-600",
  Menjawab: "bg-slate-500",
  Email: "bg-blue-500",
  "Email/Salam": "bg-fuchsia-500",
};

// Ubah "{漢字|かんじ}" menjadi <ruby>
function Furigana({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\{[^}]+\})/g).map((p, i) => {
        const m = p.match(/^\{([^|]+)\|([^}]+)\}$/);
        return m ? (
          <ruby key={i}>
            {m[1]}
            <rt className="text-[10px] text-gray-400">{m[2]}</rt>
          </ruby>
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

  const restart = () => {
    setQs(shuffle(KUIS_KEIGO).slice(0, 10));
    setIdx(0);
    setPicked(null);
    setScore(0);
  };

  if (idx >= qs.length) {
    const pct = Math.round((score / qs.length) * 100);
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center">
        <div className="text-6xl">{pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📚"}</div>
        <div className="mt-3 text-3xl font-extrabold">
          {score} / {qs.length}
        </div>
        <p className="mt-1 text-gray-400">
          {pct >= 80 ? "素晴らしい！ Keigo Anda sudah rapi." : pct >= 60 ? "Bagus, sedikit lagi!" : "Ayo ulangi tab Teori & Tabel."}
        </p>
        <button type="button" onClick={restart} className="mt-6 rounded-xl bg-orange-500 px-5 py-2.5 font-semibold text-white hover:bg-orange-600">
          Ulangi (soal diacak)
        </button>
      </div>
    );
  }

  const q = qs[idx];
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex items-center justify-between text-sm text-gray-400">
        <span>
          Soal {idx + 1} / {qs.length}
        </span>
        <span>
          Skor: <b className="text-white">{score}</b>
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full bg-orange-500 transition-all" style={{ width: `${(idx / qs.length) * 100}%` }} />
      </div>
      <div className="mt-5 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
        <p lang="ja" className="text-xl font-bold">
          {q.q}
        </p>
        <div className="mt-5 grid gap-2">
          {q.options.map((o, i) => {
            const isAns = i === q.answer;
            const style =
              picked === null
                ? "border-white/15 hover:border-orange-400 hover:bg-white/5"
                : isAns
                ? "border-emerald-500 bg-emerald-500/15"
                : i === picked
                ? "border-red-500 bg-red-500/15"
                : "border-white/10 opacity-50";
            return (
              <button
                key={i}
                type="button"
                disabled={picked !== null}
                onClick={() => {
                  setPicked(i);
                  if (isAns) setScore((s) => s + 1);
                }}
                className={`flex items-center gap-3 rounded-xl border-2 p-3 text-left transition ${style}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sm font-bold">{"ABCD"[i]}</span>
                <span lang="ja">{o}</span>
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-black/30 p-3 text-sm">
            <span>
              {picked === q.answer ? "✅ Benar!" : "❌ Kurang tepat."} <span className="text-gray-400">{q.explain}</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setIdx(idx + 1);
                setPicked(null);
              }}
              className="rounded-lg bg-orange-500 px-4 py-2 font-semibold text-white hover:bg-orange-600"
            >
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
    return KEIGO_VERBS.filter(
      (v) => !s || v.plain.includes(s) || v.meaning.toLowerCase().includes(s) || v.sonkei.includes(s) || v.kenjou.includes(s),
    );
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
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/kotoba" className="text-sm text-gray-400 hover:text-orange-400">
        ← Kembali ke Kotoba
      </Link>

      {/* Hero */}
      <section className="mt-4 overflow-hidden rounded-3xl border border-indigo-500/30 bg-gradient-to-br from-indigo-500/20 via-pink-500/10 to-transparent p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500 text-4xl shadow-lg shadow-indigo-500/30">🙇</div>
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">
              Keigo Praktis{" "}
              <span lang="ja" className="text-lg font-medium text-indigo-300">
                敬語
              </span>
            </h1>
            <p className="mt-1 text-sm text-gray-300">Bahasa hormat untuk atasan, tamu, klien, telepon, dan email kerja.</p>
          </div>
        </div>
        {/* Ringkasan 3 jenis */}
        <div className="mt-5 grid gap-2 sm:grid-cols-3">
          {[
            { jp: "丁寧語", label: "Sopan dasar", c: "bg-sky-500" },
            { jp: "尊敬語", label: "Tinggikan orang lain ⬆️", c: "bg-emerald-500" },
            { jp: "謙譲語", label: "Rendahkan diri sendiri ⬇️", c: "bg-rose-500" },
          ].map((k) => (
            <div key={k.jp} className="flex items-center gap-3 rounded-xl bg-black/30 p-3">
              <span lang="ja" className={`rounded-lg px-2 py-1 text-sm font-bold text-white ${k.c}`}>
                {k.jp}
              </span>
              <span className="text-sm text-gray-300">{k.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Tab */}
      <nav className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-2xl border-2 p-3 text-left transition ${tab === t.key ? "border-orange-500 bg-orange-500/10" : "border-white/10 hover:border-white/30"}`}
          >
            <div className="text-2xl">{t.icon}</div>
            <div className={`mt-1 text-sm font-bold ${tab === t.key ? "text-orange-300" : ""}`}>{t.label}</div>
            <div className="text-xs text-gray-400">{t.sub}</div>
          </button>
        ))}
      </nav>

      {/* TEORI */}
      {tab === "teori" && (
        <section className="mt-6 grid gap-4 md:grid-cols-2">
          {KEIGO_TEORI.map((t, n) => (
            <article key={t.id} className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-transparent p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500 text-sm font-bold text-white">{n + 1}</span>
                <div>
                  <div lang="ja" className="text-xl font-bold">
                    {t.term}
                  </div>
                  <div className="text-xs text-indigo-300">{t.title}</div>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-gray-300">{t.text}</p>
              <div lang="ja" className="mt-3 rounded-xl bg-black/30 p-3 leading-8">
                <Furigana text={t.example} />
              </div>
            </article>
          ))}
        </section>
      )}

      {/* TABEL */}
      {tab === "tabel" && (
        <section className="mt-6">
          <div className="relative max-w-md">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">🔎</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari: 行く / pergi / 伺う"
              className="w-full rounded-xl border border-white/10 bg-black/30 py-2.5 pl-10 pr-3 outline-none focus:border-orange-500"
            />
          </div>
          <div className="mt-4 overflow-x-auto rounded-2xl border border-white/10">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="bg-white/5 text-xs uppercase tracking-wide text-gray-400">
                  <th className="p-3">Biasa</th>
                  <th className="p-3">
                    <span className="rounded bg-sky-500 px-1.5 py-0.5 text-white">丁寧語</span>
                  </th>
                  <th className="p-3">
                    <span className="rounded bg-emerald-500 px-1.5 py-0.5 text-white">尊敬語 ⬆️</span>
                  </th>
                  <th className="p-3">
                    <span className="rounded bg-rose-500 px-1.5 py-0.5 text-white">謙譲語 ⬇️</span>
                  </th>
                </tr>
              </thead>
              <tbody lang="ja">
                {verbs.map((v) => (
                  <tr key={v.id} className="border-t border-white/5 hover:bg-white/[0.03]">
                    <td className="p-3">
                      <div className="font-bold">{v.plain}</div>
                      <div className="text-xs text-gray-400" lang="id">
                        {v.meaning}
                      </div>
                    </td>
                    <td className="p-3 text-sky-300">{v.teinei}</td>
                    <td className="p-3 text-emerald-300">{v.sonkei}</td>
                    <td className="p-3 text-rose-300">{v.kenjou}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {verbs.length === 0 && <p className="mt-4 text-center text-gray-400">Tidak ada hasil.</p>}
          <p className="mt-3 text-xs text-gray-500">— = bentuk khusus jarang/tidak dipakai; gunakan pola お／ご〜になる atau お／ご〜する.</p>
        </section>
      )}

      {/* FRASA */}
      {tab === "frasa" && (
        <section className="mt-6">
          <div className="flex flex-wrap items-center gap-2">
            {["all", ...situations].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSitu(s)}
                className={`rounded-full border px-3 py-1.5 text-sm ${situ === s ? "border-orange-500 bg-orange-500 text-white" : "border-white/15"}`}
              >
                {s === "all" ? "Semua" : s}
              </button>
            ))}
            <label className="ml-auto flex cursor-pointer items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-sm">
              <input
                type="checkbox"
                checked={hide}
                onChange={(e) => {
                  setHide(e.target.checked);
                  setOpened({});
                }}
              />
              Mode hafalan
            </label>
          </div>
          {hide && <p className="mt-2 text-sm text-gray-400">Tebak versi sopannya, lalu klik kartu untuk melihat jawaban.</p>}

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {phrases.map((p) => {
              const show = !hide || opened[p.id];
              return (
                <article
                  key={p.id}
                  onClick={() => hide && setOpened((o) => ({ ...o, [p.id]: !o[p.id] }))}
                  className={`overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] ${hide ? "cursor-pointer" : ""}`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/5 px-4 py-2">
                    <span lang="ja" className="text-sm text-gray-400 line-through decoration-red-400/60">
                      {p.casual}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold text-white ${SITU_COLOR[p.situation] ?? "bg-gray-500"}`}>
                      {p.situation}
                    </span>
                  </div>
                  <div className={`p-4 transition ${show ? "" : "select-none blur-md"}`}>
                    <p lang="ja" className="text-lg font-semibold leading-9 text-emerald-200">
                      ✅ <Furigana text={p.polite} />
                    </p>
                    <p className="text-sm text-gray-400">{p.meaning}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* KUIS */}
      {tab === "kuis" && (
        <section className="mt-6">
          <Kuis />
        </section>
      )}
    </main>
  );
}
