"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase/client";
import { forumError } from "@/lib/forum";
import {
  CATEGORIES,
  JLPT_LEVELS,
  JOB_SELECT,
  JOB_TYPES,
  LEVEL_BG,
  WORK_MODES,
  type Job,
  catOf,
  formatSalary,
  modeLabel,
  postedAgo,
  typeLabel,
} from "@/lib/career";
import { Chip, CompanyAvatar } from "./JobDetail";
import { JobPreview } from "./JobPreview";

const PAGE = 15;
const PREVIEW_W = 400;
const sel =
  "h-10 min-w-0 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-ink outline-none focus:border-brand-500";
const clean = (s: string) => s.replace(/[%,()]/g, " ").trim();

type Hover = { job: Job; top: number; left: number };

export default function CareerBoard() {
  const [qInput, setQInput] = useState("");
  const [locInput, setLocInput] = useState("");
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("");
  const [cat, setCat] = useState("");
  const [type, setType] = useState("");
  const [mode, setMode] = useState("");
  const [level, setLevel] = useState("");

  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [err, setErr] = useState("");

  // Pratinjau saat kursor di atas kartu (hanya laptop/PC dengan mouse)
  const [canHover, setCanHover] = useState(false);
  const [hover, setHover] = useState<Hover | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)");
    const on = () => setCanHover(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const hide = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setHover(null);
  }, []);

  const show = (job: Job, el: HTMLElement) => {
    if (!canHover) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const r = el.getBoundingClientRect();
      const roomRight = window.innerWidth - r.right - 12 - 8;
      const left = roomRight >= PREVIEW_W ? r.right + 12 : Math.max(8, r.left - 12 - PREVIEW_W);
      const top = Math.min(Math.max(r.top, 104), Math.max(104, window.innerHeight - 300));
      setHover({ job, top, left });
    }, 220);
  };

  // sembunyikan saat halaman di-scroll / diubah ukurannya
  useEffect(() => {
    if (!hover) return;
    window.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("resize", hide);
    return () => {
      window.removeEventListener("scroll", hide);
      window.removeEventListener("resize", hide);
    };
  }, [hover, hide]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // jeda singkat setelah mengetik sebelum mencari
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(clean(qInput));
      setLoc(clean(locInput));
    }, 400);
    return () => clearTimeout(t);
  }, [qInput, locInput]);

  const load = useCallback(
    async (offset: number) => {
      const sb = getSupabase();
      if (!sb) {
        setLoading(false);
        setErr("Koneksi ke database belum siap.");
        return;
      }
      setLoading(true);
      let req = sb
        .from("jobs")
        .select(JOB_SELECT, { count: "exact" })
        .eq("status", "published")
        .gt("expires_at", new Date().toISOString());
      if (q) req = req.or(`title.ilike.%${q}%,description.ilike.%${q}%,requirements.ilike.%${q}%`);
      if (loc) req = req.ilike("location", `%${loc}%`);
      if (cat) req = req.eq("category", cat);
      if (type) req = req.eq("job_type", type);
      if (mode) req = req.eq("work_mode", mode);
      if (level) req = req.eq("jlpt_level", level);
      const { data, count, error } = await req.order("created_at", { ascending: false }).range(offset, offset + PAGE - 1);
      setLoading(false);
      if (error) return setErr(forumError(error.message));
      setErr("");
      const rows = (data as unknown as Job[]) ?? [];
      setJobs((prev) => (offset === 0 ? rows : [...prev, ...rows]));
      setTotal(count ?? null);
      setMore(rows.length === PAGE);
    },
    [q, loc, cat, type, mode, level],
  );

  useEffect(() => {
    load(0);
  }, [load]);

  const filtered = !!(q || loc || cat || type || mode || level);
  const reset = () => {
    setQInput("");
    setLocInput("");
    setCat("");
    setType("");
    setMode("");
    setLevel("");
  };

  return (
    <div>
      {/* ===== Banner pencarian ===== */}
      <section className="border-b border-line bg-gradient-to-br from-brand-500/15 via-violet-500/5 to-transparent">
        <div className="container py-8 sm:py-12">
          <h1 className="text-2xl font-extrabold text-ink sm:text-4xl">
            Temukan pekerjaan <span className="text-brand-600 dark:text-brand-300">berbahasa Jepang</span>
            <span lang="ja" className="ml-2 font-jp text-base font-medium text-ink-muted sm:text-xl">求人</span>
          </h1>
          <p className="mt-1 text-ink-muted">Interpreter, translator, operator pabrik, dan lainnya — langsung dari perusahaan.</p>

          <form
            className="mt-5 grid gap-2 rounded-2xl border border-line bg-surface p-2 shadow-sm sm:grid-cols-[1.4fr_1fr_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              setQ(clean(qInput));
              setLoc(clean(locInput));
            }}
          >
            <label className="flex h-12 items-center gap-2 rounded-xl bg-surface-muted px-3">
              <span aria-hidden="true">🔎</span>
              <input value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="Jabatan atau kata kunci" aria-label="Kata kunci" className="h-full w-full min-w-0 bg-transparent text-base text-ink outline-none placeholder:text-ink-muted" />
            </label>
            <label className="flex h-12 items-center gap-2 rounded-xl bg-surface-muted px-3">
              <span aria-hidden="true">📍</span>
              <input value={locInput} onChange={(e) => setLocInput(e.target.value)} placeholder="Kota / lokasi" aria-label="Lokasi" className="h-full w-full min-w-0 bg-transparent text-base text-ink outline-none placeholder:text-ink-muted" />
            </label>
            <button type="submit" className="h-12 rounded-xl bg-brand-500 px-8 font-semibold text-white transition-colors hover:bg-brand-600">Cari</button>
          </form>

          {/* Kategori cepat */}
          <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {CATEGORIES.map((c) => (
              <button
                key={c.k}
                type="button"
                onClick={() => setCat(cat === c.k ? "" : c.k)}
                aria-pressed={cat === c.k}
                className={`flex h-10 shrink-0 items-center gap-2 rounded-full border px-3 text-sm font-semibold transition-colors ${
                  cat === c.k ? "border-brand-500 bg-brand-500 text-white" : "border-line bg-surface text-ink hover:border-brand-500/60"
                }`}
              >
                <span aria-hidden="true">{c.icon}</span> {c.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="container py-5 sm:py-8">
        {/* Filter + CTA perusahaan */}
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="Jenis pekerjaan" value={type} onChange={(e) => setType(e.target.value)} className={sel}>
            <option value="">Semua jenis</option>
            {JOB_TYPES.map((t) => <option key={t.k} value={t.k}>{t.label}</option>)}
          </select>
          <select aria-label="Mode kerja" value={mode} onChange={(e) => setMode(e.target.value)} className={sel}>
            <option value="">Semua mode</option>
            {WORK_MODES.map((m) => <option key={m.k} value={m.k}>{m.label}</option>)}
          </select>
          <select aria-label="Level JLPT" value={level} onChange={(e) => setLevel(e.target.value)} className={sel}>
            <option value="">Semua level JLPT</option>
            {JLPT_LEVELS.map((l) => <option key={l} value={l}>JLPT {l}</option>)}
          </select>
          {filtered && (
            <button type="button" onClick={reset} className="h-10 rounded-xl px-3 text-sm font-semibold text-brand-600 hover:underline dark:text-brand-300">
              ✕ Reset
            </button>
          )}
          <Link href="/career/pasang-lowongan" className="ml-auto flex h-10 items-center rounded-xl border border-brand-500/50 px-4 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-500/10 dark:text-brand-300">
            🏢 Pasang Lowongan
          </Link>
        </div>

        <p className="mt-4 text-sm text-ink-muted" aria-live="polite">
          {total === null ? "Memuat…" : <><b className="text-ink">{total}</b> lowongan ditemukan</>}
        </p>

        {err && <p className="mt-3 rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">{err}</p>}

        {/* ===== Daftar lowongan (klik kartu = buka halaman lowongan) ===== */}
        <ul className="mt-3 grid gap-3 md:grid-cols-2">
          {jobs.map((j) => {
            const c = catOf(j.category);
            return (
              <li key={j.id}>
                <Link
                  href={`/career/posisi/${j.id}`}
                  onMouseEnter={(e) => show(j, e.currentTarget)}
                  onMouseLeave={hide}
                  onFocus={(e) => show(j, e.currentTarget)}
                  onBlur={hide}
                  className="block h-full rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-brand-500/60"
                >
                  <div className="flex items-start gap-3">
                    <CompanyAvatar name={j.company?.name ?? "?"} />
                    <div className="min-w-0 flex-1">
                      <h2 className="line-clamp-2 text-base font-bold text-ink">{j.title}</h2>
                      <p className="truncate text-sm text-ink-muted">
                        {j.company?.name} · {j.location}
                      </p>
                    </div>
                    {j.jlpt_level && (
                      <span className={`shrink-0 rounded-md px-2 py-1 text-xs font-bold text-white ${LEVEL_BG[j.jlpt_level] ?? "bg-gray-500"}`}>{j.jlpt_level}</span>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {c && <Chip tone="brand">{c.label}</Chip>}
                    <Chip>{typeLabel(j.job_type)}</Chip>
                    <Chip>{modeLabel(j.work_mode)}</Chip>
                    {j.company?.is_verified && <Chip tone="ok">✓ Terverifikasi</Chip>}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-brand-600 dark:text-brand-300">{formatSalary(j.salary_min, j.salary_max)}</span>
                    <span className="shrink-0 text-xs text-ink-muted">{postedAgo(j.created_at)}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        {loading && (
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {[0, 1].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl border border-line bg-surface-muted" />)}
          </div>
        )}

        {!loading && jobs.length === 0 && !err && (
          <div className="mt-3 rounded-2xl border border-dashed border-line p-10 text-center">
            <div className="text-4xl">{filtered ? "🔍" : "🏢"}</div>
            <p className="mt-2 font-semibold text-ink">{filtered ? "Tidak ada lowongan yang cocok." : "Belum ada lowongan yang tayang."}</p>
            <p className="mt-1 text-sm text-ink-muted">
              {filtered ? "Coba ubah kata kunci atau filter." : "Perusahaan Anda butuh karyawan berbahasa Jepang? Pasang lowongan pertama — gratis."}
            </p>
            {filtered ? (
              <button type="button" onClick={reset} className="mt-4 h-11 rounded-xl border border-line px-5 text-sm font-semibold text-ink hover:border-brand-500">Reset filter</button>
            ) : (
              <Link href="/career/pasang-lowongan" className="mx-auto mt-4 flex h-11 w-fit items-center rounded-xl bg-brand-500 px-5 text-sm font-semibold text-white hover:bg-brand-600">
                ＋ Pasang Lowongan
              </Link>
            )}
          </div>
        )}

        {more && !loading && (
          <button type="button" onClick={() => load(jobs.length)} className="mx-auto mt-4 flex h-11 items-center rounded-xl border border-line px-6 text-sm font-semibold text-ink hover:border-brand-500">
            Muat lebih banyak
          </button>
        )}
      </div>

      {/* ===== Pratinjau melayang: hanya tampil saat kursor di atas kartu ===== */}
      {hover && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-2xl"
          style={{ top: hover.top, left: hover.left, width: PREVIEW_W, maxHeight: `calc(100vh - ${hover.top}px - 16px)` }}
        >
          <JobPreview job={hover.job} />
        </div>
      )}
    </div>
  );
}
