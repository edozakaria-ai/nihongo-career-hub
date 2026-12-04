"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ProGate } from "@/components/pro/ProGate";
import { JLPT_HOME_HREF } from "@/lib/akses";
import {
  LEVEL_STYLE,
  TEST_LEVELS,
  type TestLevel,
  type TestQuestion,
  categoryLabel,
  fmtTime,
  loadQuestions,
  shuffle,
} from "@/lib/tes";
import { OPTION_LABELS, QuestionHeader, Stem } from "./QuestionView";

const REAL_MAX = 30; // jumlah soal maksimal per sesi
const SEC_PER_QUESTION = 90; // waktu per soal
const HISTORY_KEY = "nch-realtest-history-v1";

type HistoryItem = { at: number; level: string; correct: number; total: number; secs: number };

const loadHistory = (): HistoryItem[] => {
  try {
    const v = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(v) ? (v as HistoryItem[]) : [];
  } catch {
    return [];
  }
};

const saveHistory = (item: HistoryItem) => {
  try {
    const list = [item, ...loadHistory()].slice(0, 30);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch {
    /* penyimpanan penuh / mode privat — abaikan */
  }
};

const durationFor = (n: number) => Math.max(180, n * SEC_PER_QUESTION);

function Test() {
  const bank = useMemo(() => loadQuestions(), []);

  const [stage, setStage] = useState<"setup" | "quiz" | "result">("setup");
  const [level, setLevel] = useState<TestLevel>("N5");
  const [qs, setQs] = useState<TestQuestion[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [flags, setFlags] = useState<boolean[]>([]);
  const [idx, setIdx] = useState(0);
  const [endAt, setEndAt] = useState(0);
  const [startAt, setStartAt] = useState(0);
  const [now, setNow] = useState(0);
  const [usedSecs, setUsedSecs] = useState(0);
  const [timeUp, setTimeUp] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => setHistory(loadHistory()), []);

  const countOf = (l: TestLevel) => bank.filter((q) => q.level === l).length;

  const start = () => {
    const pool = shuffle(bank.filter((q) => q.level === level)).slice(0, REAL_MAX);
    if (!pool.length) return;
    const t = Date.now();
    setQs(pool);
    setAnswers(pool.map(() => null));
    setFlags(pool.map(() => false));
    setIdx(0);
    setStartAt(t);
    setEndAt(t + durationFor(pool.length) * 1000);
    setNow(t);
    setTimeUp(false);
    setStage("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const finish = useCallback(
    (byTimer: boolean) => {
      const t = Date.now();
      const secs = Math.min(Math.round((t - startAt) / 1000), Math.round((endAt - startAt) / 1000));
      const correct = qs.filter((q, i) => answers[i] === q.answerIndex).length;
      saveHistory({ at: t, level, correct, total: qs.length, secs });
      setHistory(loadHistory());
      setUsedSecs(secs);
      setTimeUp(byTimer);
      setStage("result");
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [startAt, endAt, qs, answers, level],
  );

  // Timer berdasarkan jam sistem (tidak bisa "dibekukan" dengan pindah tab)
  const finishRef = useRef(finish);
  finishRef.current = finish;
  useEffect(() => {
    if (stage !== "quiz") return;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (t >= endAt) finishRef.current(true);
    };
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [stage, endAt]);

  // Peringatan sebelum menutup halaman saat tes berjalan
  useEffect(() => {
    if (stage !== "quiz") return;
    const h = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [stage]);

  const tryFinish = () => {
    const blank = answers.filter((a) => a === null).length;
    const msg = blank > 0 ? `Masih ada ${blank} soal belum dijawab. Selesaikan tes sekarang?` : "Selesaikan tes sekarang?";
    if (window.confirm(msg)) finish(false);
  };

  /* ---------- Hasil ---------- */
  const result = useMemo(() => {
    if (stage !== "result") return null;
    const byCat: Record<string, { total: number; correct: number }> = {};
    const wrong: { q: TestQuestion; a: number | null }[] = [];
    let correct = 0;
    qs.forEach((q, i) => {
      const c = (byCat[q.category] ??= { total: 0, correct: 0 });
      c.total++;
      if (answers[i] === q.answerIndex) {
        c.correct++;
        correct++;
      } else wrong.push({ q, a: answers[i] });
    });
    return { byCat, wrong, correct, blank: answers.filter((a) => a === null).length };
  }, [stage, qs, answers]);

  if (stage === "result" && result) {
    const pct = qs.length ? Math.round((result.correct / qs.length) * 100) : 0;
    const cats = Object.entries(result.byCat).sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total);
    return (
      <div className="mx-auto max-w-3xl">
        <div className="rounded-3xl border border-line bg-surface p-6 text-center sm:p-8">
          <span className={`inline-block rounded-lg px-3 py-1 text-xl font-black text-white ${LEVEL_STYLE[level].bg}`}>{level}</span>
          {timeUp && <p className="mt-3 text-sm font-semibold text-red-500">⏰ Waktu habis — tes diselesaikan otomatis</p>}
          <p className="mt-3 text-5xl font-extrabold tabular-nums text-ink">
            {pct}
            <span className="text-2xl text-ink-muted">%</span>
          </p>
          <p className="mt-1 text-ink-muted">
            {result.correct} benar dari {qs.length} soal · waktu {fmtTime(usedSecs)}
            {result.blank > 0 && ` · ${result.blank} tidak dijawab`}
          </p>
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={start} className="h-12 rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600">
              Ulangi level {level}
            </button>
            <button type="button" onClick={() => setStage("setup")} className="h-12 rounded-xl border border-line font-semibold text-ink transition-colors hover:border-brand-500">
              Pilih level lain
            </button>
          </div>
        </div>

        {/* Skor per bagian */}
        <section className="mt-5 rounded-2xl border border-line bg-surface p-4 sm:p-5">
          <h3 className="text-lg font-bold text-ink">Skor per bagian</h3>
          <ul className="mt-3 grid gap-3">
            {cats.map(([c, v]) => {
              const p = Math.round((v.correct / v.total) * 100);
              return (
                <li key={c}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-ink">{categoryLabel(c)}</span>
                    <span className="tabular-nums text-ink-muted">
                      {v.correct}/{v.total} · {p}%
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-surface-muted">
                    <div className={`h-full ${p >= 70 ? "bg-emerald-500" : p >= 40 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${p}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          {cats[0] && cats[0][1].correct < cats[0][1].total && (
            <p className="mt-4 rounded-xl bg-surface-muted p-3 text-sm text-ink-muted">
              💡 Bagian yang paling perlu dilatih: <b className="text-ink">{categoryLabel(cats[0][0])}</b>.
            </p>
          )}
        </section>

        {/* Pembahasan */}
        <h3 className="mt-6 text-lg font-bold text-ink">Pembahasan</h3>
        <ul className="mt-3 grid gap-3">
          {qs.map((q, i) => {
            const a = answers[i];
            const ok = a === q.answerIndex;
            return (
              <li key={q.id} className={`rounded-2xl border p-4 ${ok ? "border-emerald-500/40 bg-emerald-500/5" : "border-red-500/40 bg-red-500/5"}`}>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-ink-muted">
                    No. {i + 1} · {categoryLabel(q.category)}
                  </span>
                  <span className={`font-bold ${ok ? "text-emerald-600 dark:text-emerald-400" : "text-red-500"}`}>{ok ? "✓ Benar" : a === null ? "— Kosong" : "✕ Salah"}</span>
                </div>
                <p className="mt-2 text-xs text-ink-muted">{q.prompt}</p>
                <p className="mt-1 whitespace-pre-wrap text-lg font-bold text-ink">
                  <Stem text={q.stem} />
                </p>
                {!ok && a !== null && <p className="mt-2 text-sm text-red-500">Jawaban Anda: {q.options[a]}</p>}
                <p className="mt-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400">Jawaban benar: {q.options[q.answerIndex]}</p>
                {q.explanation && <p className="mt-2 text-sm text-ink-muted">{q.explanation}</p>}
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  /* ---------- Mengerjakan ---------- */
  if (stage === "quiz" && qs[idx]) {
    const q = qs[idx];
    const left = Math.max(0, Math.ceil((endAt - now) / 1000));
    const answered = answers.filter((a) => a !== null).length;
    return (
      <div className="mx-auto max-w-3xl">
        {/* Bar atas */}
        <div className="sticky top-16 z-20 -mx-4 border-b border-line bg-surface/95 px-4 py-2 backdrop-blur sm:top-24 sm:mx-0 sm:rounded-2xl sm:border">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm tabular-nums text-ink-muted">
              Soal <b className="text-ink">{idx + 1}</b> / {qs.length} · dijawab {answered}
            </span>
            <span className={`rounded-lg px-3 py-1 font-mono text-lg font-extrabold tabular-nums ${left <= 60 ? "animate-pulse bg-red-500/15 text-red-500" : "bg-surface-muted text-ink"}`} aria-live="off">
              ⏱ {fmtTime(left)}
            </span>
          </div>
        </div>

        {/* Navigator soal */}
        <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Navigasi soal">
          {qs.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIdx(i)}
              aria-label={`Soal ${i + 1}`}
              aria-current={i === idx ? "true" : undefined}
              className={`relative flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold tabular-nums transition-colors ${
                i === idx
                  ? "bg-brand-500 text-white"
                  : answers[i] !== null
                  ? "bg-brand-500/20 text-ink hover:bg-brand-500/30"
                  : "border border-line text-ink-muted hover:border-brand-500"
              }`}
            >
              {i + 1}
              {flags[i] && <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-amber-400" aria-hidden="true" />}
            </button>
          ))}
        </div>

        {/* Soal */}
        <div className="mt-4 rounded-2xl border border-line bg-surface p-4 sm:p-6">
          <div className="flex items-start justify-between gap-2">
            <QuestionHeader q={q} />
          </div>

          <div className="mt-5 grid gap-2">
            {q.options.map((o, i) => {
              const sel = answers[idx] === i;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setAnswers((a) => a.map((v, k) => (k === idx ? (v === i ? null : i) : v)))}
                  aria-pressed={sel}
                  className={`flex min-h-[48px] items-center gap-3 rounded-xl border-2 p-3 text-left text-ink transition-colors ${
                    sel ? "border-brand-500 bg-brand-500/10" : "border-line hover:border-brand-500/60"
                  }`}
                >
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${sel ? "bg-brand-500 text-white" : "bg-surface-muted"}`}>{OPTION_LABELS[i]}</span>
                  <span lang="ja" className="font-jp">{o}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFlags((f) => f.map((v, k) => (k === idx ? !v : v)))}
              aria-pressed={flags[idx]}
              className={`flex h-10 items-center gap-1 rounded-lg border px-3 text-sm font-semibold transition-colors ${flags[idx] ? "border-amber-400 bg-amber-400/15 text-ink" : "border-line text-ink-muted hover:border-amber-400"}`}
            >
              🚩 {flags[idx] ? "Ditandai ragu" : "Tandai ragu"}
            </button>
            <span className="text-xs text-ink-muted">Klik jawaban lagi untuk membatalkan pilihan.</span>
          </div>
        </div>

        {/* Pindah soal */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button type="button" disabled={idx === 0} onClick={() => setIdx(idx - 1)} className="h-12 rounded-xl border border-line font-semibold text-ink transition-colors hover:border-brand-500 disabled:opacity-30">
            ← Sebelumnya
          </button>
          <button type="button" onClick={tryFinish} className="h-12 rounded-xl bg-emerald-500 font-semibold text-white transition-colors hover:bg-emerald-600">
            Selesai
          </button>
          <button type="button" disabled={idx === qs.length - 1} onClick={() => setIdx(idx + 1)} className="h-12 rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-30">
            Berikutnya →
          </button>
        </div>
      </div>
    );
  }

  /* ---------- Persiapan ---------- */
  const n = Math.min(REAL_MAX, countOf(level));
  const minutes = Math.ceil(durationFor(n) / 60);

  return (
    <div className="mx-auto max-w-3xl">
      <h2 className="text-lg font-bold text-ink">Pilih level</h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TEST_LEVELS.map((l) => {
          const c = countOf(l);
          return (
            <button
              key={l}
              type="button"
              disabled={c === 0}
              onClick={() => setLevel(l)}
              aria-pressed={level === l}
              className={`rounded-2xl border-2 p-3 text-left transition-colors disabled:opacity-40 ${level === l ? `${LEVEL_STYLE[l].card} ring-2 ring-brand-500` : "border-line hover:border-brand-500/50"}`}
            >
              <span className={`inline-block rounded-lg px-2.5 py-0.5 text-lg font-black text-white ${LEVEL_STYLE[l].bg}`}>{l}</span>
              <span className="mt-2 block text-sm font-semibold text-ink">{LEVEL_STYLE[l].label}</span>
              <span className="block text-xs text-ink-muted">{c} soal tersedia</span>
            </button>
          );
        })}
      </div>

      <section className="mt-5 rounded-2xl border border-line bg-surface p-4 text-sm sm:p-5">
        <p className="font-bold text-ink">Aturan Real Test</p>
        <ul className="mt-2 space-y-1.5 text-ink-muted">
          <li>⏱ Waktu <b className="text-ink">{minutes} menit</b> untuk {n} soal — timer berjalan terus, tes selesai otomatis saat waktu habis</li>
          <li>🚫 Tidak ada pembahasan sampai tes selesai</li>
          <li>↔️ Boleh pindah antar soal dan menandai soal ragu 🚩</li>
          <li>📊 Setelah selesai: skor per bagian, pembahasan lengkap, dan riwayat hasil</li>
          <li>🎧 Bagian listening (choukai) belum tersedia</li>
        </ul>
      </section>

      <button type="button" onClick={start} disabled={n === 0} className="mt-5 h-12 w-full rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-40">
        {n === 0 ? "Belum ada soal di level ini" : `Mulai Real Test ${level}`}
      </button>
      {bank.length === 0 && <p className="mt-3 text-center text-sm text-red-500">Bank soal belum terbaca. Pastikan file src/data/questions.ts mengekspor QUESTIONS.</p>}

      {/* Riwayat */}
      {history.length > 0 && (
        <section className="mt-6">
          <h3 className="text-lg font-bold text-ink">Riwayat terakhir</h3>
          <ul className="mt-3 grid gap-2">
            {history.slice(0, 5).map((h) => {
              const p = h.total ? Math.round((h.correct / h.total) * 100) : 0;
              const st = LEVEL_STYLE[h.level as TestLevel];
              return (
                <li key={h.at} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 text-sm">
                  <span className={`rounded-md px-2 py-0.5 text-xs font-black text-white ${st ? st.bg : "bg-gray-500"}`}>{h.level}</span>
                  <span className="font-extrabold tabular-nums text-ink">{p}%</span>
                  <span className="text-ink-muted">
                    {h.correct}/{h.total} · {fmtTime(h.secs)}
                  </span>
                  <span className="ml-auto text-xs text-ink-muted">{new Date(h.at).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-xs text-ink-muted">Riwayat tersimpan di perangkat ini. Penyimpanan di akun akan hadir kemudian.</p>
        </section>
      )}

      <p className="mt-6 text-center text-sm">
        <Link href={JLPT_HOME_HREF} className="font-semibold text-brand-600 hover:underline dark:text-brand-300">← Kembali ke JLPT Test</Link>
      </p>
    </div>
  );
}

export default function RealTest() {
  return (
    <ProGate feature="JLPT Real Test" description="Simulasi ujian lengkap dengan timer, skor per bagian, dan riwayat hasil.">
      <Test />
    </ProGate>
  );
}
