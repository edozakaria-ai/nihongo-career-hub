"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePro } from "@/components/pro/usePro";
import { LockIcon } from "@/components/pro/LockIcon";
import { MINI_TEST_REQUIRES_LOGIN, REAL_TEST_HREF, JLPT_HOME_HREF } from "@/lib/akses";
import { LEVEL_STYLE, TEST_LEVELS, type TestLevel, type TestQuestion, loadQuestions, shuffle } from "@/lib/tes";
import { OPTION_LABELS, QuestionHeader, Stem } from "./QuestionView";

const MINI_COUNT = 5; // jumlah soal maksimal per sesi Mini Test
type Choice = TestLevel | "campur";

function LoginWall() {
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-line bg-surface p-6 text-center sm:p-8">
      <div className="text-5xl">📝</div>
      <h2 className="mt-3 text-2xl font-extrabold text-ink">Masuk untuk memakai Mini Test</h2>
      <p className="mt-2 text-ink-muted">Mini Test gratis — cukup dengan akun gratis. Daftar dalam semenit, lalu latihan langsung.</p>
      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        <Link href="/register" className="flex h-12 items-center justify-center rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600">
          Daftar gratis
        </Link>
        <Link href="/login?next=/simulasi/jlpt/mini" className="flex h-12 items-center justify-center rounded-xl border border-line font-semibold text-ink transition-colors hover:border-brand-500">
          Masuk
        </Link>
      </div>
    </div>
  );
}

export default function MiniTest() {
  const { user, loading, isPro } = usePro();
  const bank = useMemo(() => loadQuestions(), []);

  const [stage, setStage] = useState<"pick" | "quiz" | "result">("pick");
  const [choice, setChoice] = useState<Choice>("N5");
  const [qs, setQs] = useState<TestQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);

  const countOf = (c: Choice) => (c === "campur" ? bank.length : bank.filter((q) => q.level === c).length);

  const start = () => {
    const pool = choice === "campur" ? bank : bank.filter((q) => q.level === choice);
    const picked5 = shuffle(pool).slice(0, MINI_COUNT);
    setQs(picked5);
    setAnswers(picked5.map(() => null));
    setIdx(0);
    setPicked(null);
    setStage("quiz");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    setAnswers((a) => a.map((v, k) => (k === idx ? i : v)));
  };

  const next = () => {
    if (idx + 1 >= qs.length) {
      setStage("result");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setIdx(idx + 1);
    setPicked(null);
  };

  if (loading) return <div className="h-80 animate-pulse rounded-2xl border border-line bg-surface-muted" />;
  if (MINI_TEST_REQUIRES_LOGIN && !user) return <LoginWall />;

  /* ---------- Pilih level ---------- */
  if (stage === "pick") {
    const available = countOf(choice);
    return (
      <div className="mx-auto max-w-3xl">
        <h2 className="text-lg font-bold text-ink">Pilih level</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {TEST_LEVELS.map((l) => {
            const n = countOf(l);
            return (
              <button
                key={l}
                type="button"
                disabled={n === 0}
                onClick={() => setChoice(l)}
                aria-pressed={choice === l}
                className={`rounded-2xl border-2 p-3 text-left transition-colors disabled:opacity-40 ${
                  choice === l ? `${LEVEL_STYLE[l].card} ring-2 ring-brand-500` : "border-line hover:border-brand-500/50"
                }`}
              >
                <span className={`inline-block rounded-lg px-2.5 py-0.5 text-lg font-black text-white ${LEVEL_STYLE[l].bg}`}>{l}</span>
                <span className="mt-2 block text-sm font-semibold text-ink">{LEVEL_STYLE[l].label}</span>
                <span className="block text-xs text-ink-muted">{n} soal</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setChoice("campur")}
            aria-pressed={choice === "campur"}
            className={`rounded-2xl border-2 p-3 text-left transition-colors ${choice === "campur" ? "border-brand-500 bg-brand-500/10 ring-2 ring-brand-500" : "border-line hover:border-brand-500/50"}`}
          >
            <span className="inline-block rounded-lg bg-brand-500 px-2.5 py-0.5 text-lg font-black text-white">★</span>
            <span className="mt-2 block text-sm font-semibold text-ink">Campuran</span>
            <span className="block text-xs text-ink-muted">{bank.length} soal</span>
          </button>
        </div>

        <div className="mt-5 rounded-2xl border border-line bg-surface p-4 text-sm text-ink-muted">
          <p className="font-bold text-ink">Cara kerja Mini Test</p>
          <ul className="mt-2 space-y-1.5">
            <li>✓ Maksimal {MINI_COUNT} soal per sesi, tanpa batas waktu</li>
            <li>✓ Jawaban langsung diperiksa, lengkap dengan pembahasan</li>
            <li>✓ Soal diacak setiap kali mulai</li>
          </ul>
        </div>

        <button
          type="button"
          onClick={start}
          disabled={available === 0}
          className="mt-5 h-12 w-full rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-40"
        >
          {available === 0 ? "Belum ada soal di pilihan ini" : `Mulai Mini Test (${Math.min(MINI_COUNT, available)} soal)`}
        </button>
        {bank.length === 0 && <p className="mt-3 text-center text-sm text-red-500">Bank soal belum terbaca. Pastikan file src/data/questions.ts mengekspor QUESTIONS.</p>}
      </div>
    );
  }

  /* ---------- Hasil ---------- */
  if (stage === "result") {
    const correct = qs.filter((q, i) => answers[i] === q.answerIndex).length;
    const pct = qs.length ? Math.round((correct / qs.length) * 100) : 0;
    const wrong = qs.map((q, i) => ({ q, a: answers[i] })).filter(({ q, a }) => a !== q.answerIndex);

    return (
      <div className="mx-auto max-w-2xl">
        <div className="rounded-3xl border border-line bg-surface p-6 text-center sm:p-8">
          <div className="text-6xl">{pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📚"}</div>
          <p className="mt-3 text-4xl font-extrabold tabular-nums text-ink">
            {correct} <span className="text-ink-muted">/ {qs.length}</span>
          </p>
          <p className="mt-1 text-ink-muted">{pct >= 80 ? "Luar biasa! 素晴らしい！" : pct >= 60 ? "Bagus, sedikit lagi!" : "Ayo ulangi materinya, lalu coba lagi."}</p>
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={start} className="h-12 rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600">
              Ulangi (soal diacak)
            </button>
            <button type="button" onClick={() => setStage("pick")} className="h-12 rounded-xl border border-line font-semibold text-ink transition-colors hover:border-brand-500">
              Pilih level lain
            </button>
          </div>
        </div>

        {wrong.length > 0 && (
          <section className="mt-5">
            <h3 className="text-lg font-bold text-ink">Perlu dipelajari lagi ({wrong.length})</h3>
            <ul className="mt-3 grid gap-3">
              {wrong.map(({ q, a }) => (
                <li key={q.id} className="rounded-2xl border border-line bg-surface p-4">
                  <p lang="ja" className="font-jp text-lg font-bold text-ink">
                    <Stem text={q.stem} />
                  </p>
                  <p className="mt-2 text-sm text-red-500">Jawaban Anda: {a === null ? "—" : q.options[a]}</p>
                  <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">Jawaban benar: {q.options[q.answerIndex]}</p>
                  {q.explanation && <p className="mt-2 text-sm text-ink-muted">{q.explanation}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Ajakan ke Real Test */}
        <section className="mt-5 rounded-2xl border border-amber-400/60 bg-amber-400/10 p-5">
          <p className="flex items-center gap-2 text-lg font-extrabold text-ink">
            {!isPro && <LockIcon className="h-5 w-5" />} Siap untuk Real Test?
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Real Test memakai timer, tanpa pembahasan sampai selesai, lalu menampilkan skor per bagian dan riwayat hasil Anda.
          </p>
          <Link
            href={isPro ? REAL_TEST_HREF : "/pro/akses?fitur=real-test&dari=%2Fsimulasi%2Fjlpt%2Freal"}
            className="mt-3 flex h-11 w-fit items-center rounded-xl bg-amber-400 px-5 text-sm font-extrabold text-black transition-colors hover:bg-amber-300"
          >
            {isPro ? "Mulai Real Test →" : "★ Lihat benefit Pro"}
          </Link>
        </section>
      </div>
    );
  }

  /* ---------- Mengerjakan ---------- */
  const q = qs[idx];
  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between text-sm text-ink-muted">
        <button type="button" onClick={() => setStage("pick")} className="flex h-9 items-center rounded-lg border border-line px-3 text-ink transition-colors hover:border-brand-500">
          ← Keluar
        </button>
        <span className="tabular-nums">
          Soal {idx + 1} / {qs.length}
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted">
        <div className="h-full bg-brand-500 transition-all" style={{ width: `${(idx / qs.length) * 100}%` }} />
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-surface p-4 sm:p-6">
        <QuestionHeader q={q} />

        <div className="mt-5 grid gap-2">
          {q.options.map((o, i) => {
            const isAns = i === q.answerIndex;
            const style =
              picked === null
                ? "border-line hover:border-brand-500"
                : isAns
                ? "border-emerald-500 bg-emerald-500/15"
                : i === picked
                ? "border-red-500 bg-red-500/15"
                : "border-line opacity-50";
            return (
              <button
                key={i}
                type="button"
                disabled={picked !== null}
                onClick={() => choose(i)}
                className={`flex min-h-[48px] items-center gap-3 rounded-xl border-2 p-3 text-left text-ink transition-colors ${style}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-sm font-bold">{OPTION_LABELS[i]}</span>
                <span lang="ja" className="font-jp">{o}</span>
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className="mt-4 rounded-xl bg-surface-muted p-3 text-sm">
            <p className="font-semibold text-ink">{picked === q.answerIndex ? "✅ Benar!" : "❌ Kurang tepat."}</p>
            {q.explanation && <p className="mt-1 text-ink-muted">{q.explanation}</p>}
            <button type="button" onClick={next} className="mt-3 h-11 w-full rounded-lg bg-brand-500 px-4 font-semibold text-white transition-colors hover:bg-brand-600 sm:w-auto">
              {idx + 1 < qs.length ? "Lanjut →" : "Lihat hasil"}
            </button>
          </div>
        )}
      </div>

      <p className="mt-3 text-center text-xs text-ink-muted">
        Ingin simulasi dengan timer dan skor per bagian? <Link href={JLPT_HOME_HREF} className="font-semibold text-brand-600 hover:underline dark:text-brand-300">Lihat Real Test</Link>
      </p>
    </div>
  );
}
