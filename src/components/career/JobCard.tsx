"use client";

import type { Job } from "@/lib/career/types";
import { formatSalary, isClosingSoon, isNew, locationText, timeAgo } from "@/lib/career/format";
import { JobBadges, Tag } from "./JobBadges";

interface Props {
  job: Job;
  selected: boolean;
  saved: boolean;
  onSelect: (job: Job) => void;
  onToggleSave: (job: Job) => void;
}

export function JobCard({ job, selected, saved, onSelect, onToggleSave }: Props) {
  const salary = formatSalary(job);
  return (
    <article
      className={`relative cursor-pointer rounded-xl border bg-white p-4 transition hover:shadow-md dark:bg-gray-900 ${
        selected ? "border-orange-500 ring-1 ring-orange-500" : "border-gray-200 dark:border-gray-700"
      }`}
      onClick={() => onSelect(job)}
    >
      <div className="mb-1 flex flex-wrap gap-1.5">
        {isNew(job.created_at) && <Tag tone="green">Baru</Tag>}
        {isClosingSoon(job.deadline) && <Tag tone="red">Segera ditutup</Tag>}
        {job.apply_method === "platform" && <Tag tone="blue">Lamar cepat</Tag>}
      </div>
      <h3 className="pr-10 text-base font-bold text-gray-900 dark:text-gray-100">
        <button type="button" className="text-left hover:underline focus:outline-none focus-visible:underline" onClick={() => onSelect(job)}>
          {job.title}
        </button>
      </h3>
      <p className="text-sm text-gray-700 dark:text-gray-300">{job.company_name}</p>
      <p className="text-sm text-gray-500 dark:text-gray-400">{locationText(job)}</p>
      {salary && <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-gray-100">{salary}</p>}
      <div className="mt-2">
        <JobBadges job={job} />
      </div>
      <p className="mt-2 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">{job.description}</p>
      <p className="mt-2 text-xs text-gray-400">{timeAgo(job.created_at)}</p>
      <button
        type="button"
        aria-label={saved ? "Hapus dari tersimpan" : "Simpan lowongan"}
        aria-pressed={saved}
        onClick={(e) => {
          e.stopPropagation();
          onToggleSave(job);
        }}
        className={`absolute right-3 top-3 rounded-full p-2 text-lg leading-none hover:bg-orange-50 dark:hover:bg-gray-800 ${saved ? "text-orange-500" : "text-gray-400"}`}
      >
        {saved ? "♥" : "♡"}
      </button>
    </article>
  );
}
