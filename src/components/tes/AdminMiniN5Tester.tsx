"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";
import { usePro } from "@/components/pro/usePro";

type Question = {
  id: string; position: number; category: string; prompt: string;
  stem: string; options: string[]; passage_id: string | null;
  passage_title: string | null; passage_body: string | null;
};
type StartData = {
  session_id: string; deadline_at: string; question_count: number;
  questions: Question[];
};
type ResultData = {
  total_correct: number; total_questions: number; passed: boolean;
  scores: Record<string, number>; result_id: string | null;
};
const categories: Record<string,string> = {
  kotoba:"Kotoba",bunpou:"Bunpou",kanji_kotoba:"Kanji / Kotoba",
  dokkai:"Dokkai",sentence_order:"Susun kalimat"
};
const formatTime = (seconds:number) => `${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`;
const errText = (e: unknown) => e instanceof Error ? e.message : String(e);

export default function AdminMiniN5Tester() {
  const { user, info, loading } = usePro();
  const [session,setSession] = useState<StartData|null>(null);
  const [index,setIndex] = useState(0);
  const [answers,setAnswers] = useState<Record<string,number>>({});
  const [saving,setSaving] = useState<string|null>(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [result,setResult] = useState<ResultData|null>(null);
  const [seconds,setSeconds] = useState(1200);
  const [expired,setExpired] = useState(false);
  const deadlineRef = useRef(0);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (!session || result || expired) return;
    const tick = () => {
      const left = Math.max(0,Math.ceil((deadlineRef.current-Date.now())/1000));
      setSeconds(left);
      if (left===0) setExpired(true);
    };
    tick();
    const timer=window.setInterval(tick,1000);
    return () => window.clearInterval(timer);
  },[session,result,expired]);

  async function start() {
    const sb=getSupabase(); if(!sb) {setError("Koneksi Supabase belum tersedia.");return;}
    setBusy(true);setError("");setResult(null);
    try {
      // Close stale sessions from previous testing, if any.
      const cleanup=await sb.rpc("nch_expire_my_test_sessions");
      if(cleanup.error) throw cleanup.error;
      const {data,error:rpcError}=await sb.rpc("nch_start_test_session",{p_track:"mini",p_level:"N5"});
      if(rpcError) throw rpcError;
      const d=data as StartData;
      if(!d || d.question_count!==20 || !Array.isArray(d.questions) || d.questions.length!==20 || new Set(d.questions.map(q=>q.id)).size!==20)
        throw new Error("Data sesi tidak berisi 20 soal unik. Jangan lanjutkan pengujian.");
      deadlineRef.current=new Date(d.deadline_at).getTime();
      if(!Number.isFinite(deadlineRef.current)) throw new Error("Deadline dari server tidak valid.");
      setSession(d);setAnswers({});setIndex(0);setExpired(false);
      setSeconds(Math.max(0,Math.ceil((deadlineRef.current-Date.now())/1000)));
    } catch(e) {setError(errText(e));} finally {setBusy(false);}
  }

  async function choose(q:Question,choice:number) {
    if(!session || expired || result || busy || saving || seconds===0) return;
    const sb=getSupabase();if(!sb) return;
    setSaving(q.id);setError("");
    try {
      const {error:rpcError}=await sb.rpc("nch_save_test_answer",{
        p_session_id:session.session_id,p_question_id:q.id,p_selected_index:choice
      });
      if(rpcError) throw rpcError;
      // Show selected answer ONLY after server confirms it was saved.
      setAnswers(prev=>({...prev,[q.id]:choice}));
    } catch(e) {setError("Jawaban belum tersimpan: "+errText(e));} finally {setSaving(null);}
  }

  async function finish() {
    if(!session || busy || saving || submittingRef.current || expired) return;
    if(!window.confirm("Selesaikan Mini Test N5 dan nilai jawaban yang sudah tersimpan?")) return;
    const sb=getSupabase();if(!sb) return;
    submittingRef.current=true;setBusy(true);setError("");
    try {
      const {data,error:rpcError}=await sb.rpc("nch_submit_test_session",{
        p_session_id:session.session_id,p_answers:[]
      });
      if(rpcError) throw rpcError;
      setResult(data as ResultData);
    } catch(e) {setError(errText(e));} finally {setBusy(false);submittingRef.current=false;}
  }

  async function closeExpired() {
    const sb=getSupabase();if(!sb) return;
    setBusy(true);setError("");
    try {
      const {error:rpcError}=await sb.rpc("nch_expire_my_test_sessions");
      if(rpcError) throw rpcError;
      setSession(null);setExpired(false);setAnswers({});
      setError("Sesi kedaluwarsa telah ditutup. Hasil Mini Test belum memiliki halaman riwayat server.");
    } catch(e) {setError(errText(e));} finally {setBusy(false);}
  }

  if(loading) return <main className="container py-12 text-ink-muted">Memeriksa akses admin...</main>;
  // This is a UI guard, not a security boundary. RPCs enforce auth/ownership.
  if(!user || !info?.staff) return <main className="container max-w-xl py-16 text-ink"><h1 className="text-2xl font-bold">Halaman pengujian internal</h1><p className="mt-3 text-ink-muted">Halaman ini hanya ditampilkan untuk akun admin.</p><Link href="/" className="mt-5 inline-block text-brand-600">Kembali ke Beranda →</Link></main>;

  const q=session?.questions[index];
  const count=Object.keys(answers).length;
  return <main className="container max-w-3xl py-8 text-ink">
    <div className="border-b border-line pb-5">
      <p className="text-xs font-semibold tracking-[.18em] text-brand-600 dark:text-brand-300">INTERNAL QA / 日本語</p>
      <h1 className="mt-2 text-3xl font-semibold">Mini Test N5 <span className="text-base text-ink-muted">Admin Preview</span></h1>
      <p className="mt-2 text-sm text-ink-muted">20 soal · 20 menit · autosave ke Supabase · hasil dihitung server. Tidak mengubah Mini Test publik.</p>
    </div>
    {error && <p role="alert" className="my-5 border-l-2 border-amber-500 bg-amber-500/10 p-3 text-sm">{error}</p>}
    {!session && !result && <section className="py-9">
      <p className="text-sm text-ink-muted">Mulai hanya setelah seluruh 20 soal N5 dan bacaan Dokkai berstatus reviewed.</p>
      <button type="button" disabled={busy} onClick={start} className="mt-5 rounded-md bg-brand-500 px-6 py-3 font-semibold text-white disabled:opacity-50">{busy?"Menyiapkan sesi...":"Mulai uji Mini Test N5"}</button>
    </section>}
    {session && !result && <>
      <div className="mt-5 flex items-center justify-between gap-3 border-b border-line pb-3 text-sm">
        <span>{count}/20 jawaban tersimpan</span>
        <span className={`font-mono text-xl font-bold ${seconds<60?"text-red-500":"text-ink"}`}>⏱ {formatTime(seconds)}</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Pilih nomor soal">
        {session.questions.map((item,i)=><button key={item.id} type="button" onClick={()=>setIndex(i)}
          className={`h-9 w-9 rounded-md border text-xs ${i===index?"border-brand-500 bg-brand-500 text-white":answers[item.id]!==undefined?"border-brand-500/50 bg-brand-500/10":"border-line"}`}>{i+1}</button>)}
      </div>
      {expired ? <section className="mt-6 border border-line p-6">
        <h2 className="text-xl font-bold">Waktu habis</h2>
        <p className="mt-2 text-sm text-ink-muted">Jawaban yang sudah disimpan akan diproses di server. Tutup sesi sebelum memulai ulang.</p>
        <button type="button" disabled={busy} onClick={closeExpired} className="mt-4 rounded-md bg-brand-500 px-5 py-3 text-white disabled:opacity-50">Proses sesi kedaluwarsa</button>
      </section> : q && <section className="mt-6 border-t border-line pt-6">
        <p className="text-xs uppercase tracking-widest text-ink-muted">{categories[q.category]??q.category} / Soal {index+1}</p>
        {q.passage_body && <div className="mt-4 border-l-2 border-brand-500 pl-4"><p className="text-sm font-semibold">{q.passage_title||"Bacaan"}</p><p lang="ja" className="mt-2 whitespace-pre-wrap font-jp text-lg leading-loose">{q.passage_body}</p></div>}
        <p className="mt-5 text-sm text-ink-muted">{q.prompt}</p>
        <p lang="ja" className="mt-2 whitespace-pre-wrap font-jp text-xl leading-relaxed">{q.stem}</p>
        <div className="mt-5 grid gap-2">{q.options.map((option,i)=><button type="button" key={i}
          disabled={busy||!!saving} onClick={()=>choose(q,i)}
          aria-pressed={answers[q.id]===i}
          className={`min-h-12 rounded-md border px-4 py-3 text-left transition-colors disabled:opacity-60 ${answers[q.id]===i?"border-brand-500 bg-brand-500/10":"border-line hover:border-brand-500"}`}>
          <span className="mr-3 text-xs font-bold text-ink-muted">{String.fromCharCode(65+i)}</span><span lang="ja" className="font-jp">{option}</span>
        </button>)}</div>
        {saving && <p role="status" className="mt-3 text-xs text-ink-muted">Menyimpan jawaban...</p>}
        <div className="mt-7 flex flex-wrap justify-between gap-3">
          <button type="button" disabled={index===0} onClick={()=>setIndex(index-1)} className="border-b border-line px-2 py-2 disabled:opacity-30">← Sebelumnya</button>
          {index<19?<button type="button" onClick={()=>setIndex(index+1)} className="border-b border-brand-500 px-2 py-2">Berikutnya →</button>
          :<button type="button" disabled={busy||!!saving} onClick={finish} className="rounded-md bg-brand-500 px-5 py-3 font-semibold text-white disabled:opacity-50">Selesai & Nilai</button>}
        </div>
      </section>}
    </>}
    {result && <section className="mt-8 border border-line p-6">
      <p className="text-xs tracking-widest text-ink-muted">HASIL DARI SERVER</p>
      <h2 className="mt-3 text-4xl font-bold">{result.total_correct} / {result.total_questions}</h2>
      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">{Object.entries(result.scores||{}).map(([key,value])=><p key={key}><span className="text-ink-muted">{categories[key]??key}:</span> <b>{value}</b></p>)}</div>
      <p className="mt-4 text-xs text-ink-muted">Mini Test tidak menerbitkan sertifikat. Data hasil Real Test disimpan terpisah.</p>
      <button type="button" onClick={()=>{setSession(null);setResult(null);setAnswers({});}} className="mt-5 border-b border-brand-500 py-2">Kembali ke awal →</button>
    </section>}
  </main>;
}
