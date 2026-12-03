"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { VOCABULARY } from "@/data";
import { KOSAKATA_INDUSTRI } from "@/data/kerja/kosakata-industri";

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

type KToken = { surface_form: string; reading?: string };
type Tokenizer = { tokenize: (t: string) => KToken[] };
type RubyPart = { text: string; rt?: string };

let tokenizerPromise: Promise<Tokenizer> | null = null;

function loadTokenizer(): Promise<Tokenizer> {
  if (tokenizerPromise) return tokenizerPromise;
  tokenizerPromise = new Promise<Tokenizer>((resolve, reject) => {
    const w = window as unknown as { kuromoji?: { builder: (o: { dicPath: string }) => { build: (cb: (err: unknown, t: Tokenizer) => void) => void } } };
    const build = () => {
      if (!w.kuromoji) return reject(new Error("kuromoji tidak tersedia"));
      w.kuromoji.builder({ dicPath: KUROMOJI_DICT }).build((err, t) => (err ? reject(err) : resolve(t)));
    };
    if (w.kuromoji) return build();
    const sc = document.createElement("script");
    sc.src = KUROMOJI_JS;
    sc.async = true;
    sc.onload = build;
    sc.onerror = () => reject(new Error("Gagal memuat kuromoji"));
    document.head.appendChild(sc);
  }).catch((e) => {
    tokenizerPromise = null; // izinkan coba lagi nanti
    throw e;
  });
  return tokenizerPromise;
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

// Mulai memuat kuromoji di latar belakang (saat browser sedang santai)
function preloadTokenizer() {
  if (typeof window === "undefined") return;
  const start = () => loadTokenizer().catch(() => {});
  const w = window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => void };
  if (w.requestIdleCallback) w.requestIdleCallback(start, { timeout: 2500 });
  else setTimeout(start, 1200);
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
    // 2) ganti dengan hasil kuromoji yang lebih lengkap begitu siap
    loadTokenizer()
      .then((tk) => {
        if (alive) setParts(tk.tokenize(text).flatMap((t) => alignRuby(t.surface_form, t.reading)));
      })
      .catch(() => {});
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
            <span lang="ja" className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500 font-jp text-base text-white">
              訳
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
        <div className="relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS))}
            onFocus={() => loadTokenizer().catch(() => {})}
            onCompositionStart={() => setComposing(true)}
            onCompositionEnd={(e) => {
              setComposing(false);
              setText((e.target as HTMLTextAreaElement).value.slice(0, MAX_CHARS));
            }}
            rows={compact ? 3 : 5}
            placeholder={from === "ja" ? "日本語を入力… (contoh: 確認してください)" : "Ketik kata atau kalimat… (contoh: tolong cek mesin ini)"}
            className="w-full resize-none rounded-xl border border-line bg-surface-muted p-3 pb-8 text-base text-ink outline-none focus:border-brand-500"
          />
          <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between text-xs text-ink-muted">
            <span>
              {text.length}/{MAX_CHARS}
            </span>
            {text && (
              <button
                type="button"
                onClick={() => {
                  setText("");
                  setResult("");
                  setError("");
                }}
                className="hover:text-brand-600"
              >
                ✕ Hapus
              </button>
            )}
          </div>
        </div>

        <div aria-live="polite" className="relative flex min-h-[96px] flex-col rounded-xl border border-line bg-surface-muted p-3">
          {/* Indikator kecil saat sedang menerjemahkan (hasil lama tetap terlihat) */}
          {loading && (
            <span className="absolute right-3 top-2 flex items-center gap-1 text-xs text-ink-muted">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />
              menerjemahkan
            </span>
          )}

          {error ? (
            <p className="text-sm text-red-500">{error}</p>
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
              <div className="mt-2 flex justify-end gap-2 text-sm">
                {canSpeak && (
                  <button type="button" onClick={() => speak(result, to)} className="rounded-lg border border-line px-2.5 py-1 text-ink hover:border-brand-500">
                    🔊 Dengar
                  </button>
                )}
                <button type="button" onClick={copy} className="rounded-lg border border-line px-2.5 py-1 text-ink hover:border-brand-500">
                  {copied ? "✓ Tersalin" : "📋 Salin"}
                </button>
              </div>
            </>
          ) : (
            !loading && <p className="text-sm text-ink-muted">Terjemahan muncul otomatis saat Anda mengetik.</p>
          )}
        </div>
      </div>

      <p className="mt-2 text-xs text-ink-muted">Terjemahan mesin — bisa kurang tepat untuk dokumen resmi.</p>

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
