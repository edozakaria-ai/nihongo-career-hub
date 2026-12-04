import type { TestQuestion } from "@/lib/tes";
import { categoryLabel } from "@/lib/tes";

/** Kalimat soal; teks di dalam [[ ]] ditampilkan bergaris bawah */
export function Stem({ text }: { text: string }) {
  const parts = text.split(/(\[\[[^\]]+\]\])/g);
  return (
    <span lang="ja" className="font-jp">
      {parts.map((p, i) => {
        const m = p.match(/^\[\[(.+)\]\]$/);
        return m ? (
          <u key={i} className="underline decoration-2 underline-offset-4">
            {m[1]}
          </u>
        ) : (
          <span key={i}>{p}</span>
        );
      })}
    </span>
  );
}

/** Judul soal: kategori, perintah, dan kalimat */
export function QuestionHeader({ q }: { q: TestQuestion }) {
  return (
    <>
      <span className="inline-flex h-6 items-center rounded-full bg-surface-muted px-2.5 text-xs font-bold text-ink-muted">{categoryLabel(q.category)}</span>
      <p className="mt-3 text-sm font-semibold text-ink-muted">{q.prompt}</p>
      <p className="mt-2 whitespace-pre-wrap text-xl font-bold leading-relaxed text-ink sm:text-2xl">
        <Stem text={q.stem} />
      </p>
    </>
  );
}

export const OPTION_LABELS = ["A", "B", "C", "D", "E"];
