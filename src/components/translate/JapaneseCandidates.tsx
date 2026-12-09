"use client";

import { useMemo } from "react";

type Candidate = { word: string; reading: string; meaning: string; level?: string };
type Props = { query: string; enabled: boolean; entries: Candidate[]; onChoose: (word: string) => void };

// Tambahan homofon yang umum, jika belum tersedia dalam bank data platform.
const EXTRA: Candidate[] = [
  { word: "買う", reading: "かう", meaning: "membeli" },
  { word: "飼う", reading: "かう", meaning: "memelihara hewan" },
];

const BASE: Record<string, string> = {
  a:"あ",i:"い",u:"う",e:"え",o:"お",ka:"か",ki:"き",ku:"く",ke:"け",ko:"こ",
  sa:"さ",shi:"し",si:"し",su:"す",se:"せ",so:"そ",ta:"た",chi:"ち",ti:"ち",tsu:"つ",tu:"つ",te:"て",to:"と",
  na:"な",ni:"に",nu:"ぬ",ne:"ね",no:"の",ha:"は",hi:"ひ",fu:"ふ",hu:"ふ",he:"へ",ho:"ほ",
  ma:"ま",mi:"み",mu:"む",me:"め",mo:"も",ya:"や",yu:"ゆ",yo:"よ",ra:"ら",ri:"り",ru:"る",re:"れ",ro:"ろ",
  wa:"わ",wo:"を",n:"ん",ga:"が",gi:"ぎ",gu:"ぐ",ge:"げ",go:"ご",za:"ざ",ji:"じ",zi:"じ",zu:"ず",ze:"ぜ",zo:"ぞ",
  da:"だ",di:"ぢ",du:"づ",de:"で",do:"ど",ba:"ば",bi:"び",bu:"ぶ",be:"べ",bo:"ぼ",pa:"ぱ",pi:"ぴ",pu:"ぷ",pe:"ぺ",po:"ぽ",
  kya:"きゃ",kyu:"きゅ",kyo:"きょ",sha:"しゃ",shu:"しゅ",sho:"しょ",cha:"ちゃ",chu:"ちゅ",cho:"ちょ",
  nya:"にゃ",nyu:"にゅ",nyo:"にょ",hya:"ひゃ",hyu:"ひゅ",hyo:"ひょ",mya:"みゃ",myu:"みゅ",myo:"みょ",
  rya:"りゃ",ryu:"りゅ",ryo:"りょ",gya:"ぎゃ",gyu:"ぎゅ",gyo:"ぎょ",ja:"じゃ",ju:"じゅ",jo:"じょ",
  bya:"びゃ",byu:"びゅ",byo:"びょ",pya:"ぴゃ",pyu:"ぴゅ",pyo:"ぴょ"
};

function romajiToHiragana(input: string): string | null {
  const s = input.toLowerCase().trim();
  if (!/^[a-z]{1,35}$/.test(s)) return null;
  let out = "";
  for (let i = 0; i < s.length;) {
    if (i + 1 < s.length && s[i] === s[i+1] && /[bcdfghjklmpqrstvwxyz]/.test(s[i]) && s[i] !== "n") {
      out += "っ"; i++; continue;
    }
    if (s[i] === "n" && i + 1 < s.length && !/[aiueoy]/.test(s[i+1])) { out += "ん"; i++; continue; }
    let matched = false;
    for (const len of [3,2,1]) {
      const part = s.slice(i, i+len);
      if (BASE[part]) { out += BASE[part]; i += len; matched = true; break; }
    }
    if (!matched) return null;
  }
  return out;
}

const toHira = (s: string) => s.replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0)-0x60));

export default function JapaneseCandidates({ query, enabled, entries, onChoose }: Props) {
  const candidates = useMemo(() => {
    const raw = query.trim();
    if (!enabled || !raw || raw.length > 35 || /\s/.test(raw)) return [];
    const needle = toHira(romajiToHiragana(raw) ?? raw).toLowerCase();
    const seen = new Set<string>();
    const found: Candidate[] = [];
    for (const item of [...EXTRA, ...entries]) {
      const word = item.word?.trim();
      const reading = toHira(item.reading?.trim() ?? "");
      if (!word || !reading || seen.has(word)) continue;
      if (reading === needle || word === raw || (needle.length >= 2 && reading.startsWith(needle))) {
        seen.add(word); found.push(item);
      }
      if (found.length >= 8) break;
    }
    return found;
  }, [query, enabled, entries]);

  if (!candidates.length) return null;
  return (
    <section className="mt-3 border-t border-line pt-3" aria-label="Pilihan kanji berdasarkan cara baca">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink">Pilihan kata Jepang</h3>
        <span className="text-xs text-ink-muted">Pilih untuk menerjemahkan</span>
      </div>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {candidates.map(c => (
          <li key={c.word}>
            <button type="button" onClick={() => onChoose(c.word)}
              className="flex w-full items-center gap-3 border-b border-line px-1 py-3 text-left transition-colors hover:border-brand-500 focus-visible:outline-2 focus-visible:outline-brand-500">
              <span lang="ja" className="shrink-0 font-jp text-2xl text-ink">{c.word}</span>
              <span className="min-w-0 flex-1">
                <span lang="ja" className="block text-xs text-ink-muted">{c.reading}</span>
                <span className="block text-sm text-ink">{c.meaning}</span>
              </span>
              <span className="text-sm text-brand-600 dark:text-brand-300" aria-hidden="true">↗</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
