"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  RAMBU, RAMBU_TYPE, INSTRUKSI, BUDAYA_K3, KUIS_K3,
  type RambuType,
} from "../../../data/kerja/k3";

type Tab = "rambu" | "instruksi" | "budaya" | "kuis";

const TYPE_STYLE: Record<RambuType, { sign: string; chip: string; icon: string }> = {
  "禁止": { sign: "bg-red-600 text-white ring-4 ring-red-600/30", chip: "bg-red-500/15 text-red-300 border-red-500/40", icon: "⛔" },
  "注意": { sign: "bg-yellow-400 text-black ring-4 ring-yellow-400/30", chip: "bg-yellow-500/15 text-yellow-300 border-yellow-500/40", icon: "⚠️" },
  "指示": { sign: "bg-blue-600 text-white ring-4 ring-blue-600/30", chip: "bg-blue-500/15 text-blue-300 border-blue-500/40", icon: "🔵" },
  "安全": { sign: "bg-green-600 text-white ring-4 ring-green-600/30", chip: "bg-green-500/15 text-green-300 border-green-500/40", icon: "✅" },
};

const SITU_STYLE: Record<string, string> = {
  Darurat: "bg-red-500",
  Larangan: "bg-orange-500",
  Perintah: "bg-blue-500",
  "Tunjuk-sebut": "bg-violet-500",
  Lapor: "bg-emerald-500",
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
  const [qs, setQs] = useState(() => KUIS_K3.slice(0, 10));
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = idx >= qs.length;

  const restart = () => {
    setQs(shuffle(KUIS_K3).slice(0, 10));
    setIdx(0);
    setPicked(null);
    setScore(0);
  };

  if (done) {
    const pct = Math.round((score / qs.length) * 100);
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center">
        <div className="text-6xl">{pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📚"}</div>
        <div className="mt-3 text-3xl font-extrabold">
          {score} / {qs.length}
        </div>
        <p className="mt-1 text-gray-400">
          {pct >= 80 ? "Luar biasa! 安全意識バッチリ！" : pct >= 60 ? "Bagus, sedikit lagi!" : "Ayo ulangi materi Rambu & Budaya."}
        </p>
        <button
          type="button"
          onClick={restart}
          className="mt-6 rounded-xl bg-orange-500 px-5 py-2.5 font-semibold text-white hover:bg-orange-600"
        >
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
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sm font-bold">
                  {"ABCD"[i]}
                </span>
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
export default function K3Page() {
  const [tab, setTab] = useState<Tab>("rambu");
  const [type, setType] = useState<"all" | RambuType>("all");
  const [situ, setSitu] = useState("all");

  const rambu = useMemo(() => RAMBU.filter((r) => type === "all" || r.type === type), [type]);
  const situations = useMemo(() => Array.from(new Set(INSTRUKSI.map((i) => i.situation))), []);
  const instr = useMemo(() => INSTRUKSI.filter((i) => situ === "all" || i.situation === situ), [situ]);

  const TABS: { key: Tab; icon: string; label: string; sub: string }[] = [
    { key: "rambu", icon: "🚧", label: "Rambu", sub: `${RAMBU.length} rambu` },
    { key: "instruksi", icon: "📢", label: "Instruksi & Lapor", sub: `${INSTRUKSI.length} kalimat` },
    { key: "budaya", icon: "🧠", label: "Budaya K3", sub: `${BUDAYA_K3.length} konsep` },
    { key: "kuis", icon: "📝", label: "Kuis", sub: "10 soal acak" },
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/kotoba" className="text-sm text-gray-400 hover:text-orange-400">
        ← Kembali ke Kotoba
      </Link>

      {/* Hero */}
      <section className="mt-4 overflow-hidden rounded-3xl border border-yellow-500/30 bg-gradient-to-br from-yellow-500/20 via-red-500/10 to-transparent p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-yellow-400 text-4xl shadow-lg shadow-yellow-500/30">
            ⛑️
          </div>
          <div>
            <h1 className="text-2xl font-extrabold sm:text-3xl">
              K3 / Safety{" "}
              <span lang="ja" className="text-lg font-medium text-yellow-300">
                安全第一
              </span>
            </h1>
            <p className="mt-1 text-sm text-gray-300">
              Rambu keselamatan, instruksi darurat, cara lapor, dan budaya K3 di perusahaan Jepang.
            </p>
          </div>
        </div>
      </section>

      {/* Tab */}
      <nav className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-2xl border-2 p-3 text-left transition ${
              tab === t.key ? "border-orange-500 bg-orange-500/10" : "border-white/10 hover:border-white/30"
            }`}
          >
            <div className="text-2xl">{t.icon}</div>
            <div className={`mt-1 text-sm font-bold ${tab === t.key ? "text-orange-300" : ""}`}>{t.label}</div>
            <div className="text-xs text-gray-400">{t.sub}</div>
          </button>
        ))}
      </nav>

      {/* RAMBU */}
      {tab === "rambu" && (
        <section className="mt-6">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setType("all")}
              className={`rounded-full border px-3 py-1.5 text-sm ${
                type === "all" ? "border-orange-500 bg-orange-500 text-white" : "border-white/15"
              }`}
            >
              Semua
            </button>
            {(Object.keys(RAMBU_TYPE) as RambuType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`rounded-full border px-3 py-1.5 text-sm ${
                  type === t ? TYPE_STYLE[t].chip + " font-bold" : "border-white/15"
                }`}
              >
                {TYPE_STYLE[t].icon} {RAMBU_TYPE[t].label}{" "}
                <span lang="ja" className="opacity-70">
                  {t}
                </span>
              </button>
            ))}
          </div>
          {type !== "all" && <p className="mt-2 text-sm text-gray-400">{RAMBU_TYPE[type].desc}</p>}

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rambu.map((r) => (
              <article
                key={r.id}
                className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:-translate-y-0.5 hover:border-white/25"
              >
                <div
                  lang="ja"
                  className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-xl p-1 text-center text-sm font-black leading-tight ${TYPE_STYLE[r.type].sign}`}
                >
                  {r.word}
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-gray-400">{r.reading}</div>
                  <div className="font-bold">{r.meaning}</div>
                  <div className="text-sm italic text-orange-300">{r.en}</div>
                  <p className="mt-1 text-xs text-gray-400">{r.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* INSTRUKSI */}
      {tab === "instruksi" && (
        <section className="mt-6">
          <div className="flex flex-wrap gap-2">
            {["all", ...situations].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSitu(s)}
                className={`rounded-full border px-3 py-1.5 text-sm ${
                  situ === s ? "border-orange-500 bg-orange-500 text-white" : "border-white/15"
                }`}
              >
                {s === "all" ? "Semua" : s}
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {instr.map((i) => (
              <article key={i.id} className="flex overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
                <div className={`w-1.5 shrink-0 ${SITU_STYLE[i.situation] ?? "bg-gray-500"}`} />
                <div className="p-4">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold text-white ${
                      SITU_STYLE[i.situation] ?? "bg-gray-500"
                    }`}
                  >
                    {i.situation}
                  </span>
                  <p lang="ja" className="mt-2 text-lg font-semibold leading-9">
                    <Furigana text={i.jp} />
                  </p>
                  <p className="text-sm text-gray-400">{i.meaning}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* BUDAYA */}
      {tab === "budaya" && (
        <section className="mt-6 grid gap-4 md:grid-cols-2">
          {BUDAYA_K3.map((b, n) => (
            <article
              key={b.id}
              className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.05] to-transparent p-5"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500 text-sm font-bold text-white">
                  {n + 1}
                </span>
                <div>
                  <div lang="ja" className="text-xl font-bold">
                    {b.term}
                  </div>
                  <div className="text-xs text-gray-400">
                    {b.reading} · <span className="text-orange-300">{b.title}</span>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-gray-300">{b.text}</p>
            </article>
          ))}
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
