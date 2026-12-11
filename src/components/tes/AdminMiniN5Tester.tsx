"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";
import { usePro } from "@/components/pro/usePro";

type Question = { id:string; position:number; category:string; prompt:string; stem:string; options:string[]; passage_id:string|null; passage_title:string|null; passage_body:string|null };
type Session = { session_id:string; deadline_at:string; question_count:number; questions:Question[]; answers?:{question_id:string;selected_index:number}[]; found?:boolean };
type Result = {total_correct:number;total_questions:number;scores:Record<string,number>};
const labels:Record<string,string>={kotoba:"Kotoba",bunpou:"Bunpou",kanji_kotoba:"Kanji/Kotoba",dokkai:"Dokkai",sentence_order:"Susun kalimat"};
const formatTime=(s:number)=>`${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;
const message=(e:unknown)=>e instanceof Error?e.message:String(e);

export default function AdminMiniN5Tester(){
  const {user,info,loading}=usePro();
  const [checking,setChecking]=useState(true);
  const [session,setSession]=useState<Session|null>(null);
  const [answers,setAnswers]=useState<Record<string,number>>({});
  const [index,setIndex]=useState(0);
  const [saving,setSaving]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [result,setResult]=useState<Result|null>(null);
  const [seconds,setSeconds]=useState(1200);
  const [expired,setExpired]=useState(false);
  const deadline=useRef(0);
  const requestLock=useRef(false);
  const loadedUser=useRef<string|null>(null);

  const installSession=useCallback((d:Session)=>{
    if(d.question_count!==20 || !Array.isArray(d.questions) || d.questions.length!==20 || new Set(d.questions.map(q=>q.id)).size!==20) throw new Error("Sesi tidak memiliki 20 soal unik.");
    const t=new Date(d.deadline_at).getTime();
    if(!Number.isFinite(t)) throw new Error("Deadline tidak valid.");
    const restored:Record<string,number>={};
    for(const a of d.answers??[]) if(Number.isInteger(a.selected_index)&&a.selected_index>=0&&a.selected_index<=3) restored[a.question_id]=a.selected_index;
    deadline.current=t;
    setSession(d);setAnswers(restored);setIndex(0);setResult(null);
    const left=Math.max(0,Math.ceil((t-Date.now())/1000));setSeconds(left);setExpired(left===0);
  },[]);

  useEffect(()=>{
    if(loading) return;
    if(!user || !info?.staff){setChecking(false);return;}
    if(loadedUser.current===user.id) return;
    loadedUser.current=user.id;
    let active=true;
    (async()=>{
      setChecking(true);
      const sb=getSupabase();
      if(!sb){if(active){setError("Koneksi Supabase belum tersedia.");setChecking(false);}return;}
      try{
        const cleanup=await sb.rpc("nch_expire_my_test_sessions");
        if(cleanup.error) throw cleanup.error;
        const {data,error:rpcError}=await sb.rpc("nch_resume_test_session",{p_track:"mini",p_level:"N5"});
        if(rpcError) throw rpcError;
        if(active && data?.found) installSession(data as Session);
      }catch(e){if(active)setError("Pemulihan sesi gagal: "+message(e));}
      finally{if(active)setChecking(false);}
    })();
    return()=>{active=false;};
  },[loading,user,info?.staff,installSession]);

  useEffect(()=>{
    if(!session||result||expired) return;
    const tick=()=>{const s=Math.max(0,Math.ceil((deadline.current-Date.now())/1000));setSeconds(s);if(s===0)setExpired(true);};
    tick();const timer=window.setInterval(tick,1000);return()=>clearInterval(timer);
  },[session,result,expired]);

  async function start(){
    const sb=getSupabase();if(!sb){setError("Koneksi Supabase belum tersedia.");return;}
    if(requestLock.current)return;requestLock.current=true;setBusy(true);setError("");
    try{
      const resume=await sb.rpc("nch_resume_test_session",{p_track:"mini",p_level:"N5"});
      if(resume.error)throw resume.error;
      if(resume.data?.found){installSession(resume.data as Session);return;}
      const {data,error:rpcError}=await sb.rpc("nch_start_test_session",{p_track:"mini",p_level:"N5"});
      if(rpcError)throw rpcError;
      installSession(data as Session);
    }catch(e){setError(message(e));}
    finally{requestLock.current=false;setBusy(false);}
  }
  async function choose(q:Question,choice:number){
    if(!session||saving||busy||expired||result||seconds<=0)return;
    const sb=getSupabase();if(!sb)return;
    setSaving(true);setError("");
    try{
      const {error:rpcError}=await sb.rpc("nch_save_test_answer",{p_session_id:session.session_id,p_question_id:q.id,p_selected_index:choice});
      if(rpcError)throw rpcError;
      setAnswers(prev=>({...prev,[q.id]:choice}));
    }catch(e){setError("Jawaban belum tersimpan: "+message(e));}
    finally{setSaving(false);}
  }
  async function finish(){
    if(!session||saving||busy||expired||requestLock.current)return;
    if(!window.confirm("Selesaikan tes dan nilai jawaban yang sudah tersimpan?"))return;
    const sb=getSupabase();if(!sb)return;
    requestLock.current=true;setBusy(true);setError("");
    try{
      const {data,error:rpcError}=await sb.rpc("nch_submit_test_session",{p_session_id:session.session_id,p_answers:[]});
      if(rpcError)throw rpcError;setResult(data as Result);
    }catch(e){setError(message(e));}
    finally{requestLock.current=false;setBusy(false);}
  }
  async function closeExpired(){
    const sb=getSupabase();if(!sb)return;
    setBusy(true);setError("");
    try{
      const {error:rpcError}=await sb.rpc("nch_expire_my_test_sessions");
      if(rpcError)throw rpcError;
      setSession(null);setAnswers({});setExpired(false);
      setError("Sesi kedaluwarsa telah diproses di server.");
    }catch(e){setError(message(e));}
    finally{setBusy(false);}
  }
  if(loading||checking)return <main className="container py-12 text-ink-muted">Memeriksa akun dan memulihkan sesi...</main>;
  if(!user||!info?.staff)return <main className="container max-w-xl py-16 text-ink"><h1 className="text-2xl font-bold">Halaman pengujian internal</h1><p className="mt-3 text-ink-muted">Halaman ini hanya ditampilkan untuk akun admin.</p><Link href="/" className="mt-5 inline-block text-brand-600">Kembali ke Beranda →</Link></main>;
  const q=session?.questions[index];
  return <main className="container max-w-3xl py-8 text-ink">
    <header className="border-b border-line pb-5"><p className="text-xs font-semibold tracking-widest text-brand-600 dark:text-brand-300">INTERNAL QA / 日本語</p><h1 className="mt-2 text-3xl font-semibold">Mini Test N5 <span className="text-base text-ink-muted">Admin Preview</span></h1><p className="mt-2 text-sm text-ink-muted">20 soal · 20 menit · autosave dan pemulihan sesi Supabase</p></header>
    {error&&<p role="alert" className="my-5 border-l-2 border-amber-500 bg-amber-500/10 p-3 text-sm">{error}</p>}
    {!session&&!result&&<section className="py-9"><p className="text-sm text-ink-muted">Jika ada sesi aktif, tombol ini akan melanjutkannya.</p><button type="button" disabled={busy} onClick={start} className="mt-5 rounded-md bg-brand-500 px-6 py-3 font-semibold text-white disabled:opacity-50">{busy?"Memuat...":"Mulai / Lanjutkan Mini Test N5"}</button></section>}
    {session&&!result&&<>
      <div className="mt-5 flex items-center justify-between gap-3 border-b border-line pb-3 text-sm"><span>{Object.keys(answers).length}/20 jawaban tersimpan</span><span className={`font-mono text-xl font-bold ${seconds<60?"text-red-500":"text-ink"}`}>⏱ {formatTime(seconds)}</span></div>
      <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Pilih nomor soal">{session.questions.map((item,i)=><button key={item.id} type="button" onClick={()=>setIndex(i)} className={`h-9 w-9 rounded-md border text-xs ${i===index?"border-brand-500 bg-brand-500 text-white":answers[item.id]!==undefined?"border-brand-500/50 bg-brand-500/10":"border-line"}`}>{i+1}</button>)}</div>
      {expired?<section className="mt-6 border border-line p-6"><h2 className="text-xl font-bold">Waktu habis</h2><p className="mt-2 text-sm text-ink-muted">Jawaban yang telah tersimpan akan diproses oleh server.</p><button type="button" disabled={busy} onClick={closeExpired} className="mt-4 rounded-md bg-brand-500 px-5 py-3 text-white disabled:opacity-50">Proses sesi kedaluwarsa</button></section>
      :q&&<section className="mt-6 border-t border-line pt-6"><p className="text-xs uppercase tracking-widest text-ink-muted">{labels[q.category]??q.category} / Soal {index+1}</p>{q.passage_body&&<div className="mt-4 border-l-2 border-brand-500 pl-4"><p className="text-sm font-semibold">{q.passage_title||"Bacaan"}</p><p lang="ja" className="mt-2 whitespace-pre-wrap font-jp text-lg leading-loose">{q.passage_body}</p></div>}<p className="mt-5 text-sm text-ink-muted">{q.prompt}</p><p lang="ja" className="mt-2 whitespace-pre-wrap font-jp text-xl leading-relaxed">{q.stem}</p><div className="mt-5 grid gap-2">{q.options.map((option,i)=><button key={i} type="button" disabled={busy||saving} onClick={()=>choose(q,i)} aria-pressed={answers[q.id]===i} className={`min-h-12 rounded-md border px-4 py-3 text-left disabled:opacity-60 ${answers[q.id]===i?"border-brand-500 bg-brand-500/10":"border-line hover:border-brand-500"}`}><span className="mr-3 text-xs font-bold text-ink-muted">{String.fromCharCode(65+i)}</span><span lang="ja" className="font-jp">{option}</span></button>)}</div>{saving&&<p role="status" className="mt-3 text-xs text-ink-muted">Menyimpan jawaban...</p>}<div className="mt-7 flex flex-wrap justify-between gap-3"><button type="button" disabled={index===0} onClick={()=>setIndex(index-1)} className="border-b border-line px-2 py-2 disabled:opacity-30">← Sebelumnya</button>{index<19?<button type="button" onClick={()=>setIndex(index+1)} className="border-b border-brand-500 px-2 py-2">Berikutnya →</button>:<button type="button" disabled={busy||saving} onClick={finish} className="rounded-md bg-brand-500 px-5 py-3 font-semibold text-white disabled:opacity-50">Selesai & Nilai</button>}</div></section>}
    </>}
    {result&&<section className="mt-8 border border-line p-6"><p className="text-xs tracking-widest text-ink-muted">HASIL DARI SERVER</p><h2 className="mt-3 text-4xl font-bold">{result.total_correct} / {result.total_questions}</h2><div className="mt-5 grid grid-cols-2 gap-3 text-sm">{Object.entries(result.scores||{}).map(([key,value])=><p key={key}><span className="text-ink-muted">{labels[key]??key}:</span> <b>{value}</b></p>)}</div><button type="button" onClick={()=>{setSession(null);setResult(null);setAnswers({});}} className="mt-5 border-b border-brand-500 py-2">Kembali ke awal →</button></section>}
  </main>;
}
