"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CareerAuthState } from "./useCareerAuth";

const LINKS = [
  { href: "/career", label: "Cari Lowongan" },
  { href: "/career/pasang", label: "Pasang Lowongan" },
  { href: "/career/dashboard", label: "Dashboard Saya" },
];

export function CareerNav({ auth }: { auth: CareerAuthState }) {
  const pathname = usePathname();
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 pb-3 dark:border-gray-700">
      <nav className="flex flex-wrap gap-1" aria-label="Menu karier">
        {LINKS.map((l) => {
          const active = l.href === "/career" ? pathname === "/career" : pathname?.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                active
                  ? "bg-orange-500 text-white"
                  : "text-gray-700 hover:bg-orange-50 hover:text-orange-600 dark:text-gray-200 dark:hover:bg-gray-800"
              }`}
            >
              {l.label}
            </Link>
          );
        })}
      </nav>
      {auth.user && (
        <div className="flex items-center gap-3 text-sm">
          <span className="max-w-[12rem] truncate text-gray-600 dark:text-gray-300">
            {auth.profile?.full_name || auth.user.email}
            {auth.profile?.is_admin && (
              <span className="ml-1 rounded bg-gray-900 px-1.5 py-0.5 text-[10px] font-bold text-white dark:bg-white dark:text-gray-900">ADMIN</span>
            )}
          </span>
          <button
            type="button"
            onClick={() => void auth.signOut()}
            className="rounded-lg border border-gray-300 px-3 py-1 text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            Keluar
          </button>
        </div>
      )}
    </div>
  );
}
