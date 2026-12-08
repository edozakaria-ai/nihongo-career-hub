"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ACCOUNT_NAV, MAIN_NAV } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { JLPT_HOME_HREF, MINI_TEST_HREF, REAL_TEST_HREF } from "@/lib/akses";
import { AuthButtons } from "@/components/auth/AuthButtons";
import { usePro } from "@/components/pro/usePro";
import { RouteLock } from "@/components/pro/RouteLock";
import { LockIcon } from "@/components/pro/LockIcon";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

type MenuItem = { href: string; label: string; jp: string; desc: string; color: string; pro?: boolean; children?: MenuItem[] };

// true = pengunjung belum punya akses Pro → tampilkan gambar kunci pada menu bertanda pro
const LockCtx = createContext(false);

// ===== Menu "Pelajaran" =====
const LESSONS: MenuItem[] = [
  { href: "/kanji", label: "Kanji", jp: "漢", desc: "Huruf kanji N5–N2", color: "bg-emerald-500" },
  { href: "/kotoba", label: "Kotoba", jp: "言", desc: "Kosakata & kosakata kerja", color: "bg-sky-500" },
  { href: "/bunpou", label: "Bunpou", jp: "文", desc: "Pola tata bahasa", color: "bg-amber-500" },
  { href: "/dokkai", label: "Dokkai", jp: "読", desc: "Latihan membaca", color: "bg-rose-500" },
  { href: "/flashcard", label: "Flashcard", jp: "復", desc: "Hafalan kartu pintar harian", color: "bg-indigo-500" },
  { href: "/terjemah", label: "Terjemah", jp: "訳", desc: "Kamus & terjemah kalimat", color: "bg-violet-500" },
];

// ===== Menu "Simulasi Test" =====
const OLD_JLPT = MAIN_NAV.find((i) => /latihan|jlpt/i.test(i.label));

const SIMULASI: MenuItem[] = [
  {
    href: JLPT_HOME_HREF,
    label: "JLPT Test",
    jp: "試",
    desc: "Mini Test & Real Test",
    color: "bg-brand-500",
    children: [
      { href: MINI_TEST_HREF, label: "Mini Test", jp: "小", desc: "Gratis · latihan singkat", color: "bg-emerald-500" },
      { href: REAL_TEST_HREF, label: "Real Test", jp: "本", desc: "Pro · timer & skor per bagian", color: "bg-amber-500", pro: true },
    ],
  },
];

// ===== Menu "Other" =====
const ABOUT: MenuItem[] = [
  { href: "/tentang", label: "Perkenalan", jp: "紹", desc: "Tentang Nihongo Career Hub", color: "bg-brand-500" },
  { href: "/ketentuan", label: "Ketentuan Penggunaan", jp: "規", desc: "Aturan memakai layanan", color: "bg-slate-500" },
  { href: "/privasi", label: "Kebijakan Privasi", jp: "秘", desc: "Cara kami menjaga data", color: "bg-teal-500" },
];

const OTHER: MenuItem[] = [
  { href: "/komunitas", label: "Komunitas", jp: "仲", desc: "Belajar bareng & berbagi info", color: "bg-pink-500" },
  { href: "/saran", label: "Saran & Laporan Bug", jp: "声", desc: "Kirim masukan atau laporkan error", color: "bg-amber-500" },
  { href: "/tentang", label: "About Us", jp: "私", desc: "Perkenalan, ketentuan, privasi", color: "bg-cyan-500", children: ABOUT },
];

// Alamat induk (mis. /simulasi/jlpt) ikut dihitung agar menu tetap menyala saat halaman induknya dibuka
const flatHrefs = (items: MenuItem[]): string[] => items.flatMap((i) => (i.children ? [i.href, ...flatHrefs(i.children)] : [i.href]));
const GROUPED_HREFS = [...flatHrefs(LESSONS), ...flatHrefs(SIMULASI), ...flatHrefs(OTHER)];
const isGrouped = (href: string) => GROUPED_HREFS.includes(href);

/* ---------- PWA ---------- */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function usePwaInstall() {
  const [deferred, setDeferred] = useState<InstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    setInstalled(standalone);
    setIsIos(/iphone|ipad|ipod/i.test(navigator.userAgent));

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (deferred) {
      await deferred.prompt();
      await deferred.userChoice;
      setDeferred(null);
    } else if (isIos) {
      alert("Di iPhone/iPad: ketuk tombol Bagikan (kotak dengan panah ke atas) di Safari, lalu pilih \"Tambah ke Layar Utama\".");
    }
  };

  return { canInstall: !installed && (deferred !== null || isIos), install };
}

function InstallButton({ className }: { className?: string }) {
  const { canInstall, install } = usePwaInstall();
  if (!canInstall) return null;
  return (
    <button
      type="button"
      onClick={install}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border border-brand-500/40 px-3 py-1.5 text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:text-brand-300",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" />
      </svg>
      Pasang Aplikasi
    </button>
  );
}

/* ---------- Baris menu ---------- */
const rowClass =
  "group flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors duration-200 hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

function MenuRow({ item, pathname, chevron }: { item: MenuItem; pathname: string; chevron?: boolean }) {
  const noPro = useContext(LockCtx);
  const on = item.children ? flatHrefs(item.children).some((h) => isActive(pathname, h)) || isActive(pathname, item.href) : isActive(pathname, item.href);
  return (
    <>
      <span lang="ja"
  className="flex w-16 shrink-0 items-center justify-center font-jp text-4xl font-normal leading-none text-[#D8D3CB] transition-colors duration-200 group-hover:text-[#EF7654]"
>
  {item.jp}
</span>
      <span className="min-w-0 flex-1">
        <span className={cn("flex items-center gap-1.5 text-sm font-semibold", on ? "text-brand-600 dark:text-brand-300" : "text-ink")}>
          {item.label}
          {item.pro && noPro && <LockIcon />}
        </span>
        <span className="block text-xs text-ink-muted">{item.desc}</span>
      </span>
      {chevron && (
        <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-ink-muted" fill="currentColor" aria-hidden="true">
          <path d="M12.7 5.3a1 1 0 010 1.4L9.4 10l3.3 3.3a1 1 0 11-1.4 1.4l-4-4a1 1 0 010-1.4l4-4a1 1 0 011.4 0z" />
        </svg>
      )}
    </>
  );
}

/** Baris dengan sub-menu: sub-menu terbuka ke samping saat kursor diarahkan (atau diklik) */
function SubMenu({ item, pathname, side }: { item: MenuItem; pathname: string; side: "left" | "right" }) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  return (
    <div
      className="relative"
      onMouseEnter={() => {
        if (timer.current) clearTimeout(timer.current);
        setOpen(true);
      }}
      onMouseLeave={() => {
        timer.current = setTimeout(() => setOpen(false), 150);
      }}
    >
      <button type="button" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={cn(rowClass, open && "bg-surface-muted")}>
        <MenuRow item={item} pathname={pathname} chevron />
      </button>
      {open && item.children && (
        <div className={cn("absolute top-0 z-50", side === "left" ? "right-full pr-2" : "left-full pl-2")}>
          <div className="animate-fade-in w-72 rounded-2xl border border-line bg-surface p-2 shadow-xl">
            {item.children.map((c) => (
              <Link
                key={c.href}
                href={c.href}
                aria-current={isActive(pathname, c.href) ? "page" : undefined}
                className={cn(rowClass, isActive(pathname, c.href) && "bg-surface-muted")}
              >
                <MenuRow item={c} pathname={pathname} />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function NavDropdown({
  label,
  items,
  pathname,
  align = "left",
}: {
  label: string;
  items: MenuItem[];
  pathname: string;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = flatHrefs(items).some((h) => isActive(pathname, h));

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => {
        if (timer.current) clearTimeout(timer.current);
        setOpen(true);
      }}
      onMouseLeave={() => {
        timer.current = setTimeout(() => setOpen(false), 150);
      }}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
          active ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200" : "text-ink-muted hover:text-brand-600",
        )}
      >
        {label}
        <svg viewBox="0 0 20 20" className={cn("h-4 w-4 transition-transform", open && "rotate-180")} fill="currentColor" aria-hidden="true">
          <path d="M5.3 7.3a1 1 0 011.4 0L10 10.6l3.3-3.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 010-1.4z" />
        </svg>
      </button>

      {open && (
        <div className={cn("absolute top-full z-50 pt-2", align === "right" ? "right-0" : "left-0")}>
          <div className="animate-fade-in w-72 rounded-2xl border border-line bg-surface p-2 shadow-xl">
            {items.map((l) =>
              l.children ? (
                // menu di sisi kiri membuka sub-menu ke kanan; menu di sisi kanan membuka ke kiri
                <SubMenu key={`${l.label}-sub`} item={l} pathname={pathname} side={align === "right" ? "left" : "right"} />
              ) : (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={isActive(pathname, l.href) ? "page" : undefined}
                  className={cn(rowClass, isActive(pathname, l.href) && "bg-surface-muted")}
                >
                  <MenuRow item={l} pathname={pathname} />
                </Link>
              ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Menu HP ---------- */
function MobileList({ title, items, pathname }: { title: string; items: MenuItem[]; pathname: string }) {
  const noPro = useContext(LockCtx);
  if (!items.length) return null;
  return (
    <div className="mb-3">
      <p className="px-3 pb-1 text-xs font-bold uppercase tracking-wide text-ink-muted">{title}</p>
      <ul className="grid grid-cols-2 gap-1 sm:grid-cols-4">
        {items.map((l) => {
          const active = isActive(pathname, l.href);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
                  active ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200" : "text-ink hover:bg-surface-muted",
                )}
              >
               <span lang="ja"
  className="flex w-10 shrink-0 items-center justify-center font-jp text-2xl font-normal text-[#D8D3CB]"
>
  {l.jp}
</span>
                <span className="min-w-0 truncate">{l.label}</span>
                {l.pro && noPro && <LockIcon />}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function MobileGroup({ title, items, pathname }: { title: string; items: MenuItem[]; pathname: string }) {
  return (
    <>
      <MobileList title={title} items={items.filter((i) => !i.children)} pathname={pathname} />
      {items
        .filter((i) => i.children)
        .map((n) => (
          <MobileList key={n.label} title={`${title} · ${n.label}`} items={n.children ?? []} pathname={pathname} />
        ))}
    </>
  );
}

const AUTH_HREFS = ["/login", "/register", "/masuk", "/daftar"];

export function Header() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const { isPro, loading: proLoading } = usePro();

  const lessonIndex = MAIN_NAV.findIndex((item) => LESSONS.some((l) => l.href === item.href));
  // "Simulasi Test" menggantikan posisi menu "Latihan JLPT" yang lama
  const simulasiIndex = OLD_JLPT ? MAIN_NAV.indexOf(OLD_JLPT) : -1;
  const otherNav = MAIN_NAV.filter((item) => !isGrouped(item.href) && item !== OLD_JLPT);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const navLink = (item: { href: string; label: string }) => {
    const active = isActive(pathname, item.href);
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          aria-current={active ? "page" : undefined}
          className={cn(
            "rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
            active ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200" : "text-ink-muted hover:text-brand-600",
          )}
        >
          {item.label}
        </Link>
      </li>
    );
  };

  const lessonDropdown = (
    <li key="pelajaran">
      <NavDropdown label="Pelajaran" items={LESSONS} pathname={pathname} />
    </li>
  );
  const simulasiDropdown = (
    <li key="simulasi">
      <NavDropdown label="Simulasi Test" items={SIMULASI} pathname={pathname} />
    </li>
  );

  return (
    <LockCtx.Provider value={!proLoading && !isPro}>
      {/* Penjaga halaman Pro (menutup isi halaman Pro sampai akses dipastikan) */}
      <RouteLock isPro={isPro} loading={proLoading} />

      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/75">
        <div className="hidden bg-brand-500 text-white sm:block">
          <div className="container flex h-8 items-center justify-between text-xs">
            <p>🎯 Belajar 20 menit sehari sudah cukup untuk progres yang konsisten.</p>
            <nav aria-label="Tautan akun" className="flex items-center gap-4">
              <Link href="/career" className="hover:underline focus-visible:underline focus-visible:outline-none">Untuk Perusahaan</Link>
              <Link href="/akun" className="hover:underline focus-visible:underline focus-visible:outline-none">Akun Saya</Link>
            </nav>
          </div>
        </div>

        <div className="container flex h-16 items-center gap-4">
          <Logo />

          <nav aria-label="Navigasi utama" className="ml-4 hidden flex-1 lg:block">
            <ul className="flex items-center gap-1">
              {MAIN_NAV.map((item, i) => {
                if (i === lessonIndex) return lessonDropdown;
                if (i === simulasiIndex) return simulasiDropdown;
                if (isGrouped(item.href) || item === OLD_JLPT) return null;
                return navLink(item);
              })}
              {lessonIndex === -1 && lessonDropdown}
              {simulasiIndex === -1 && simulasiDropdown}
              <li key="other">
                <NavDropdown label="Other" items={OTHER} pathname={pathname} align="right" />
              </li>
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <InstallButton className="hidden md:inline-flex" />
            <ThemeToggle />
            <AuthButtons />
            <button
              ref={menuButtonRef}
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Tutup menu" : "Buka menu"}
              onClick={() => setOpen((v) => !v)}
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>

        {open && (
          <nav id="mobile-nav" aria-label="Navigasi seluler" className="animate-fade-in max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-line bg-surface lg:hidden">
            <div className="container py-3">
              <InstallButton className="mb-3 w-full justify-center py-2.5 md:hidden" />

              <MobileGroup title="Pelajaran" items={LESSONS} pathname={pathname} />
              <MobileGroup title="Simulasi Test" items={SIMULASI} pathname={pathname} />
              <MobileGroup title="Other" items={OTHER} pathname={pathname} />

              <ul className="grid grid-cols-2 gap-1 border-t border-line pt-3 sm:grid-cols-3">
                {[...otherNav, ...ACCOUNT_NAV.filter((i) => !AUTH_HREFS.includes(i.href)), { href: "/akun", label: "Akun Saya", jp: "" }]
                  .filter((item, idx, arr) => arr.findIndex((x) => x.href === item.href) === idx)
                  .map((item) => {
                    const active = isActive(pathname, item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
                            active ? "bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200" : "text-ink hover:bg-surface-muted",
                          )}
                        >
                          {item.label}
                          {"jp" in item && item.jp && <span lang="ja" className="font-jp text-xs text-ink-muted">{item.jp}</span>}
                        </Link>
                      </li>
                    );
                  })}
              </ul>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line pt-3 sm:hidden">
                <Link href="/login" className="flex h-11 items-center justify-center rounded-xl border border-line text-sm font-semibold text-ink">Masuk</Link>
                <Link href="/register" className="flex h-11 items-center justify-center rounded-xl bg-brand-500 text-sm font-semibold text-white">Daftar</Link>
              </div>
            </div>
          </nav>
        )}
      </header>
    </LockCtx.Provider>
  );
}
