/**
 * SRS (Spaced Repetition System) — Nihongo Career Hub
 * Jadwal pengulangan ala Anki (SM-2 sederhana). Semua data disimpan di browser (localStorage).
 */

export type Rating = 0 | 1 | 2 | 3; // 0 Lupa, 1 Sulit, 2 Bisa, 3 Mudah

export interface CardState {
  ease: number; // faktor kemudahan (min 1.3)
  interval: number; // jarak hari
  due: number; // waktu muncul berikutnya (ms)
  reps: number; // berapa kali berhasil berturut-turut
  lapses: number; // berapa kali lupa
}

export interface SavedWord {
  word: string;
  reading: string;
  meaning: string;
  en?: string;
  level?: string;
  savedAt: number;
}

export interface SrsData {
  cards: Record<string, CardState>;
  daily: { date: string; reviewed: number; newSeen: number };
  streak: { last: string; count: number };
  settings: { newPerDay: number };
}

const KEY = "nch-srs-v1";
const SAVED_KEY = "nch-saved-v1";
const DAY = 24 * 60 * 60 * 1000;

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const yesterday = () => {
  const d = new Date(Date.now() - DAY);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const EMPTY: SrsData = {
  cards: {},
  daily: { date: "", reviewed: 0, newSeen: 0 },
  streak: { last: "", count: 0 },
  settings: { newPerDay: 20 },
};

export function loadSrs(): SrsData {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null") as Partial<SrsData> | null;
    const data: SrsData = {
      cards: raw?.cards ?? {},
      daily: raw?.daily ?? EMPTY.daily,
      streak: raw?.streak ?? EMPTY.streak,
      settings: { ...EMPTY.settings, ...(raw?.settings ?? {}) },
    };
    if (data.daily.date !== today()) data.daily = { date: today(), reviewed: 0, newSeen: 0 };
    // streak putus jika kemarin tidak belajar
    if (data.streak.last && data.streak.last !== today() && data.streak.last !== yesterday()) {
      data.streak = { last: data.streak.last, count: 0 };
    }
    return data;
  } catch {
    return { ...EMPTY, daily: { date: today(), reviewed: 0, newSeen: 0 } };
  }
}

export function saveSrs(data: SrsData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* penyimpanan penuh / mode privat — abaikan */
  }
}

/** Hitung jadwal baru untuk sebuah kartu */
export function schedule(prev: CardState | undefined, r: Rating, now = Date.now()): CardState {
  const s: CardState = prev ? { ...prev } : { ease: 2.5, interval: 0, due: now, reps: 0, lapses: 0 };
  if (r === 0) {
    s.lapses += 1;
    s.reps = 0;
    s.ease = Math.max(1.3, s.ease - 0.2);
    s.interval = 0;
    s.due = now + 60 * 1000; // muncul lagi di sesi ini
    return s;
  }
  if (r === 1) {
    s.ease = Math.max(1.3, s.ease - 0.15);
    s.interval = s.reps === 0 ? 1 : Math.max(1, Math.round(s.interval * 1.2));
  } else if (r === 2) {
    s.interval = s.reps === 0 ? 1 : s.reps === 1 ? 3 : Math.round(s.interval * s.ease);
  } else {
    s.ease += 0.15;
    s.interval = s.reps === 0 ? 4 : Math.round(Math.max(s.interval, 1) * s.ease * 1.3);
  }
  s.reps += 1;
  s.due = now + s.interval * DAY;
  return s;
}

/** Label jarak untuk tombol, mis. "1 mnt", "3 hr", "2 bln" */
export function intervalLabel(prev: CardState | undefined, r: Rating): string {
  if (r === 0) return "1 mnt";
  const d = schedule(prev, r, 0).interval;
  if (d < 30) return `${d} hr`;
  if (d < 365) return `${Math.round(d / 30)} bln`;
  return `${(d / 365).toFixed(1)} thn`;
}

/** Catat aktivitas hari ini (jumlah review + streak) */
export function markReviewed(data: SrsData, wasNew: boolean): SrsData {
  const t = today();
  const daily = data.daily.date === t ? { ...data.daily } : { date: t, reviewed: 0, newSeen: 0 };
  daily.reviewed += 1;
  if (wasNew) daily.newSeen += 1;
  let streak = data.streak;
  if (streak.last !== t) {
    streak = { last: t, count: streak.last === yesterday() ? streak.count + 1 : 1 };
  }
  return { ...data, daily, streak };
}

/* ---------- Kata tersimpan (⭐) ---------- */
export function loadSaved(): SavedWord[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY) || "[]") as SavedWord[];
  } catch {
    return [];
  }
}

export function isSaved(word: string): boolean {
  return loadSaved().some((w) => w.word === word);
}

/** Simpan / hapus kata dari dek ⭐ Tersimpan. Mengembalikan status terbaru (true = tersimpan). */
export function toggleSaved(w: Omit<SavedWord, "savedAt">): boolean {
  const list = loadSaved();
  const idx = list.findIndex((x) => x.word === w.word);
  if (idx >= 0) list.splice(idx, 1);
  else list.unshift({ ...w, savedAt: Date.now() });
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(list));
    window.dispatchEvent(new Event("nch-saved-change"));
  } catch {
    /* abaikan */
  }
  return idx < 0;
}
