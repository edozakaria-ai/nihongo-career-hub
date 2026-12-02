"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * LessonMenu — menu "Pelajaran ▾" di navbar.
 * Desktop: muncul saat kursor diarahkan (hover).
 * HP/tablet: muncul saat diklik/ditekan.
 */

const ITEMS = [
  { href: "/kanji",  icon: "漢", title: "Kanji",  desc: "Huruf kanji N5–N2",        color: "bg-emerald-500" },
  { href: "/kotoba", icon: "言", title: "Kotoba", desc: "Kosakata & kosakata kerja", color: "bg-sky-500" },
  { href: "/bunpou", icon: "文", title: "Bunpou", desc: "Pola tata bahasa",          color: "bg-amber-500" },
  { href: "/dokkai", icon: "読", title: "Dokkai", desc: "Latihan membaca",           color: "bg-rose-500" },
];

export default function LessonMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() || "";
  const ref = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isActive = ITEMS.some((i) => pathname.startsWith(i.href));

  // Tutup saat pindah halaman
  useEffect(() => setOpen(false), [pathname]);

  // Tutup saat klik di luar menu / tekan Esc
  useEffect(() => {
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
  }, []);

  const enter = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const leave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 150);
  };

  return (
    <div ref={ref} className="relative" onMouseEnter={enter} onMouseLeave={leave}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="true"
        aria-expanded={open}
        className={`flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-white/10 ${
          isActive ? "text-orange-400" : ""
        }`}
      >
        Pelajaran
        <span className={`text-xs transition-transform ${open ? "rotate-180" : ""}`}>▾</span>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 pt-2">
          <div className="w-72 overflow-hidden rounded-2xl border border-white/10 bg-[#16161b] p-2 shadow-2xl shadow-black/50">
            {ITEMS.map((i) => {
              const active = pathname.startsWith(i.href);
              return (
                <Link
                  key={i.href}
                  href={i.href}
                  className={`flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-white/10 ${
                    active ? "bg-white/5" : ""
                  }`}
                >
                  <span
                    lang="ja"
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg font-bold text-white ${i.color}`}
                  >
                    {i.icon}
                  </span>
                  <span className="min-w-0">
                    <span className={`block text-sm font-semibold ${active ? "text-orange-400" : "text-white"}`}>
                      {i.title}
                    </span>
                    <span className="block text-xs text-gray-400">{i.desc}</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
