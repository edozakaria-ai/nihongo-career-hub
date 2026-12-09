"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { VOCABULARY } from "@/data";
import { KOSAKATA_INDUSTRI } from "@/data/kerja/kosakata-industri";
import { loadSaved, toggleSaved } from "@/lib/srs";
import JapaneseCandidates from "./JapaneseCandidates";

/**
 * TranslateBar (dengan furigana otomatis) — cari kosakata (kamus lokal) + terjemah OTOMATIS saat mengetik.
 * - Kamus: data VOCABULARY + Kosakata Industri (langsung, tanpa internet tambahan).
 * - Terjemah: MyMemory API, dijalankan otomatis ±0,7 detik setelah berhenti mengetik.
 *   Hasil disimpan (cache) agar teks yang sama tidak diterjemahkan ulang → hemat kuota.
 */

type Lang = "id" | "ja" | "en";
const LANG_LABEL: Record<Lang, string> = { id: "Indonesia", ja: "Jepang", en: "Inggris" };
const MAX_CHARS = 500;
const DEBOUNCE_MS = 700; // jeda setelah berhenti mengetik sebelum menerjemahkan

/* ---------- Furigana otomatis (kuromoji dari CDN, tanpa instal paket) ---------- */
const KUROMOJI_JS = "https://cdn.jsdelivr.net/npm/kuromoji@0.1.2/build/kuromoji.js";
const KUROMOJI_DICT = "https://cdn.jsdelivr.net/npm/kuromoji@0.1.2/dict/";

type RubyPart = { text: string; rt?: string };
type Tok = [string, string]; // [surface, reading katakana]

/*
 * PENTING: kuromoji dijalankan di Web Worker (thread terpisah).
 * Memuat kamusnya (beberapa MB) sangat berat; kalau dijalankan di thread utama,
 * seluruh halaman membeku (tombol tidak bisa diklik). Di worker, halaman tetap lancar.
 */
const WORKER_SRC = `
importScripts("${KUROMOJI_JS}");
var tk = null, waiting = [], building = false, failed = false;
function reply(m) {
  if (failed) { postMessage({ id: m.id, error: true }); return; }
  if (!tk) { waiting.push(m); build(); return; }
  if (m.text == null) { postMessage({ id: m.id, ready: true }); return; }
  try {
    var t = tk.tokenize(m.text).map(function (x) { return [x.surface_form, x.reading || ""]; });
    postMessage({ id: m.id, tokens: t });
  } catch (e) { postMessage({ id: m.id, error: true }); }
}
function build() {
  if (building) return;
  building = true;
  kuromoji.builder({ dicPath: "${KUROMOJI_DICT}" }).build(function (err, t) {
    var w = waiting; waiting = [];
    if (err) { failed = true; w.forEach(function (m) { postMessage({ id: m.id, error: true }); }); return; }
    tk = t; w.forEach(reply);
  });
}
onmessage = function (e) { reply(e.data); };
`;

let worker: Worker | null = null;
let workerBroken = false;
let reqSeq = 0;
const pending = new Map<number, { resolve: (t: Tok[] | null) => void }>();

function getWorker(): Worker | null {
  if (workerBroken || typeof window === "undefined" || typeof Worker === "undefined") return null;
  if (worker) return worker;
  try {
    const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: "text/javascript" }));
    worker = new Worker(url);
    worker.onmessage = (e: MessageEvent) => {
      const { id, tokens } = e.data || {};
      const p = pending.get(id);
      if (!p) return;
      pending.delete(id);
      p.resolve(tokens ?? null);
    };
    worker.onerror = () => {
      workerBroken = true;
      pending.forEach((p) => p.resolve(null));
      pending.clear();
    };
  } catch {
    workerBroken = true;
    return null;
  }
  return worker;
}

// Kirim teks ke worker, terima token. null = belum/tidak tersedia (pakai furigana instan saja)
function tokenizeInWorker(text: string | null): Promise<Tok[] | null> {
  const w = getWorker();
  if (!w) return Promise.resolve(null);
  return new Promise((resolve) => {
    const id = ++reqSeq;
    pending.set(id, { resolve });
    w.postMessage({ id, text });
  });
}

const isKanji = (c: string) => /[\u3400-\u9fff\u3005]/.test(c);
const toHira = (s: string) => s.replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

// Pisahkan okurigana: 食べる + たべる → [食|た] + べる
function alignRuby(surface: string, readingKata?: string): RubyPart[] {
  if (!readingKata || readingKata === "*" || ![...surface].some(isKanji)) return [{ text: surface }];
  const r = toHira(readingKata);
  const sf = toHira(surface);
  let a = 0;
  while (a < surface.length && a < r.length && !isKanji(surface[a]) && sf[a] === r[a]) a++;
  let b = 0;
  while (
    b < surface.length - a &&
    b < r.length - a &&
    !isKanji(surface[surface.length - 1 - b]) &&
    sf[surface.length - 1 - b] === r[r.length - 1 - b]
  )
    b++;
  const parts: RubyPart[] = [];
  if (a) parts.push({ text: surface.slice(0, a) });
  parts.push({ text: surface.slice(a, surface.length - b), rt: r.slice(a, r.length - b) });
  if (b) parts.push({ text: surface.slice(surface.length - b) });
  return parts;
}

// Furigana instan dari kamus lokal (pencocokan kata terpanjang) — dipakai sambil menunggu kuromoji
let readingMap: Map<string, string> | null = null;
let maxWordLen = 1;
function getReadingMap(): Map<string, string> {
  if (readingMap) return readingMap;
  readingMap = new Map();
  for (const e of DICT) {
    const w = e.word.split(/[,、/・\s]/)[0];
    const r = e.reading.split(/[,、/・\s]/)[0];
    if (!w || !r || ![...w].some(isKanji) || readingMap.has(w)) continue;
    readingMap.set(w, r);
    maxWordLen = Math.max(maxWordLen, w.length);
  }
  return readingMap;
}

function quickFurigana(text: string): RubyPart[] {
  const map = getReadingMap();
  const out: RubyPart[] = [];
  let i = 0;
  let plain = "";
  while (i < text.length) {
    let matched = false;
    if (isKanji(text[i])) {
      for (let len = Math.min(maxWordLen, text.length - i); len >= 1; len--) {
        const w = text.slice(i, i + len);
        const r = map.get(w);
        if (r) {
          if (plain) out.push({ text: plain });
          plain = "";
          out.push(...alignRuby(w, r));
          i += len;
          matched = true;
          break;
        }
      }
    }
    if (!matched) {
      plain += text[i];
      i++;
    }
  }
  if (plain) out.push({ text: plain });
  return out;
}

// Siapkan kamus kuromoji di worker (tidak membekukan halaman)
function preloadTokenizer() {
  if (typeof window === "undefined") return;
  setTimeout(() => void tokenizeInWorker(null), 1500);
}

function useFurigana(text: string, enabled: boolean): RubyPart[] | null {
  const [parts, setParts] = useState<RubyPart[] | null>(null);

  useEffect(() => {
    if (!enabled || !text || !hasJapanese(text)) {
      setParts(null);
      return;
    }
    let alive = true;
    // 1) langsung tampilkan furigana dari kamus lokal
    setParts(quickFurigana(text));
    // 2) ganti dengan hasil kuromoji (dari worker) yang lebih lengkap
    tokenizeInWorker(text).then((toks) => {
      if (alive && toks) setParts(toks.flatMap(([sf, rd]) => alignRuby(sf, rd)));
    });
    return () => {
      alive = false;
    };
  }, [text, enabled]);

  return parts;
}

function RubyText({ parts }: { parts: RubyPart[] }) {
  return (
    <>
      {parts.map((p, i) =>
        p.rt ? (
          <ruby key={i}>
            {p.text}
            <rt className="text-[0.55em] font-normal text-ink-muted">{p.rt}</rt>
          </ruby>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  );
}

/* ---------- Kamus lokal ---------- */
type Entry = { word: string; reading: string; meaning: string; en: string; level: string; source: string };

function pick(o: Record<string, unknown>, keys: string[]): string {
  for (const k of keys) {
    const v = o[k];
    if (typeof v === "string" && v.trim()) return v;
    if (Array.isArray(v) && v.length && v.every((x) => typeof x === "string")) return (v as string[]).join(", ");
  }
  return "";
}

const DICT: Entry[] = (() => {
  const out: Entry[] = [];
  const seen = new Set<string>();
  const add = (e: Entry) => {
    const key = `${e.word}|${e.meaning}`;
    if (!e.word || seen.has(key)) return;
    seen.add(key);
    out.push(e);
  };
  for (const raw of VOCABULARY as unknown as Record<string, unknown>[]) {
    add({
      word: pick(raw, ["word", "kanji", "jp", "japanese", "term", "expression", "kana"]),
      reading: pick(raw, ["reading", "kana", "hiragana", "furigana", "yomi"]),
      meaning: pick(raw, ["meaning", "meaningId", "arti", "translation", "indonesian", "idn"]),
      en: pick(raw, ["en", "english", "meaningEn"]),
      level: pick(raw, ["level", "jlpt"]),
      source: "Kotoba",
    });
  }
  for (const k of KOSAKATA_INDUSTRI) {
    add({ word: k.word, reading: k.reading, meaning: k.meaning, en: k.en, level: k.level, source: "Industri" });
  }
  return out;
})();

function searchDict(q: string): Entry[] {
  const s = q.trim().toLowerCase();
  if (!s || s.length > 30) return [];
  const exact: Entry[] = [];
  const partial: Entry[] = [];
  for (const e of DICT) {
    const fields = [e.word, e.reading, e.meaning.toLowerCase(), e.en.toLowerCase()];
    const isExact =
      e.word === s ||
      e.reading === s ||
      e.meaning.toLowerCase().split(/[,;/、]\s*/).includes(s) ||
      e.en.toLowerCase().split(/[,;/]\s*/).includes(s);
    if (isExact) exact.push(e);
    else if (fields.some((f) => f && f.includes(s))) partial.push(e);
    if (exact.length + partial.length > 60) break;
  }
  return [...exact, ...partial].slice(0, 8);
}

/* ---------- Terjemah (MyMemory) ---------- */
const hasJapanese = (t: string) => /[\u3040-\u30ff\u3400-\u9fff]/.test(t);
const bytes = (t: string) => new TextEncoder().encode(t).length;

// MyMemory membatasi 500 byte per permintaan → potong per kalimat
function chunkText(text: string, limit = 450): string[] {
  const sentences = text.split(/(?<=[。．！？!?.\n])/);
  const chunks: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if (bytes(cur + s) <= limit) {
      cur += s;
      continue;
    }
    if (cur) chunks.push(cur);
    cur = "";
    if (bytes(s) <= limit) {
      cur = s;
    } else {
      let piece = "";
      for (const ch of s) {
        if (bytes(piece + ch) > limit) {
          chunks.push(piece);
          piece = "";
        }
        piece += ch;
      }
      cur = piece;
    }
  }
  if (cur.trim()) chunks.push(cur);
  return chunks.filter((c) => c.trim());
}

function decodeEntities(t: string): string {
  return t
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

async function translate(text: string, from: Lang, to: Lang, signal: AbortSignal): Promise<string> {
  const parts = chunkText(text);
  const results: string[] = [];
  for (const p of parts) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(p)}&langpair=${from}|${to}`;
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error("Layanan terjemahan sedang sibuk. Coba lagi sebentar.");
    const data = await res.json();
    const out: string = data?.responseData?.translatedText ?? "";
    if (data?.quotaFinished || /MYMEMORY WARNING/i.test(out)) {
      throw new Error("Kuota terjemahan gratis hari ini sudah habis. Coba lagi besok — pencarian kamus di bawah tetap bisa dipakai.");
    }
    if (Number(data?.responseStatus) !== 200) throw new Error("Terjemahan gagal. Coba ubah kalimatnya.");
    results.push(decodeEntities(out));
  }
  return results.join(to === "ja" ? "" : " ").trim();
}

/* ---------- Suara → Tulisan (Web Speech API bawaan browser) ---------- */
type SRAlt = { transcript: string; confidence: number };
type SRResult = { isFinal: boolean; length: number; [i: number]: SRAlt };
type SREvent = { resultIndex: number; results: ArrayLike<SRResult> };
type SRInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type SRCtor = new () => SRInstance;

const SPEECH_LANG: Record<Lang, string> = { id: "id-ID", ja: "ja-JP", en: "en-US" };

// Pilih alternatif dengan tingkat keyakinan tertinggi
function bestAlt(r: SRResult): string {
  let best = r[0]?.transcript ?? "";
  let conf = r[0]?.confidence ?? 0;
  for (let i = 1; i < r.length; i++) {
    if ((r[i]?.confidence ?? 0) > conf) {
      conf = r[i].confidence;
      best = r[i].transcript;
    }
  }
  return best.trim();
}

const norm = (t: string) => t.toLowerCase().replace(/[\s、。,.!?！？]/g, "");

// Gabungkan potongan hasil tanpa pengulangan (bug Chrome Android: hasil baru mengulang hasil lama)
function mergeSegments(segs: string[], sep: string): string {
  let out = "";
  for (const seg of segs) {
    if (!seg) continue;
    const a = norm(out);
    const b = norm(seg);
    if (!a) out = seg;
    else if (b.startsWith(a)) out = seg; // segmen baru sudah memuat yang lama → ganti
    else if (a.endsWith(b) || a.includes(b)) continue; // segmen sudah ada → lewati
    else out = out + sep + seg;
  }
  return out;
}

// Rapikan: hapus kata yang berulang berturut-turut ("tolong tolong cek" → "tolong cek")
function cleanTranscript(t: string, lang: Lang): string {
  let s = t.replace(/\s+/g, " ").trim();
  if (lang !== "ja") s = s.replace(/\b([\p{L}\p{N}']+)(\s+\1\b)+/giu, "$1");
  else s = s.replace(/\s+/g, "");
  return s;
}

const isMobileUA = () => typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

function useSpeechInput(lang: Lang, onText: (t: string) => void) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState("");
  const recRef = useRef<SRInstance | null>(null);
  const wantRef = useRef(false); // pengguna masih ingin merekam
  const baseRef = useRef(""); // teks yang sudah pasti (dari sesi sebelumnya)
  const sessionRef = useRef(""); // teks sesi saat ini
  const onTextRef = useRef(onText);
  onTextRef.current = onText;

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor };
    setSupported(!!(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => {
      wantRef.current = false;
      recRef.current?.abort();
    };
  }, []);

  const sep = lang === "ja" ? "" : " ";

  const emit = () => {
    const joined = [baseRef.current, sessionRef.current].filter(Boolean).join(sep);
    onTextRef.current(cleanTranscript(joined, lang).slice(0, MAX_CHARS));
  };

  const startSession = () => {
    const w = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;

    const rec = new Ctor();
    rec.lang = SPEECH_LANG[lang];
    // Di HP mode "continuous" sering membuat teks berulang → pakai sesi pendek yang diulang otomatis
    rec.continuous = !isMobileUA();
    rec.interimResults = true;
    rec.maxAlternatives = 3;
    sessionRef.current = "";

    rec.onresult = (e) => {
      // Selalu susun ulang dari SEMUA hasil (bukan menambah) → tidak ada pengulangan
      const finals: string[] = [];
      let interim = "";
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        const t = bestAlt(r);
        if (r.isFinal) finals.push(t);
        else interim = mergeSegments([interim, t], sep);
      }
      sessionRef.current = mergeSegments([mergeSegments(finals, sep), interim], sep);
      emit();
    };

    rec.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return; // diam sebentar bukan error
      const msg: Record<string, string> = {
        "not-allowed": "Izin mikrofon ditolak. Izinkan mikrofon di pengaturan browser (ikon 🔒 di address bar).",
        "service-not-allowed": "Browser ini tidak mengizinkan pengenalan suara. Coba pakai Chrome.",
        "audio-capture": "Mikrofon tidak ditemukan atau sedang dipakai aplikasi lain.",
        network: "Pengenalan suara butuh koneksi internet.",
        "language-not-supported": "Bahasa ini belum didukung pengenalan suara di perangkat Anda.",
      };
      setMicError(msg[e.error] ?? "Pengenalan suara gagal. Coba lagi.");
      wantRef.current = false;
    };

    rec.onend = () => {
      // simpan hasil sesi ini sebagai teks pasti
      if (sessionRef.current) {
        baseRef.current = mergeSegments([baseRef.current, sessionRef.current], sep);
        sessionRef.current = "";
        emit();
      }
      if (wantRef.current) {
        // lanjut merekam (HP memutus sesi setelah jeda)
        try {
          startSession();
          return;
        } catch {
          /* jatuh ke bawah */
        }
      }
      wantRef.current = false;
      setListening(false);
    };

    recRef.current = rec;
    rec.start();
  };

  const start = (currentText: string) => {
    recRef.current?.abort();
    baseRef.current = currentText.trim();
    sessionRef.current = "";
    setMicError("");
    wantRef.current = true;
    try {
      startSession();
      setListening(true);
    } catch {
      wantRef.current = false;
      setListening(false);
    }
  };

  const stop = () => {
    wantRef.current = false;
    recRef.current?.stop();
  };

  // Hentikan rekaman jika bahasa asal diganti
  useEffect(() => {
    wantRef.current = false;
    recRef.current?.abort();
    setListening(false);
  }, [lang]);

  return { supported, listening, micError, start, stop };
}

/* ---------- Komponen ---------- */
export default function TranslateBar({ compact = false }: { compact?: boolean }) {
  const [from, setFrom] = useState<Lang>("id");
  const [to, setTo] = useState<Lang>("ja");
  const [text, setText] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const [composing, setComposing] = useState(false); // sedang mengetik dengan keyboard Jepang (IME)

  const cache = useRef(new Map<string, string>());
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => setCanSpeak(typeof window !== "undefined" && "speechSynthesis" in window), []);

  const mic = useSpeechInput(from, setText);

  // Kata yang disimpan ke dek ⭐ Hafalan
  const [savedWords, setSavedWords] = useState<Set<string>>(new Set());
  useEffect(() => {
    const refresh = () => setSavedWords(new Set(loadSaved().map((w) => w.word)));
    refresh();
    window.addEventListener("nch-saved-change", refresh);
    return () => window.removeEventListener("nch-saved-change", refresh);
  }, []);

  // Otomatis ganti arah jika pengguna mengetik huruf Jepang
  useEffect(() => {
    if (!text) return;
    if (hasJapanese(text) && from !== "ja") {
      setFrom("ja");
      setTo(from === "en" ? "en" : "id");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  // ===== Terjemah otomatis saat mengetik =====
  useEffect(() => {
    const t = text.trim();
    abortRef.current?.abort();

    if (!t) {
      setResult("");
      setError("");
      setLoading(false);
      return;
    }
    if (composing) return; // tunggu sampai huruf Jepang selesai dikonversi

    const key = `${from}|${to}|${t}`;
    const hit = cache.current.get(key);
    if (hit !== undefined) {
      setResult(hit);
      setError("");
      setLoading(false);
      return;
    }

    setLoading(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;

    const timer = setTimeout(async () => {
      try {
        const out = await translate(t, from, to, ctrl.signal);
        cache.current.set(key, out);
        setResult(out);
        setError("");
      } catch (e) {
        if ((e as Error)?.name === "AbortError") return;
        setError(e instanceof Error ? e.message : "Terjemahan gagal.");
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [text, from, to, composing]);

  const dict = useMemo(() => searchDict(text), [text]);
  const furi = useFurigana(result, to === "ja");
  const inputFuri = useFurigana(text, from === "ja");
  const showJapaneseCandidates = from === "ja" && to === "id";

  // Siapkan pembaca furigana sejak halaman dibuka agar saat hasil muncul sudah siap
  useEffect(() => {
    preloadTokenizer();
  }, []);

  const swap = () => {
    setFrom(to);
    setTo(from);
    if (result) setText(result);
  };
  const changeFrom = (l: Lang) => {
    setFrom(l);
    if (l === to) setTo(l === "ja" ? "id" : "ja");
  };
  const changeTo = (l: Lang) => {
    setTo(l);
    if (l === from) setFrom(l === "ja" ? "id" : "ja");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* abaikan */
    }
  };

  const speak = (t: string, lang: Lang) => {
    if (!canSpeak || !t) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.lang = lang === "ja" ? "ja-JP" : lang === "en" ? "en-US" : "id-ID";
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  };

  const LangSelect = ({ value, onChange, label }: { value: Lang; onChange: (l: Lang) => void; label: string }) => (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value as Lang)}
      className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-2 py-2 text-sm font-semibold text-ink outline-none focus:border-brand-500"
    >
      {(Object.keys(LANG_LABEL) as Lang[]).map((l) => (
        <option key={l} value={l}>
          {LANG_LABEL[l]}
        </option>
      ))}
    </select>
  );

  return (
    <div className="rounded-2xl border border-line bg-surface p-3 shadow-sm sm:p-5">
      {compact && (
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-ink">
           <span
  lang="ja"
  className="mr-2 font-jp text-4xl font-normal leading-none text-[#D8D3CB]"
>
  翻訳
</span>
            Kamus & Terjemah
          </h2>
          <Link href="/terjemah" className="shrink-0 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">
            Buka penuh →
          </Link>
        </div>
      )}

      {/* Pilihan bahasa */}
      <div className="flex items-center gap-2">
        <LangSelect value={from} onChange={changeFrom} label="Bahasa asal" />
        <button
          type="button"
          onClick={swap}
          aria-label="Tukar bahasa"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-ink transition hover:rotate-180 hover:border-brand-500 hover:text-brand-600"
        >
          ⇄
        </button>
        <LangSelect value={to} onChange={changeTo} label="Bahasa tujuan" />
      </div>

      {/* Input & hasil */}
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {/* Kotak input: textarea + baris tombol berada DI DALAM satu kotak yang sama */}
        <div
          className={`flex min-h-[168px] flex-col overflow-hidden rounded-xl border bg-surface-muted transition-colors focus-within:border-brand-500 ${
            mic.listening ? "border-red-500 ring-2 ring-red-500/30" : "border-line"
          }`}
        >
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
            onFocus={() => void tokenizeInWorker(null)}
            onCompositionStart={() => setComposing(true)}
            onCompositionEnd={(e) => {
              setComposing(false);
              setText((e.target as HTMLTextAreaElement).value.slice(0, MAX_CHARS));
            }}
            rows={compact ? 3 : 5}
            placeholder={
              mic.listening
                ? "🎙️ Silakan bicara…"
                : from === "ja"
                ? "日本語を入力… (contoh: 確認してください)"
                : "Ketik atau tekan 🎤 lalu bicara… (contoh: tolong cek mesin ini)"
            }
            className="block w-full flex-1 resize-none border-0 bg-transparent p-3 text-base leading-relaxed text-ink outline-none placeholder:text-ink-muted focus:ring-0"
          />

          {/* Baris bawah — tinggi & gaya tombol sama persis dengan kotak hasil */}
          <div className="flex h-12 shrink-0 items-center justify-between gap-2 px-3">
            <div className="flex min-w-0 items-center gap-2">
              {mic.supported && (
                <button
                  type="button"
                  onClick={() => (mic.listening ? mic.stop() : mic.start(text))}
                  aria-label={mic.listening ? "Berhenti merekam" : "Bicara untuk mengetik"}
                  aria-pressed={mic.listening}
                  title={mic.listening ? "Berhenti" : `Bicara (${LANG_LABEL[from]})`}
                  className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                    mic.listening
                      ? "border-red-500 bg-red-500 text-white"
                      : "border-line text-ink hover:border-brand-500 hover:text-brand-600"
                  }`}
                >
                  {mic.listening && <span className="absolute inset-0 animate-ping rounded-lg bg-red-500/40" />}
                  <svg viewBox="0 0 24 24" className="relative h-4 w-4" fill="currentColor" aria-hidden="true">
                    {mic.listening ? (
                      <rect x="7" y="7" width="10" height="10" rx="2" />
                    ) : (
                      <path d="M12 14a3 3 0 003-3V6a3 3 0 10-6 0v5a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 006 6.92V21h2v-3.08A7 7 0 0019 11h-2z" />
                    )}
                  </svg>
                </button>
              )}
              {mic.listening ? (
                <span className="truncate text-xs font-semibold text-red-500">Mendengarkan ({LANG_LABEL[from]})…</span>
              ) : (
                <span className="text-xs tabular-nums text-ink-muted">
                  {text.length}/{MAX_CHARS}
                </span>
              )}
            </div>
            {text && (
              <button
                type="button"
                onClick={() => {
                  mic.stop();
                  setText("");
                  setResult("");
                  setError("");
                }}
                className="flex h-8 shrink-0 items-center gap-1 rounded-lg border border-line px-2.5 text-sm text-ink transition-colors hover:border-brand-500 hover:text-brand-600"
              >
                ✕ Hapus
              </button>
            )}
          </div>
        </div>

        <div aria-live="polite" className="relative flex min-h-[168px] flex-col overflow-hidden rounded-xl border border-line bg-surface-muted p-3 pb-0">
          {/* Indikator kecil saat sedang menerjemahkan (hasil lama tetap terlihat) */}
          {loading && (
            <span className="absolute right-3 top-2 flex items-center gap-1 text-xs text-ink-muted">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />
              menerjemahkan
            </span>
          )}

          {error ? (
            <p className="pb-3 text-sm text-red-500">{error}</p>
          ) : result ? (
            <>
              <p
                lang={to}
                className={`flex-1 whitespace-pre-wrap text-ink transition-opacity ${loading ? "opacity-50" : ""} ${
                  to === "ja" ? "font-jp text-lg leading-[2.4]" : "text-base"
                }`}
              >
                {to === "ja" && furi ? <RubyText parts={furi} /> : result}
              </p>
              <div className="-mx-3 flex h-12 shrink-0 items-center justify-end gap-2 px-3 text-sm">
                {canSpeak && (
                  <button type="button" onClick={() => speak(result, to)} className="flex h-8 items-center gap-1 rounded-lg border border-line px-2.5 text-ink transition-colors hover:border-brand-500 hover:text-brand-600">
                    🔊 Dengar
                  </button>
                )}
                <button type="button" onClick={copy} className="flex h-8 items-center gap-1 rounded-lg border border-line px-2.5 text-ink transition-colors hover:border-brand-500 hover:text-brand-600">
                  {copied ? "✓ Tersalin" : "📋 Salin"}
                </button>
              </div>
            </>
          ) : (
            !loading && <p className="pb-3 text-sm text-ink-muted">Terjemahan muncul otomatis saat Anda mengetik.</p>
          )}
        </div>
      </div>

      {from === "ja" && inputFuri && (
  <div className="mt-4 rounded-xl border border-line bg-surface-muted p-4">
    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
      読み方 · Furigana
    </p>

    <p
      lang="ja"
      className="whitespace-pre-wrap break-words font-jp text-lg leading-[2.8] text-ink"
    >
      <RubyText parts={inputFuri} />
    </p>
  </div>
)}
      {mic.micError && <p className="mt-2 text-sm text-red-500">{mic.micError}</p>}
      <p className="mt-2 text-xs text-ink-muted">Terjemahan mesin — bisa kurang tepat untuk dokumen resmi.</p>

      {/* Pilihan kanji berdasarkan romaji atau hiragana */}
<JapaneseCandidates
  query={text}
  enabled={showJapaneseCandidates}
  entries={DICT}
  onChoose={(word) => setText(word)}
/>

{/* Hasil kamus */}
{dict.length > 0 && (
        <div className="mt-4 border-t border-line pt-4">
          <p className="mb-2 text-sm font-bold text-ink">📖 Ditemukan di kamus</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {dict.map((e, i) => (
              <li key={`${e.word}-${i}`} className="flex items-start justify-between gap-2 rounded-xl border border-line p-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span lang="ja" className="font-jp text-xl font-bold text-ink">
                      {e.word}
                    </span>
                    {e.reading && e.reading !== e.word && (
                      <span lang="ja" className="text-sm text-ink-muted">
                        {e.reading}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-ink">{e.meaning}</p>
                  {e.en && <p className="text-xs italic text-brand-600 dark:text-brand-300">{e.en}</p>}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  {e.level && <span className="rounded bg-surface-muted px-1.5 py-0.5 text-xs font-bold text-ink">{e.level}</span>}
                  <span className="text-[10px] text-ink-muted">{e.source}</span>
                  <button
                    type="button"
                    onClick={() => toggleSaved({ word: e.word, reading: e.reading, meaning: e.meaning, en: e.en, level: e.level })}
                    aria-label={savedWords.has(e.word) ? `Hapus ${e.word} dari hafalan` : `Simpan ${e.word} ke hafalan`}
                    title={savedWords.has(e.word) ? "Tersimpan di Hafalan" : "Simpan ke Hafalan"}
                    className={`text-base leading-none transition-colors ${savedWords.has(e.word) ? "text-violet-500" : "text-ink-muted hover:text-violet-500"}`}
                  >
                    {savedWords.has(e.word) ? "★" : "☆"}
                  </button>
                  {canSpeak && (
                    <button type="button" onClick={() => speak(e.reading || e.word, "ja")} aria-label={`Dengar ${e.word}`} className="text-sm">
                      🔊
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
