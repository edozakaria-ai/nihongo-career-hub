"use client";

import { useEffect, useState } from "react";
import { CONTACT_EMAIL } from "@/lib/site";

const TYPES = [
  { k: "saran", label: "💡 Saran fitur" },
  { k: "bug", label: "🐞 Laporan bug" },
  { k: "materi", label: "📚 Kesalahan materi" },
  { k: "lain", label: "💬 Lainnya" },
] as const;

type TypeKey = (typeof TYPES)[number]["k"];

export default function FeedbackForm() {
  const [type, setType] = useState<TypeKey>("saran");
  const [page, setPage] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [device, setDevice] = useState("");
  const [copied, setCopied] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    // isi otomatis halaman sebelumnya & info perangkat (membantu melacak bug)
    if (document.referrer.startsWith(location.origin)) setPage(new URL(document.referrer).pathname);
    setDevice(`${navigator.userAgent} · layar ${window.innerWidth}×${window.innerHeight}`);
  }, []);

  const typeLabel = TYPES.find((t) => t.k === type)?.label.replace(/^\S+\s/, "") ?? "";
  const subject = `[Nihongo Career Hub] ${typeLabel}`;
  const body = [
    `Jenis: ${typeLabel}`,
    page && `Halaman: ${page}`,
    "",
    message.trim(),
    "",
    email && `Email balasan: ${email}`,
    type === "bug" && `Perangkat: ${device}`,
  ]
    .filter((x) => x !== false && x !== "")
    .join("\n");

  const validate = () => {
    if (message.trim().length < 10) {
      setErr("Mohon tulis pesan minimal 10 karakter.");
      return false;
    }
    setErr("");
    return true;
  };

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const copy = async () => {
    if (!validate()) return;
    try {
      await navigator.clipboard.writeText(`${subject}\n\n${body}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setErr("Gagal menyalin. Silakan salin pesan secara manual.");
    }
  };

  const field = "w-full rounded-xl border border-line bg-surface-muted px-3 py-2.5 text-base text-ink outline-none focus:border-brand-500";

  return (
    <form onSubmit={send} className="mt-6 space-y-5 rounded-2xl border border-line bg-surface p-4 sm:p-6">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-ink">Jenis masukan</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TYPES.map((t) => (
            <button
              key={t.k}
              type="button"
              onClick={() => setType(t.k)}
              aria-pressed={type === t.k}
              className={`h-11 rounded-xl border-2 px-2 text-sm font-semibold transition-colors ${
                type === t.k ? "border-brand-500 bg-brand-500/10 text-ink" : "border-line text-ink hover:border-brand-500/50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-ink">Halaman terkait <span className="font-normal text-ink-muted">(opsional)</span></span>
        <input value={page} onChange={(e) => setPage(e.target.value)} placeholder="mis. /kotoba/kerja" className={field} />
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-ink">Pesan</span>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value.slice(0, 2000))}
          rows={6}
          placeholder={type === "bug" ? "Apa yang terjadi? Langkah apa yang Anda lakukan sebelum error muncul?" : "Ceritakan saran atau masukan Anda…"}
          className={`${field} resize-none`}
        />
        <span className="mt-1 block text-right text-xs tabular-nums text-ink-muted">{message.length}/2000</span>
      </label>

      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-ink">Email Anda <span className="font-normal text-ink-muted">(opsional, untuk balasan)</span></span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" className={field} />
      </label>

      {type === "bug" && <p className="rounded-xl bg-surface-muted p-3 text-xs text-ink-muted">Info perangkat akan disertakan otomatis untuk membantu kami menemukan bug.</p>}

      {err && <p role="alert" className="text-sm text-red-500">{err}</p>}

      <div className="flex flex-col gap-2 sm:flex-row">
        <button type="submit" className="h-12 flex-1 rounded-xl bg-brand-500 font-semibold text-white transition-colors hover:bg-brand-600">
          ✉️ Kirim lewat Email
        </button>
        <button type="button" onClick={copy} className="h-12 rounded-xl border border-line px-5 font-semibold text-ink transition-colors hover:border-brand-500 sm:w-auto">
          {copied ? "✓ Tersalin" : "📋 Salin pesan"}
        </button>
      </div>
      <p className="text-xs text-ink-muted">
        Tombol kirim akan membuka aplikasi email Anda. Jika tidak terbuka, salin pesan lalu kirim ke {CONTACT_EMAIL}.
      </p>
    </form>
  );
}
