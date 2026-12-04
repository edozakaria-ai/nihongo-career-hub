import * as DATA from "@/data";

/** Bentuk soal yang dipakai Mini Test & Real Test (dibaca dari QUESTIONS di src/data/questions.ts) */
export type TestQuestion = {
  id: string;
  level: string;
  category: string;
  prompt: string;
  stem: string;
  options: string[];
  answerIndex: number;
  explanation: string;
};

export const TEST_LEVELS = ["N5", "N4", "N3", "N2"] as const;
export type TestLevel = (typeof TEST_LEVELS)[number];

export const LEVEL_STYLE: Record<TestLevel, { bg: string; card: string; label: string }> = {
  N5: { bg: "bg-emerald-500", card: "border-emerald-500/40 bg-emerald-500/10 hover:border-emerald-400", label: "Pemula" },
  N4: { bg: "bg-sky-500", card: "border-sky-500/40 bg-sky-500/10 hover:border-sky-400", label: "Dasar Lanjut" },
  N3: { bg: "bg-amber-500", card: "border-amber-500/40 bg-amber-500/10 hover:border-amber-400", label: "Menengah" },
  N2: { bg: "bg-rose-500", card: "border-rose-500/40 bg-rose-500/10 hover:border-rose-400", label: "Menengah Atas" },
};

export const CATEGORY_LABEL: Record<string, string> = {
  kanji: "Kanji",
  kosakata: "Kosakata",
  "tata-bahasa": "Tata Bahasa",
  membaca: "Membaca",
};
export const categoryLabel = (c: string) => CATEGORY_LABEL[c] ?? c;

/** Ambil bank soal. Dibuat longgar agar tidak error walau bentuk data sedikit berbeda. */
export function loadQuestions(): TestQuestion[] {
  const raw = (DATA as unknown as Record<string, unknown>)["QUESTIONS"];
  if (!Array.isArray(raw)) return [];
  const out: TestQuestion[] = [];
  for (const r of raw as Record<string, unknown>[]) {
    const options = Array.isArray(r.options) ? (r.options.filter((o) => typeof o === "string") as string[]) : [];
    const answerIndex = typeof r.answerIndex === "number" ? r.answerIndex : -1;
    if (options.length < 2 || answerIndex < 0 || answerIndex >= options.length) continue;
    out.push({
      id: String(r.id ?? `q-${out.length}`),
      level: String(r.level ?? ""),
      category: String(r.category ?? ""),
      prompt: String(r.prompt ?? ""),
      stem: String(r.stem ?? ""),
      options,
      answerIndex,
      explanation: String(r.explanation ?? ""),
    });
  }
  return out;
}

export function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

export const fmtTime = (totalSec: number): string => {
  const s = Math.max(0, Math.floor(totalSec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};
