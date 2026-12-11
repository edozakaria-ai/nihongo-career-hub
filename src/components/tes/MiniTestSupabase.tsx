"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";
import { usePro } from "@/components/pro/usePro";

type Level = "N5" | "N4" | "N3";
type Question = { id: string; position: number; category: string; prompt: string; stem: string; options: string[]; passage_title: string | null; passage_body: string | null };
type Session = { found?: boolean; level?: string; session_id: string; deadline_at: string; question_count: number; questions: Question[]; answers?: { question_id: string; selected_index: number }[] };
type Score = { total_correct: number; total_questions: number; scores: Record<string, number> };
type ReviewQuestion = Question & { question_id: string; selected_index: number | null; answer_index: number; is_correct: boolean; explanation: string };
type Review = { session_id: string; questions: ReviewQuestion[] };
const labels: Record<string,string> = {kotoba:"Kotoba",bunpou:"Bunpou",kanji_kotoba:"Kanji / Kotoba",dokkai:"Dokkai"};
const fmt = (n:number) => `${String(Math.floor(n/60)).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`;
const err = (e:unknown) => e instanceof Error ? e.message : String(e);

export default function MiniTestSupabase() {
 const { user, loading } = usePro();
 const [level,setLevel] = useState<Level>("N5");
 const [checking,setChecking] = useState(true);
 const [session,setSession] = useState<Session|null>(null);
 const [answers,setAnswers] = useState<Record<string,number>>({});
 const [idx,setIdx] = useState(0);
 const [seconds,setSeconds] = useState(1200);
 const [expired,setExpired] = useState(false);
 const [busy,setBusy] = useState(false);
 const [saving,setSaving] = useState(false);
 const [error,setError] = useState("");
 const [result,setResult] = useState<Score|null>(null);
 const [review,setReview] = useState<Review|null>(null);
 const [reviewLoading,setReviewLoading] = useState(false);
 const deadline = useRef(0);
 const lock = useRef(false);
 const loaded = useRef<string|null>(null);
 const install = (d:Session, l:Level) => {
  if(d.question_count!==20 || !Array.isArray(d.questions) || d.questions.length!==20 || new Set(d.questions.map(q=>q.id)).size!==20) throw new Error("Sesi tidak memiliki 20 soal unik.");
  if(d.level && d.level!==l) throw new Error("Level sesi tidak sesuai.");
  const time = new Date(d.deadline_at).getTime(); if(!Number.isFinite(time)) throw new Error("Deadline tidak valid.");
  const restored:Record<string,number>={};
  for(const a of d.answers||[]) if(Number.isInteger(a.selected_index)&&a.selected_index>=0&&a.selected_index<=3) restored[a.question_id]=a.selected_index;
  deadline.current=time;setLevel(l);setSession(d);setAnswers(restored);setIdx(0);setResult(null);setReview(null);
  const left=Math.max(0,Math.ceil((time-Date.now())/1000));setSeconds(left);setExpired(left===0);
 };
 useEffect(()=>{
  if(loading)return;
  if(!user){loaded.current=null;setChecking(false);return;}
  if(loaded.current===user.id)return;
  loaded.current=user.id;let alive=true;
  (async()=>{
   setChecking(true);
   try{
    const sb=getSupabase();if(!sb)throw new Error("Koneksi Supabase belum siap.");
    const cleanup=await sb.rpc("nch_expire_my_test_sessions");if(cleanup.error)throw cleanup.error;
    // Resume N5 first for backward compatibility; then check N4.
    for(const l of ["N5","N4"] as Level[]){
     const r=await sb.rpc("nch_resume_test_session",{p_track:"mini",p_level:l});if(r.error)throw r.error;
     if(r.data?.found){if(alive)install(r.data as Session,l);break;}
    }
   }catch(e){if(alive)setError("Gagal memulihkan sesi: "+err(e));}
   finally{if(alive)setChecking(false);}
  })();return()=>{alive=false;};
 },[user?.id,loading]);
 useEffect(()=>{
  if(!session||result||expired)return;
  const tick=()=>{const n=Math.max(0,Math.ceil((deadline.current-Date.now())/1000));setSeconds(n);if(n===0)setExpired(true);};
  tick();const timer=window.setInterval(tick,1000);return()=>clearInterval(timer);
 },[session,result,expired]);
 async function start(){
  if(lock.current)return;const sb=getSupabase();if(!sb){setError("Koneksi Supabase belum siap.");return;}
  lock.current=true;setBusy(true);setError("");
  try{
   // Check both levels to avoid abandoning an active session in another level.
   for(const l of ["N5","N4"] as Level[]){const r=await sb.rpc("nch_resume_test_session",{p_track:"mini",p_level:l});if(r.error)throw r.error;if(r.data?.found){install(r.data as Session,l);return;}}
   const r=await sb.rpc("nch_start_test_session",{p_track:"mini",p_level:level});if(r.error)throw r.error;
   install(r.data as Session,level);
  }catch(e){setError(err(e));}finally{setBusy(false);lock.current=false;}
 }
 async function choose(q:Question,i:number){
  if(!session||busy||saving||expired||seconds<=0||result)return;
  const sb=getSupabase();if(!sb)return;setSaving(true);setError("");
  try{const r=await sb.rpc("nch_save_test_answer",{p_session_id:session.session_id,p_question_id:q.id,p_selected_index:i});if(r.error)throw r.error;setAnswers(a=>({...a,[q.id]:i}));}
  catch(e){setError("Jawaban belum tersimpan: "+err(e));}finally{setSaving(false);}
 }
 async function finish(){
  if(!session||busy||saving||expired||lock.current)return;
  if(!window.confirm("Kumpulkan jawaban Mini Test sekarang?"))return;
  const sb=getSupabase();if(!sb)return;lock.current=true;setBusy(true);setError("");
  try{const r=await sb.rpc("nch_submit_test_session",{p_session_id:session.session_id,p_answers:[]});if(r.error)throw r.error;setResult(r.data as Score);}
  catch(e){setError(err(e));}finally{setBusy(false);lock.current=false;}
 }
 async function showReview(){
  if(!session||!result||reviewLoading)return;const sb=getSupabase();if(!sb)return;
  setReviewLoading(true);setError("");
  try{const r=await sb.rpc("nch_get_mini_test_review",{p_session_id:session.session_id});if(r.error)throw r.error;
   const d=r.data as Review;if(!Array.isArray(d.questions)||d.questions.length!==20)throw new Error("Pembahasan belum lengkap.");setReview(d);
  }catch(e){setError("Pembahasan gagal dimuat: "+err(e));}finally{setReviewLoading(false);}
 }
 async function closeExpired(){
  const sb=getSupabase();if(!sb)return;setBusy(true);setError("");
  try{const r=await sb.rpc("nch_expire_my_test_sessions");if(r.error)throw r.error;setSession(null);setAnswers({});setExpired(false);setError("Waktu habis. Jawaban yang tersimpan telah diproses.");}
  catch(e){setError(err(e));}finally{setBusy(false);}
 }
 if(loading||checking)return <div className="mx-auto max-w-3xl py-12 text-ink-muted">Memeriksa akun dan sesi...</div>;
 if(!user)return <div className="mx-auto max-w-xl border border-line bg-surface p-7 text-center text-ink"><h2 className="text-2xl font-semibold">Masuk untuk Mini Test</h2><p className="mt-2 text-ink-muted">Mini Test gratis untuk member yang sudah login.</p><div className="mt-5 flex justify-center gap-5"><Link href="/login?next=/simulasi/jlpt/mini" className="text-brand-600 dark:text-brand-300">Masuk →</Link><Link href="/register" className="text-brand-600 dark:text-brand-300">Daftar gratis →</Link></div></div>;
 const q=session?.questions[idx];
 return <div className="mx-auto max-w-3xl text-ink">
  <div className="border-b border-line pb-5"><p className="text-xs font-semibold tracking-widest text-brand-600 dark:text-brand-300">MINI TEST / 日本語</p><h2 className="mt-2 text-3xl font-semibold">JLPT {level}</h2><p className="mt-2 text-sm text-ink-muted">20 soal · 20 menit · hasil dinilai server</p></div>
  {error&&<p role="alert" className="my-4 border-l-2 border-amber-500 bg-amber-500/10 p-3 text-sm">{error}</p>}
  {!session&&!result&&<section className="py-8"><h3 className="text-base font-semibold">Pilih level</h3><div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{(["N5","N4"] as Level[]).map(l=><button type="button" key={l} onClick={()=>setLevel(l)} aria-pressed={level===l} className={`rounded-xl border p-4 text-left font-semibold ${level===l?"border-brand-500 bg-brand-500/10":"border-line hover:border-brand-500"}`}>{l}<span className="mt-1 block text-xs font-normal text-ink-muted">{l==="N5"?"Pemula":"Dasar Lanjut"}</span></button>)}{(["N3","N2"] as const).map(l=><div key={l} className="rounded-xl border border-line p-4 opacity-50"><b>{l}</b><span className="mt-1 block text-xs">Segera hadir</span></div>)}</div><p className="mt-4 text-sm text-ink-muted">Sesi yang masih aktif akan dilanjutkan terlebih dahulu.</p><button type="button" disabled={busy} onClick={start} className="mt-5 rounded-md bg-brand-500 px-6 py-3 font-semibold text-white disabled:opacity-50">{busy?"Memuat...":`Mulai / Lanjutkan ${level}`}</button></section>}
  {session&&!result&&<><div className="mt-5 flex items-center justify-between border-b border-line pb-3 text-sm"><span>{Object.keys(answers).length}/20 tersimpan</span><span className={`font-mono text-xl font-bold ${seconds<60?"text-red-500":"text-ink"}`}>⏱ {fmt(seconds)}</span></div><div className="mt-4 flex flex-wrap gap-1.5">{session.questions.map((item,i)=><button type="button" key={item.id} aria-label={`Soal ${i+1}`} onClick={()=>setIdx(i)} className={`h-9 w-9 rounded-md border text-xs ${idx===i?"border-brand-500 bg-brand-500 text-white":answers[item.id]!==undefined?"border-brand-500/50 bg-brand-500/10":"border-line"}`}>{i+1}</button>)}</div>
   {expired?<div className="mt-6 border border-line p-6"><h3 className="text-xl font-semibold">Waktu habis</h3><button type="button" disabled={busy} onClick={closeExpired} className="mt-4 rounded-md bg-brand-500 px-5 py-3 text-white">Proses hasil</button></div>:q&&<section className="mt-6 border-t border-line pt-6"><p className="text-xs uppercase tracking-widest text-ink-muted">{labels[q.category]??q.category} / Soal {idx+1}</p>{q.passage_body&&<div className="mt-4 border-l-2 border-brand-500 pl-4"><p className="font-semibold">{q.passage_title}</p><p lang="ja" className="mt-2 whitespace-pre-wrap font-jp text-lg leading-loose">{q.passage_body}</p></div>}<p className="mt-5 text-sm text-ink-muted">{q.prompt}</p><p lang="ja" className="mt-2 whitespace-pre-wrap font-jp text-xl">{q.stem}</p><div className="mt-5 grid gap-2">{q.options.map((option,i)=><button type="button" key={i} disabled={busy||saving} onClick={()=>choose(q,i)} aria-pressed={answers[q.id]===i} className={`min-h-12 rounded-md border px-4 py-3 text-left disabled:opacity-60 ${answers[q.id]===i?"border-brand-500 bg-brand-500/10":"border-line hover:border-brand-500"}`}><span className="mr-3 text-xs font-bold text-ink-muted">{String.fromCharCode(65+i)}</span><span lang="ja" className="font-jp">{option}</span></button>)}</div>{saving&&<p className="mt-3 text-xs text-ink-muted">Menyimpan...</p>}<div className="mt-7 flex flex-wrap justify-between gap-3"><button type="button" disabled={idx===0} onClick={()=>setIdx(idx-1)} className="border-b border-line px-2 py-2 disabled:opacity-30">← Sebelumnya</button><button type="button" disabled={idx===19} onClick={()=>setIdx(idx+1)} className="border-b border-brand-500 px-2 py-2 disabled:opacity-30">Berikutnya →</button><button type="button" disabled={busy||saving} onClick={finish} className="rounded-md bg-brand-500 px-5 py-2 font-semibold text-white disabled:opacity-50">Selesai & Nilai</button></div></section>}
  </>}
  {result&&<section className="mt-8 border border-line p-5 sm:p-6"><p className="text-xs tracking-widest text-ink-muted">HASIL DARI SERVER · {level}</p><h3 className="mt-3 text-4xl font-bold">{result.total_correct} / {result.total_questions}</h3><div className="mt-5 grid grid-cols-2 gap-3 text-sm">{Object.entries(result.scores||{}).map(([key,value])=><p key={key}><span className="text-ink-muted">{labels[key]??key}:</span> <b>{value}</b></p>)}</div><button type="button" onClick={showReview} disabled={reviewLoading} className="mt-6 rounded-md bg-brand-500 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">{reviewLoading?"Memuat pembahasan...":review?"Muat ulang pembahasan":"Lihat Pembahasan 20 Soal"}</button>
   {review&&<div className="mt-7 space-y-4 border-t border-line pt-6"><h4 className="text-lg font-semibold">Pembahasan / 解説</h4>{review.questions.map((item,i)=><article key={item.question_id} className="rounded-xl border border-line bg-surface p-4"><div className="flex items-center justify-between gap-3 text-xs"><span className="text-ink-muted">No. {item.position||i+1} · {labels[item.category]??item.category}</span><span className={item.is_correct?"font-semibold text-emerald-600 dark:text-emerald-400":"font-semibold text-red-500"}>{item.is_correct?"✓ Benar":"✕ Salah / Kosong"}</span></div>{item.passage_body&&<details className="mt-3 text-sm"><summary className="cursor-pointer font-semibold">Lihat bacaan Dokkai</summary><p lang="ja" className="mt-2 whitespace-pre-wrap font-jp leading-loose">{item.passage_body}</p></details>}<p className="mt-3 text-xs text-ink-muted">{item.prompt}</p><p lang="ja" className="mt-1 whitespace-pre-wrap font-jp text-lg font-semibold">{item.stem}</p><p className="mt-3 text-sm text-ink-muted">Jawaban Anda: <span className="text-ink">{item.selected_index===null?"Tidak dijawab":item.options[item.selected_index]??"Tidak tersedia"}</span></p><p className="mt-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400">Jawaban benar: {item.options[item.answer_index]}</p><p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.explanation}</p></article>)}</div>}
   <button type="button" onClick={()=>{setSession(null);setResult(null);setReview(null);setAnswers({});}} className="mt-6 block border-b border-brand-500 py-2 text-sm">Kembali ke awal →</button></section>}
 </div>;
}
