"use client";

import { useState } from "react";

interface Props {
  jobId: string;
  title: string;
  company: string;
}

/** Bagikan link lowongan. Penerima tetap harus login untuk membukanya. */
export function ShareJobButton({ jobId, title, company }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const url = typeof window !== "undefined" ? `${window.location.origin}/career/lowongan/${jobId}` : `/career/lowongan/${jobId}`;
  const text = `Lowongan: ${title} — ${company} (Nihongo Career Hub)`;

  async function nativeShare() {
    const nav = typeof navigator !== "undefined" ? navigator : undefined;
    if (nav && typeof nav.share === "function") {
      try {
        await nav.share({ title, text, url });
        return;
      } catch {
        /* dibatalkan user, tampilkan menu biasa */
      }
    }
    setOpen((v) => !v);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Salin link berikut:", url);
    }
  }

  const enc = encodeURIComponent;
  const targets = [
    { label: "WhatsApp", href: `https://wa.me/?text=${enc(`${text}\n${url}`)}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}` },
    { label: "X / Twitter", href: `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}` },
    { label: "Telegram", href: `https://t.me/share/url?url=${enc(url)}&text=${enc(text)}` },
  ];

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => void nativeShare()}
        aria-expanded={open}
        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-800"
      >
        ↗ Bagikan
      </button>
      {open && (
        <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-2 shadow-lg dark:border-gray-700 dark:bg-gray-900">
          <button
            type="button"
            onClick={() => void copy()}
            className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-orange-50 dark:hover:bg-gray-800"
          >
            {copied ? "✓ Link disalin" : "🔗 Salin link"}
          </button>
          {targets.map((t) => (
            <a
              key={t.label}
              href={t.href}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-lg px-3 py-2 text-sm hover:bg-orange-50 dark:hover:bg-gray-800"
            >
              {t.label}
            </a>
          ))}
          <p className="px-3 pt-1 text-[11px] text-gray-500">Penerima perlu login untuk membuka lowongan.</p>
        </div>
      )}
    </div>
  );
}
