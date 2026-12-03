import type { ReactNode } from "react";

/** Kartu tengah untuk halaman Masuk / Daftar / Lupa sandi */
export function AuthCard({ title, jp, subtitle, children }: { title: string; jp: string; subtitle?: string; children: ReactNode }) {
  return (
    <main className="container flex min-h-[70vh] items-center justify-center py-8 sm:py-12">
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-8">
        <div className="mb-6 text-center">
          <div lang="ja" className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 font-jp text-2xl font-black text-white">
            語
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-ink">{title}</h1>
          <p lang="ja" className="font-jp text-sm text-brand-600 dark:text-brand-300">{jp}</p>
          {subtitle && <p className="mt-2 text-sm text-ink-muted">{subtitle}</p>}
        </div>
        {children}
      </div>
    </main>
  );
}

export const inputClass =
  "h-11 w-full rounded-xl border border-line bg-surface-muted px-3 text-base text-ink outline-none transition-colors placeholder:text-ink-muted focus:border-brand-500";
export const labelClass = "mb-1.5 block text-sm font-semibold text-ink";
export const primaryBtn =
  "flex h-11 w-full items-center justify-center rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-50";

export function Alert({ kind, children }: { kind: "error" | "success" | "info"; children: ReactNode }) {
  const cls =
    kind === "error"
      ? "border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-300"
      : kind === "success"
      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
      : "border-line bg-surface-muted text-ink";
  return (
    <div role={kind === "error" ? "alert" : "status"} className={`rounded-xl border p-3 text-sm ${cls}`}>
      {children}
    </div>
  );
}
