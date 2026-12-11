"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";
import { usePro } from "@/components/pro/usePro";

type Question = { id:string; position:number; category:string; prompt:string; stem:string; options:string[]; passage_id:string|null; passage_title:string|null; passage_body:string|null };
type Session = { found?:boolean; session_id:string; deadline_at:string; question_count:number; questions:Question[]; answers?:{question_id:string;selected_index:number}[] };
type Result = {total_correct:number;total_questions:number;scores:Record<string,number>};
const labels:Record<string,string>={kotoba:"Kotoba",bunpou:"Bunpou",kanji_kotoba:"Kanji / Kotoba",dokkai:"Dokkai"};
const clock=(n:number)=>`${String(Math.floor(n/60)).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`;
const msg=(e:unknown)=>e instanceof Error?e.message:String(e);

/** Staging component: NOT yet mounted on /simulasi/jlpt/mini. N5 only. */
export default function MiniTestSupabase(){
 const {user,loading}=usePro();
 const [checking,setChecking]=useState(true);
 const [session,setSession]=useState<Session|null>(null);
 const [answers,setAnswers]=useState<Record<string,number>>({});
 const [idx,setIdx]=useState(0);
 const [seconds,setSeconds]=useState(1200);
 const [expired,setExpired]=useState(false);
 const [busy,setBusy]=useState(false);
 const [saving,setSaving]=useState(false);
 const [error,setError]=useState("");
 const [result,setResult]=useState<Result|null>(null);
 const deadline=useRef(0);
 const lock=useRef(false);
 const loaded=useRef<string|null>(null);
 const mountSession=(d:Session)=>{
  if(d.question_count!==20||!Array.isArray(d.questions)||d.questions.length!==20||new Set(d.questions.map(q=>q.id)).size!==20) throw new Error("Data sesi tidak berisi 20 soal unik.");
  const t=new Date(d.deadline_at).getTime();if(!Number.isFinite(t))throw new Error("Batas waktu tidak valid.");
  const restored:Record<string,number>={};for(const a of d.answers||[])if(Number.isInteger(a.selected_index)&&a.selected_index>=0&&a.selected_index<=3)restored[a.question_id]=a.selected_index;
  deadline.current=t;setSession(d);setAnswers(restored);setIdx(0);setResult(null);
  const left=Math.max(0,Math.ceil((t-Date.now())/1000));setSeconds(left);setExpired(left===0);
 };
 useEffect(()=>{
  if(loading)return;
  if(!user){setChecking(false);return;}
  if(loaded.current===user.id)return;
  loaded.current=user.id;
  let alive=true;
  (async()=>{
   setChecking(true);
   try{
    const sb=getSupabase();if(!sb)throw new Error("Koneksi Supabase belum siap.");
    const cleanup=await sb.rpc("nch_expire_my_test_sessions");if(cleanup.error)throw cleanup.error;
    const r=await sb.rpc("nch_resume_test_session",{p_track:"mini",p_level:"N5"});if(r.error)throw r.error;
    if(alive&&r.data?.found)mountSession(r.data as Session);
   }catch(e){if(alive)setError("Gagal memulihkan sesi: "+msg(e));}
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
   const resume=await sb.rpc("nch_resume_test_session",{p_track:"mini",p_level:"N5"});if(resume.error)throw resume.error;
   if(resume.data?.found){mountSession(resume.data as Session);return;}
   const r=await sb.rpc("nch_start_test_session",{p_track:"mini",p_level:"N5"});if(r.error)throw r.error;
   mountSession(r.data as Session);
  }catch(e){setError(msg(e));}finally{setBusy(false);lock.current=false;}
 }
 async function choose(q:Question,i:number){
  if(!session||busy||saving||expired||seconds<=0||result)return;
  const sb=getSupabase();if(!sb)return;setSaving(true);setError("");
  try{const r=await sb.rpc("nch_save_test_answer",{p_session_id:session.session_id,p_question_id:q.id,p_selected_index:i});if(r.error)throw r.error;setAnswers(a=>({...a,[q.id]:i}));}
  catch(e){setError("Jawaban belum tersimpan: "+msg(e));}finally{setSaving(false);}
 }
 async function finish(){
  if(!session||busy||saving||expired||lock.current)return;
  if(!window.confirm("Kumpulkan jawaban Mini Test sekarang?"))return;
  const sb=getSupabase();if(!sb)return;lock.current=true;setBusy(true);setError("");
  try{const r=await sb.rpc("nch_submit_test_session",{p_session_id:session.session_id,p_answers:[]});if(r.error)throw r.error;setResult(r.data as Result);}
  catch(e){setError(msg(e));}finally{setBusy(false);lock.current=false;}
 }
 async function closeExpired(){
  const sb=getSupabase();if(!sb)return;setBusy(true);setError("");
  try{const r=await sb.rpc("nch_expire_my_test_sessions");if(r.error)throw r.error;setSession(null);setAnswers({});setExpired(false);setError("Waktu habis. Jawaban yang tersimpan telah diproses.");}
  catch(e){setError(msg(e));}finally{setBusy(false);}
 }
 if(loading||checking)return <div className="mx-auto max-w-3xl py-12 text-ink-muted">Memeriksa akun dan sesi...</div>;
 if(!user)return <div className="mx-auto max-w-xl border border-line bg-surface p-7 text-center text-ink"><h2 className="text-2xl font-semibold">Masuk untuk Mini Test</h2><p className="mt-2 text-ink-muted">Mini Test gratis untuk member yang sudah login.</p><div className="mt-5 flex justify-center gap-5"><Link href="/login?next=/simulasi/jlpt/mini" className="text-brand-600 dark:text-brand-300">Masuk →</Link><Link href="/register" className="text-brand-600 dark:text-brand-300">Daftar gratis →</Link></div></div>;
 const q=session?.questions[idx];
 return <div className="mx-auto max-w-3xl text-ink">
  <div className="border-b border-line pb-5"><p className="text-xs font-semibold tracking-widest text-brand-600 dark:text-brand-300">MINI TEST / 日本語</p><h2 className="mt-2 text-3xl font-semibold">JLPT N5</h2><p className="mt-2 text-sm text-ink-muted">20 soal · 20 menit · hasil dinilai server</p></div>
  {error&&<p role="alert" className="my-4 border-l-2 border-amber-500 bg-amber-500/10 p-3 text-sm">{error}</p>}
  {!session&&!result&&<section className="py-8"><p className="text-sm text-ink-muted">Pilih Mulai untuk mendapatkan 20 soal acak. Sesi yang masih aktif akan dilanjutkan.</p><button type="button" disabled={busy} onClick={start} className="mt-5 rounded-md bg-brand-500 px-6 py-3 font-semibold text-white disabled:opacity-50">{busy?"Memuat...":"Mulai / Lanjutkan N5"}</button><p className="mt-3 text-xs text-ink-muted">N4, N3, dan N2 akan tersedia setelah bank soal siap.</p></section>}
  {session&&!result&&<><div className="mt-5 flex items-center justify-between border-b border-line pb-3 text-sm"><span>{Object.keys(answers).length}/20 tersimpan</span><span className={`font-mono text-xl font-bold ${seconds<60?"text-red-500":"text-ink"}`}>⏱ {clock(seconds)}</span></div><div className="mt-4 flex flex-wrap gap-1.5">{session.questions.map((item,i)=><button type="button" key={item.id} aria-label={`Soal ${i+1}`} onClick={()=>setIdx(i)} className={`h-9 w-9 rounded-md border text-xs ${idx===i?"border-brand-500 bg-brand-500 text-white":answers[item.id]!==undefined?"border-brand-500/50 bg-brand-500/10":"border-line"}`}>{i+1}</button>)}</div>
   {expired?<div className="mt-6 border border-line p-6"><h3 className="text-xl font-semibold">Waktu habis</h3><button type="button" disabled={busy} onClick={closeExpired} className="mt-4 rounded-md bg-brand-500 px-5 py-3 text-white">Proses hasil</button></div>:q&&<section className="mt-6 border-t border-line pt-6"><p className="text-xs uppercase tracking-widest text-ink-muted">{labels[q.category]??q.category} / Soal {idx+1}</p>{q.passage_body&&<div className="mt-4 border-l-2 border-brand-500 pl-4"><p className="font-semibold">{q.passage_title}</p><p lang="ja" className="mt-2 whitespace-pre-wrap font-jp text-lg leading-loose">{q.passage_body}</p></div>}<p className="mt-5 text-sm text-ink-muted">{q.prompt}</p><p lang="ja" className="mt-2 whitespace-pre-wrap font-jp text-xl">{q.stem}</p><div className="mt-5 grid gap-2">{q.options.map((option,i)=><button type="button" key={i} disabled={busy||saving} onClick={()=>choose(q,i)} aria-pressed={answers[q.id]===i} className={`min-h-12 rounded-md border px-4 py-3 text-left disabled:opacity-60 ${answers[q.id]===i?"border-brand-500 bg-brand-500/10":"border-line hover:border-brand-500"}`}><span className="mr-3 text-xs font-bold text-ink-muted">{String.fromCharCode(65+i)}</span><span lang="ja" className="font-jp">{option}</span></button>)}</div>{saving&&<p className="mt-3 text-xs text-ink-muted">Menyimpan...</p>}<div className="mt-7 flex flex-wrap justify-between gap-3"><button type="button" disabled={idx===0} onClick={()=>setIdx(idx-1)} className="border-b border-line px-2 py-2 disabled:opacity-30">← Sebelumnya</button><button type="button" disabled={idx===19} onClick={()=>setIdx(idx+1)} className="border-b border-brand-500 px-2 py-2 disabled:opacity-30">Berikutnya →</button><button type="button" disabled={busy||saving} onClick={finish} className="rounded-md bg-brand-500 px-5 py-2 font-semibold text-white disabled:opacity-50">Selesai & Nilai</button></div></section>}
  </>}
  {result&&<section className="mt-8 border border-line p-6"><p className="text-xs tracking-widest text-ink-muted">HASIL DARI SERVER</p><h3 className="mt-3 text-4xl font-bold">{result.total_correct} / {result.total_questions}</h3><div className="mt-5 grid grid-cols-2 gap-3 text-sm">{Object.entries(result.scores||{}).map(([key,value])=><p key={key}><span className="text-ink-muted">{labels[key]??key}:</span> <b>{value}</b></p>)}</div><p className="mt-4 text-xs text-ink-muted">Pembahasan per soal akan ditambahkan melalui endpoint aman setelah ujian selesai.</p><button type="button" onClick={()=>{setSession(null);setResult(null);setAnswers({});}} className="mt-5 border-b border-brand-500 py-2">Kembali ke awal →</button></section>}
 </div>;
}
