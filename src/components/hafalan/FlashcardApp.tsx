"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import * as DATA from "@/data";
import { KOSAKATA_INDUSTRI } from "@/data/kerja/kosakata-industri";
import {
  type CardState,
  type Rating,
  type SrsData,
  intervalLabel,
  loadSaved,
  loadSrs,
  markReviewed,
  saveSrs,
  schedule,
  toggleSaved,
} from "@/lib/srs";
import { usePro } from "@/components/pro/usePro";
import { LockIcon } from "@/components/pro/LockIcon";
import { FREE_CARDS_PER_LEVEL } from "@/lib/akses";

/* ================= Data kartu ================= */

type DeckKey = "kotoba" | "kanji" | "industri" | "saved";
type LevelKey = "all" | "N5" | "N4" | "N3" | "N2";

interface Card {
  id: string;
  deck: DeckKey;
  word: string;
  reading: string;
  meaning: string;
  en: string;
  level: string;
  example: string;
  exampleId: string;
  on: string;
  kun: string;
}

// Ambil field teks pertama yang tersedia (agar cocok dengan berbagai bentuk data)
function pick(o: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    const v = o[k];
    if (typeof v === "string" && v.trim()) return v.trim();
    if (typeof v === "number") return String(v);
    if (Array.isArray(v) && v.length && v.every((x) => typeof x === "string")) return (v as string[]).join(", ");
  }
  return "";
}

function normLevel(v: string): string {
  const s = v.toUpperCase().replace(/\s/g, "");
  if (/^N[1-5]$/.test(s)) return s;
  if (/^[1-5]$/.test(s)) return `N${s}`;
  return s;
}

function findArray(keys: string[]): Record<string, unknown>[] {
  const all = DATA as unknown as Record<string, unknown>;
  for (const k of keys) {
    const v = all[k];
    if (Array.isArray(v) && v.length) return v as Record<string, unknown>[];
  }
  return [];
}

function buildDeck(deck: Exclude<DeckKey, "saved">): Card[] {
  const out: Card[] = [];
  const seen = new Set<string>();
  const push = (c: Omit<Card, "id" | "deck">) => {
    if (!c.word || !c.meaning) return;
    const id = `${deck}:${c.word}:${c.reading}`;
    if (seen.has(id)) return;
    seen.add(id);
    out.push({ ...c, id, deck });
  };

  if (deck === "kotoba") {
    for (const r of findArray(["VOCABULARY", "VOCAB", "KOTOBA"])) {
      push({
        word: pick(r, ["word", "kanji", "jp", "japanese", "term", "expression", "kana"]),
        reading: pick(r, ["reading", "kana", "hiragana", "furigana", "yomi"]),
        meaning: pick(r, ["meaning", "meaningId", "arti", "translation", "indonesian", "idn"]),
        en: pick(r, ["en", "english", "meaningEn"]),
        level: normLevel(pick(r, ["level", "jlpt"])),
        example: pick(r, ["example", "exampleJp", "sentence"]),
        exampleId: pick(r, ["exampleId", "exampleMeaning", "sentenceId"]),
        on: "",
        kun: "",
      });
    }
  } else if (deck === "kanji") {
    for (const r of findArray(["KANJI", "KANJI_LIST", "KANJIS", "KANJI_DATA"])) {
      push({
        word: pick(r, ["kanji", "character", "char", "literal", "word"]),
        reading: "",
        meaning: pick(r, ["meaning", "meanings", "arti", "meaningId", "meaningIdn"]),
        en: pick(r, ["en", "english", "meaningEn"]),
        level: normLevel(pick(r, ["level", "jlpt"])),
        example: "",
        exampleId: "",
        on: pick(r, ["onyomi", "on", "onReading", "onyomiKana"]),
        kun: pick(r, ["kunyomi", "kun", "kunReading", "kunyomiKana"]),
      });
    }
  } else {
    for (const k of KOSAKATA_INDUSTRI) {
      push({
        word: k.word,
        reading: k.reading,
        meaning: k.meaning,
        en: k.en,
        level: k.level,
        example: k.example,
        exampleId: k.exampleId,
        on: "",
        kun: "",
      });
    }
  }
  return out;
}

function savedDeck(): Card[] {
  return loadSaved().map((w) => ({
    id: `saved:${w.word}:${w.reading}`,
    deck: "saved" as const,
    word: w.word,
    reading: w.reading,
    meaning: w.meaning,
    en: w.en ?? "",
    level: w.level ? normLevel(w.level) : "",
    example: "",
    exampleId: "",
    on: "",
    kun: "",
  }));
}

/* ================= Tampilan pembantu ================= */

const DECKS: { key: DeckKey; jp: string; label: string; color: string; pro: boolean }[] = [
  { key: "kotoba", jp: "言", label: "Kotoba", color: "bg-sky-500", pro: false },
  { key: "kanji", jp: "漢", label: "Kanji", color: "bg-emerald-500", pro: false },
  { key: "industri", jp: "工", label: "Kosakata Industri", color: "bg-orange-500", pro: true },
  { key: "saved", jp: "★", label: "Tersimpan", color: "bg-violet-500", pro: true },
];

const LEVELS: LevelKey[] = ["all", "N5", "N4", "N3", "N2"];
const LEVEL_COLOR: Record<string, string> = {
  N5: "bg-emerald-500",
  N4: "bg-sky-500",
  N3: "bg-amber-500",
  N2: "bg-rose-500",
};

const RATINGS: { r: Rating; label: string; key: string; cls: string }[] = [
  { r: 0, label: "Lupa", key: "1", cls: "border-red-500/50 text-red-600 hover:bg-red-500 dark:text-red-300" },
  { r: 1, label: "Sulit", key: "2", cls: "border-amber-500/50 text-amber-600 hover:bg-amber-500 dark:text-amber-300" },
  { r: 2, label: "Bisa", key: "3", cls: "border-emerald-500/50 text-emerald-600 hover:bg-emerald-500 dark:text-emerald-300" },
  { r: 3, label: "Mudah", key: "4", cls: "border-sky-500/50 text-sky-600 hover:bg-sky-500 dark:text-sky-300" },
];

const UPGRADE_HREF = "/pro/akses?fitur=flashcard-pro&dari=%2Fflashcard";

// Contoh kalimat dengan format {漢字|かんじ} → furigana
function Furigana({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\{[^}]+\})/g).map((p, i) => {
        const m = p.match(/^\{([^|]+)\|([^}]+)\}$/);
        return m ? (
          <ruby key={i}>
            {m[1]}
            <rt className="text-[10px] text-ink-muted">{m[2]}</rt>
          </ruby>
        ) : (
          <span key={i}>{p}</span>
        );
      })}
    </>
  );
}

function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !text) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ja-JP";
  u.rate = 0.85;
  window.speechSynthesis.speak(u);
}

/* ================= Akses: belum masuk → ajak masuk ================= */

function LoginWall() {
  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-amber-500/40 bg-gradient-to-br from-amber-400/15 via-brand-500/5 to-transparent p-5 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-400/25">
          <LockIcon className="h-7 w-7" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">Khusus anggota</p>
          <h2 className="text-2xl font-extrabold text-ink">Masuk untuk memakai Flashcard</h2>
        </div>
      </div>
      <p className="mt-4 text-ink-muted">Daftar akun gratis untuk mulai menghafal dengan pengulangan berjarak — progres Anda tercatat otomatis.</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="font-extrabold text-ink">Akun Gratis</p>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
            <li className="flex gap-2"><span className="text-emerald-500">✓</span> {FREE_CARDS_PER_LEVEL} kartu Kotoba per level</li>
            <li className="flex gap-2"><span className="text-emerald-500">✓</span> {FREE_CARDS_PER_LEVEL} kartu Kanji per level</li>
            <li className="flex gap-2"><span className="text-emerald-500">✓</span> Level N5 – N2</li>
          </ul>
        </div>
        <div className="rounded-2xl border-2 border-amber-400/60 bg-surface p-4">
          <p className="font-extrabold text-ink">Pro <span className="text-amber-500">★</span></p>
          <ul className="mt-2 space-y-1.5 text-sm text-ink-muted">
            <li className="flex gap-2"><span className="text-amber-500">★</span> Semua kartu Kotoba &amp; Kanji</li>
            <li className="flex gap-2"><span className="text-amber-500">★</span> Flashcard Kosakata Industri</li>
            <li className="flex gap-2"><span className="text-amber-500">★</span> Dek ⭐ Tersimpan</li>
          </ul>
        </div>
      </div>

      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <Link href="/register" className="flex h-12 items-center justify-center rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600">
          Daftar gratis
        </Link>
        <Link href="/login?next=/flashcard" className="flex h-12 items-center justify-center rounded-xl border border-line font-semibold text-ink transition-colors hover:border-brand-500">
          Masuk
        </Link>
      </div>
      <p className="mt-4 text-center text-sm">
        <Link href="/pro" className="font-semibold text-brand-600 hover:underline dark:text-brand-300">Pelajari Pro →</Link>
      </p>
    </div>
  );
}

/* ================= Komponen utama ================= */

export default function FlashcardApp() {
  const { user, loading, isPro } = usePro();
  if (loading) return <div className="h-96 animate-pulse rounded-2xl border border-line bg-surface-muted" />;
  if (!user) return <LoginWall />;
  return <FlashcardInner isPro={isPro} />;
}

function FlashcardInner({ isPro }: { isPro: boolean }) {
  const [mounted, setMounted] = useState(false);
  const [srs, setSrs] = useState<SrsData | null>(null);
  const [deck, setDeck] = useState<DeckKey>("kotoba");
  const [level, setLevel] = useState<LevelKey>("N5");
  const [direction, setDirection] = useState<"jp" | "id">("jp");
  const [savedVersion, setSavedVersion] = useState(0);

  // sesi belajar
  const [queue, setQueue] = useState<Card[] | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const [savedNow, setSavedNow] = useState(false);

  useEffect(() => {
    setSrs(loadSrs());
    setMounted(true);
    const onSaved = () => setSavedVersion((v) => v + 1);
    window.addEventListener("nch-saved-change", onSaved);
    window.addEventListener("storage", onSaved);
    return () => {
      window.removeEventListener("nch-saved-change", onSaved);
      window.removeEventListener("storage", onSaved);
    };
  }, []);

  const decks = useMemo(
    () => ({
      kotoba: buildDeck("kotoba"),
      kanji: buildDeck("kanji"),
      industri: buildDeck("industri"),
    }),
    [],
  );

  // Akun Gratis: hanya N kartu pertama per level untuk Kotoba & Kanji
  const limitedIds = useMemo(() => {
    const set = new Set<string>();
    for (const key of ["kotoba", "kanji"] as const) {
      const per: Record<string, number> = {};
      for (const c of decks[key]) {
        const lv = c.level || "-";
        per[lv] = (per[lv] ?? 0) + 1;
        if (per[lv] <= FREE_CARDS_PER_LEVEL) set.add(c.id);
      }
    }
    return set;
  }, [decks]);

  const limitedCount = useMemo(
    () => ({
      kotoba: decks.kotoba.filter((c) => limitedIds.has(c.id)).length,
      kanji: decks.kanji.filter((c) => limitedIds.has(c.id)).length,
    }),
    [decks, limitedIds],
  );

  const savedList = useMemo(
    () => savedDeck(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [savedVersion, mounted],
  );

  const deckLocked = !isPro && (deck === "industri" || deck === "saved");

  const deckCards = useMemo<Card[]>(() => {
    if (deckLocked) return [];
    const base = deck === "saved" ? savedList : decks[deck];
    const allowed = isPro ? base : base.filter((c) => limitedIds.has(c.id));
    return level === "all" ? allowed : allowed.filter((c) => c.level === level);
  }, [deck, level, decks, savedList, isPro, deckLocked, limitedIds]);

  const newLeft = srs ? Math.max(0, srs.settings.newPerDay - srs.daily.newSeen) : 0;

  const counts = useMemo(() => {
    if (!srs) return { due: 0, fresh: 0, learned: 0 };
    const now = Date.now();
    let due = 0;
    let fresh = 0;
    let learned = 0;
    for (const c of deckCards) {
      const s = srs.cards[c.id];
      if (!s) fresh++;
      else {
        learned++;
        if (s.due <= now) due++;
      }
    }
    return { due, fresh, learned };
  }, [deckCards, srs]);

  const startSession = () => {
    if (!srs) return;
    const now = Date.now();
    const due = deckCards
      .filter((c) => srs.cards[c.id] && srs.cards[c.id].due <= now)
      .sort((a, b) => srs.cards[a.id].due - srs.cards[b.id].due);
    const fresh = deckCards.filter((c) => !srs.cards[c.id]).slice(0, newLeft);
    setQueue([...due, ...fresh]);
    setFlipped(false);
    setDoneCount(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const current = queue && queue.length ? queue[0] : null;

  useEffect(() => {
    if (current) setSavedNow(loadSaved().some((w) => w.word === current.word));
  }, [current, savedVersion]);

  const rate = useCallback(
    (r: Rating) => {
      if (!srs || !current || !queue) return;
      const prev: CardState | undefined = srs.cards[current.id];
      const next = schedule(prev, r);
      let data: SrsData = { ...srs, cards: { ...srs.cards, [current.id]: next } };
      data = markReviewed(data, !prev);
      saveSrs(data);
      setSrs(data);

      const rest = queue.slice(1);
      if (r === 0) rest.splice(Math.min(3, rest.length), 0, current); // muncul lagi sebentar lagi
      setQueue(rest);
      setFlipped(false);
      setDoneCount((n) => n + 1);
    },
    [srs, current, queue],
  );

  // Pintasan keyboard: Spasi = balik kartu, 1–4 = nilai
  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (!flipped) {
          setFlipped(true);
          speak(current.reading || current.word);
        }
      } else if (flipped && ["1", "2", "3", "4"].includes(e.key)) {
        rate((Number(e.key) - 1) as Rating);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, flipped, rate]);

  const setNewPerDay = (n: number) => {
    if (!srs) return;
    const data = { ...srs, settings: { ...srs.settings, newPerDay: n } };
    saveSrs(data);
    setSrs(data);
  };

  /* ---------- Belum siap (menghindari kedipan) ---------- */
  if (!mounted || !srs) {
    return <div className="h-96 animate-pulse rounded-2xl border border-line bg-surface-muted" />;
  }

  /* ---------- Mode belajar ---------- */
  if (queue) {
    if (!current) {
      return (
        <div className="mx-auto max-w-lg rounded-2xl border border-line bg-surface p-8 text-center">
          <div className="text-6xl">🎉</div>
          <h2 className="mt-3 text-2xl font-extrabold text-ink">Sesi selesai!</h2>
          <p className="mt-1 text-ink-muted">
            {doneCount} kartu diulang · 🔥 {srs.streak.count} hari beruntun
          </p>
          <p lang="ja" className="mt-1 text-sm text-ink-muted">
            お疲れ様でした！
          </p>
          <button
            type="button"
            onClick={() => setQueue(null)}
            className="mt-6 h-11 w-full rounded-xl bg-brand-500 px-5 font-semibold text-white transition-colors hover:bg-brand-600 sm:w-auto"
          >
            Kembali ke pilihan dek
          </button>
        </div>
      );
    }

    const prev = srs.cards[current.id];
    const isNew = !prev;
    const total = doneCount + queue.length;
    const showJpFront = direction === "jp";

    return (
      <div className="mx-auto max-w-2xl">
        {/* Bar atas */}
        <div className="flex h-10 items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setQueue(null)}
            className="flex h-9 items-center rounded-lg border border-line px-3 text-sm text-ink transition-colors hover:border-brand-500"
          >
            ← Keluar
          </button>
          <span className="text-sm tabular-nums text-ink-muted">{queue.length} tersisa</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted">
          <div className="h-full bg-brand-500 transition-all" style={{ width: `${total ? (doneCount / total) * 100 : 0}%` }} />
        </div>

        {/* Kartu */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => {
            if (!flipped) {
              setFlipped(true);
              speak(current.reading || current.word);
            }
          }}
          className={`mt-4 flex min-h-[320px] flex-col rounded-2xl border border-line bg-surface p-5 sm:p-8 ${flipped ? "" : "cursor-pointer"}`}
        >
          <div className="flex h-6 items-center justify-between gap-2">
            <span className="flex items-center gap-1.5">
              {current.level && (
                <span className={`rounded-md px-2 py-0.5 text-xs font-bold text-white ${LEVEL_COLOR[current.level] ?? "bg-gray-500"}`}>
                  {current.level}
                </span>
              )}
              {isNew && <span className="rounded-md bg-brand-500/15 px-2 py-0.5 text-xs font-semibold text-brand-600 dark:text-brand-300">Baru</span>}
            </span>
            {flipped && isPro && current.deck !== "saved" && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSavedNow(
                    toggleSaved({ word: current.word, reading: current.reading, meaning: current.meaning, en: current.en, level: current.level }),
                  );
                }}
                className="text-sm text-ink-muted transition-colors hover:text-violet-500"
              >
                {savedNow ? "★ Tersimpan" : "☆ Simpan"}
              </button>
            )}
          </div>

          {/* Depan */}
          <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
            {showJpFront ? (
              <div lang="ja" className="font-jp text-5xl font-bold text-ink sm:text-6xl">
                {flipped && current.reading && current.reading !== current.word ? (
                  <ruby>
                    {current.word}
                    <rt className="text-base font-normal text-ink-muted">{current.reading}</rt>
                  </ruby>
                ) : (
                  current.word
                )}
              </div>
            ) : (
              <div className="text-2xl font-bold text-ink sm:text-3xl">{current.meaning}</div>
            )}
            {!flipped && <p className="mt-6 text-sm text-ink-muted">Ketuk kartu untuk melihat jawaban</p>}
          </div>

          {/* Belakang */}
          {flipped && (
            <div className="animate-fade-in border-t border-line pt-5 text-center">
              {showJpFront ? (
                <>
                  <p className="text-xl font-semibold text-ink">{current.meaning}</p>
                  {current.en && <p className="text-sm italic text-brand-600 dark:text-brand-300">{current.en}</p>}
                </>
              ) : (
                <p lang="ja" className="font-jp text-4xl font-bold text-ink">
                  {current.reading && current.reading !== current.word ? (
                    <ruby>
                      {current.word}
                      <rt className="text-sm font-normal text-ink-muted">{current.reading}</rt>
                    </ruby>
                  ) : (
                    current.word
                  )}
                </p>
              )}
              {(current.on || current.kun) && (
                <div lang="ja" className="mt-3 flex flex-wrap justify-center gap-2 text-sm">
                  {current.on && <span className="rounded-lg bg-surface-muted px-2.5 py-1 text-ink">音 {current.on}</span>}
                  {current.kun && <span className="rounded-lg bg-surface-muted px-2.5 py-1 text-ink">訓 {current.kun}</span>}
                </div>
              )}
              {current.example && (
                <div className="mt-4 rounded-xl bg-surface-muted p-3 text-left text-sm">
                  <p lang="ja" className="leading-8 text-ink">
                    <Furigana text={current.example} />
                  </p>
                  {current.exampleId && <p className="text-ink-muted">{current.exampleId}</p>}
                </div>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  speak(current.reading || current.word);
                }}
                className="mt-4 inline-flex h-8 items-center gap-1 rounded-lg border border-line px-3 text-sm text-ink transition-colors hover:border-brand-500"
              >
                🔊 Dengar
              </button>
            </div>
          )}
        </div>

        {/* Tombol */}
        {!flipped ? (
          <button
            type="button"
            onClick={() => {
              setFlipped(true);
              speak(current.reading || current.word);
            }}
            className="mt-4 h-12 w-full rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600"
          >
            Tampilkan jawaban <span className="hidden text-white/70 sm:inline">(Spasi)</span>
          </button>
        ) : (
          <div className="mt-4 grid grid-cols-4 gap-2">
            {RATINGS.map((b) => (
              <button
                key={b.r}
                type="button"
                onClick={() => rate(b.r)}
                className={`flex h-16 flex-col items-center justify-center rounded-xl border-2 bg-surface font-semibold transition-colors hover:text-white ${b.cls}`}
              >
                <span className="text-sm sm:text-base">{b.label}</span>
                <span className="text-[11px] font-normal opacity-80">{intervalLabel(prev, b.r)}</span>
              </button>
            ))}
          </div>
        )}
        {flipped && <p className="mt-2 hidden text-center text-xs text-ink-muted sm:block">Pintasan keyboard: 1 Lupa · 2 Sulit · 3 Bisa · 4 Mudah</p>}
      </div>
    );
  }

  /* ---------- Halaman awal ---------- */
  const sessionSize = counts.due + Math.min(counts.fresh, newLeft);
  const progressPct = Math.min(100, (srs.daily.newSeen / Math.max(1, srs.settings.newPerDay)) * 100);
  const limitedOf = (k: DeckKey) => (k === "kotoba" ? limitedCount.kotoba : k === "kanji" ? limitedCount.kanji : 0);

  return (
    <div>
      {/* Info akun Gratis */}
      {!isPro && (
        <section className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/50 bg-amber-400/10 p-4">
          <div className="min-w-0 text-sm">
            <p className="flex items-center gap-2 font-bold text-ink">
              <LockIcon /> Akun Gratis: {FREE_CARDS_PER_LEVEL} kartu per level
            </p>
            <p className="mt-1 text-ink-muted">
              Kotoba &amp; Kanji dibatasi {FREE_CARDS_PER_LEVEL} kartu tiap level. Dengan <b className="text-ink">Pro</b>: semua kartu N5–N2, flashcard Kosakata Industri, dan dek ⭐ Tersimpan.
            </p>
          </div>
          <Link href={UPGRADE_HREF} className="flex h-10 shrink-0 items-center rounded-xl bg-amber-400 px-5 text-sm font-extrabold text-black transition-colors hover:bg-amber-300">
            ★ Aktifkan Pro
          </Link>
        </section>
      )}

      {/* Ringkasan hari ini */}
      <section className="grid grid-cols-3 gap-2 sm:gap-3">
        {[
          { label: "Diulang hari ini", value: srs.daily.reviewed, icon: "✅" },
          { label: "Hari beruntun", value: srs.streak.count, icon: "🔥" },
          { label: "Kartu baru hari ini", value: `${srs.daily.newSeen}/${srs.settings.newPerDay}`, icon: "🆕" },
        ].map((s) => (
          <div key={s.label} className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface p-3 text-center sm:p-4">
            <span className="text-xl sm:text-2xl">{s.icon}</span>
            <span className="mt-1 text-lg font-extrabold tabular-nums text-ink sm:text-2xl">{s.value}</span>
            <span className="text-[11px] leading-tight text-ink-muted sm:text-xs">{s.label}</span>
          </div>
        ))}
      </section>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-muted">
        <div className="h-full bg-brand-500 transition-all" style={{ width: `${progressPct}%` }} />
      </div>

      {/* Pilih dek */}
      <h2 className="mt-8 text-lg font-bold text-ink">1. Pilih dek</h2>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {DECKS.map((d) => {
          const total = d.key === "saved" ? savedList.length : decks[d.key].length;
          const lockedDeck = !isPro && d.pro;
          const active = deck === d.key;
          const disabled = !lockedDeck && total === 0;
          const sub = lockedDeck
            ? "Khusus Pro"
            : !isPro
            ? `${limitedOf(d.key)} dari ${total} kartu`
            : d.key === "saved" && total === 0
            ? "Belum ada kata"
            : `${total} kartu`;
          return (
            <button
              key={d.key}
              type="button"
              disabled={disabled}
              onClick={() => setDeck(d.key)}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition-colors disabled:opacity-40 ${
                active ? "border-brand-500 bg-brand-500/10" : "border-line hover:border-brand-500/50"
              }`}
            >
              <span lang="ja" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-jp text-lg font-bold text-white ${d.color}`}>
                {d.jp}
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1.5 text-sm font-bold text-ink">
                  <span className="truncate">{d.label}</span>
                  {lockedDeck && <LockIcon />}
                </span>
                <span className={`block text-xs ${lockedDeck ? "font-semibold text-amber-600 dark:text-amber-400" : "text-ink-muted"}`}>{sub}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Pilih level */}
      <h2 className="mt-6 text-lg font-bold text-ink">2. Pilih level</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {LEVELS.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLevel(l)}
            className={`h-9 rounded-full px-4 text-sm font-semibold transition-colors ${
              level === l ? `${l === "all" ? "bg-brand-500" : LEVEL_COLOR[l]} text-white` : "border border-line text-ink hover:border-brand-500"
            }`}
          >
            {l === "all" ? "Semua" : l}
          </button>
        ))}
      </div>

      {/* Pengaturan */}
      <h2 className="mt-6 text-lg font-bold text-ink">3. Pengaturan</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-sm font-semibold text-ink">Kartu baru per hari</p>
          <div className="mt-2 flex gap-2">
            {[10, 20, 30, 50].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setNewPerDay(n)}
                className={`h-9 flex-1 rounded-lg text-sm font-semibold transition-colors ${
                  srs.settings.newPerDay === n ? "bg-brand-500 text-white" : "border border-line text-ink hover:border-brand-500"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="text-sm font-semibold text-ink">Sisi depan kartu</p>
          <div className="mt-2 flex gap-2">
            {[
              { k: "jp" as const, label: "Jepang → Arti" },
              { k: "id" as const, label: "Arti → Jepang" },
            ].map((o) => (
              <button
                key={o.k}
                type="button"
                onClick={() => setDirection(o.k)}
                className={`h-9 flex-1 rounded-lg text-sm font-semibold transition-colors ${
                  direction === o.k ? "bg-brand-500 text-white" : "border border-line text-ink hover:border-brand-500"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mulai */}
      {deckLocked ? (
        <section className="mt-6 rounded-2xl border border-amber-400/60 bg-amber-400/10 p-5 text-center sm:p-6">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/25">
            <LockIcon className="h-6 w-6" />
          </span>
          <h3 className="mt-3 text-lg font-extrabold text-ink">{deck === "industri" ? "Flashcard Kosakata Industri" : "Dek ⭐ Tersimpan"} khusus Pro</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-ink-muted">
            {deck === "industri"
              ? "Hafalkan istilah produksi, maintenance, QC, gudang, K3, dan printing dengan contoh kalimat berfurigana."
              : "Simpan kata dari Kamus & Terjemah dengan ☆, lalu hafalkan di dek pribadi Anda."}
          </p>
          <Link href={UPGRADE_HREF} className="mx-auto mt-4 flex h-11 w-fit items-center rounded-xl bg-amber-400 px-6 text-sm font-extrabold text-black transition-colors hover:bg-amber-300">
            ★ Aktifkan Pro
          </Link>
        </section>
      ) : (
        <section className="mt-6 rounded-2xl border border-brand-500/30 bg-brand-500/5 p-4 sm:p-5">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-2xl font-extrabold tabular-nums text-rose-500">{counts.due}</p>
              <p className="text-xs text-ink-muted">Perlu diulang</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold tabular-nums text-sky-500">{Math.min(counts.fresh, newLeft)}</p>
              <p className="text-xs text-ink-muted">Kartu baru</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold tabular-nums text-emerald-500">{counts.learned}</p>
              <p className="text-xs text-ink-muted">Sudah dipelajari</p>
            </div>
          </div>
          <button
            type="button"
            disabled={sessionSize === 0}
            onClick={startSession}
            className="mt-4 h-12 w-full rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-40"
          >
            {sessionSize > 0 ? `Mulai belajar (${sessionSize} kartu)` : deckCards.length === 0 ? "Tidak ada kartu di pilihan ini" : "Selesai untuk hari ini 🎉"}
          </button>
          {sessionSize === 0 && deckCards.length > 0 && (
            <p className="mt-2 text-center text-xs text-ink-muted">Kembali besok, atau naikkan jumlah kartu baru per hari.</p>
          )}
        </section>
      )}

      <p className="mt-4 text-xs text-ink-muted">
        Progres disimpan di browser perangkat ini. Kata yang sering lupa akan muncul lebih sering; yang sudah hafal muncul makin jarang.
      </p>
    </div>
  );
}
