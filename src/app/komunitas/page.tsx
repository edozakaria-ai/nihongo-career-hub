import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { COMMUNITY_LINKS } from "@/lib/info-situs";

export const metadata: Metadata = pageMetadata({
  title: "Komunitas",
  description: "Bergabung dengan komunitas Nihongo Career Hub: belajar bahasa Jepang bersama dan berbagi info kerja.",
  path: "/komunitas",
});

const CHANNELS = [
  { key: "whatsapp", name: "WhatsApp", icon: "💬", desc: "Info harian & diskusi santai", color: "bg-green-500" },
  { key: "telegram", name: "Telegram", icon: "✈️", desc: "Materi, soal, & pengumuman", color: "bg-sky-500" },
  { key: "discord", name: "Discord", icon: "🎧", desc: "Belajar bareng & voice chat", color: "bg-indigo-500" },
  { key: "instagram", name: "Instagram", icon: "📸", desc: "Kosakata harian & tips", color: "bg-pink-500" },
] as const;

const RULES = [
  "Saling menghormati — tidak ada SARA, ujaran kebencian, atau perundungan.",
  "Dilarang spam, promosi tanpa izin, dan menyebarkan lowongan palsu.",
  "Jangan membagikan data pribadi orang lain.",
  "Bertanya itu baik — tidak ada pertanyaan yang bodoh. 質問は大歓迎！",
];

export default function KomunitasPage() {
  return (
    <main className="container max-w-4xl py-6 sm:py-10">
      <h1 className="flex flex-wrap items-baseline gap-2 text-2xl font-extrabold text-ink sm:text-3xl">
        Komunitas <span lang="ja" className="font-jp text-base font-medium text-brand-600 dark:text-brand-300">コミュニティ</span>
      </h1>
      <p className="mt-1 text-ink-muted">Belajar lebih semangat kalau bersama. Pilih tempat berkumpul yang paling nyaman untuk Anda.</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {CHANNELS.map((c) => {
          const url = COMMUNITY_LINKS[c.key];
          const inner = (
            <>
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${c.color}`}>{c.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-ink">{c.name}</span>
                <span className="block text-sm text-ink-muted">{c.desc}</span>
              </span>
              <span className={`shrink-0 text-sm font-semibold ${url ? "text-brand-600 dark:text-brand-300" : "text-ink-muted"}`}>
                {url ? "Gabung →" : "Segera hadir"}
              </span>
            </>
          );
          return url ? (
            <a
              key={c.key}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-brand-500"
            >
              {inner}
            </a>
          ) : (
            <div key={c.key} aria-disabled="true" className="flex items-center gap-3 rounded-2xl border border-dashed border-line bg-surface p-4 opacity-70">
              {inner}
            </div>
          );
        })}
      </div>

      <section className="mt-8 rounded-2xl border border-line bg-surface p-5">
        <h2 className="text-lg font-bold text-ink">Aturan komunitas</h2>
        <ul className="mt-3 space-y-2">
          {RULES.map((r) => (
            <li key={r} className="flex gap-2 text-ink-muted">
              <span className="text-brand-500">✓</span>
              <span>{r}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
