"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const COMPANY_PREFIXES = ["/career/perusahaan", "/career/pasang-lowongan", "/career/lowongan-saya", "/career/edit"];

/** Sub-tab Career: Pencari Kerja | Perusahaan */
export function CareerSubNav() {
  const pathname = usePathname() ?? "";
  if (pathname.startsWith("/career/masuk")) return null;
  const company = COMPANY_PREFIXES.some((p) => pathname.startsWith(p));

  const tabs = [
    { href: "/career", label: "Pencari Kerja", hint: "Cari & lamar pekerjaan", icon: "🔎", active: !company },
    { href: "/career/perusahaan", label: "Perusahaan", hint: "Pasang & kelola lowongan", icon: "🏢", active: company },
  ];

  return (
    <div className="border-b border-line bg-surface">
      <nav aria-label="Career" className="container flex gap-2 py-3">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            aria-current={t.active ? "page" : undefined}
            className={`flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 px-3 text-sm font-bold transition-colors sm:max-w-xs sm:flex-none sm:justify-start sm:px-5 ${
              t.active ? "border-brand-500 bg-brand-500/10 text-ink" : "border-line text-ink-muted hover:border-brand-500/50 hover:text-ink"
            }`}
          >
            <span aria-hidden="true" className="text-lg">{t.icon}</span>
            <span className="min-w-0 text-left leading-tight">
              <span className="block truncate">{t.label}</span>
              <span className="hidden text-[11px] font-normal text-ink-muted sm:block">{t.hint}</span>
            </span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
