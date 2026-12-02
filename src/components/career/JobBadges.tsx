import type { Job } from "@/lib/career/types";
import { JLPT_REQUIREMENTS, JOB_TYPES, WORK_MODES, labelOf } from "@/lib/career/constants";

export function Tag({ children, tone = "gray" }: { children: React.ReactNode; tone?: "gray" | "orange" | "green" | "red" | "blue" }) {
  const tones = {
    gray: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200",
    orange: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-200",
    green: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-200",
    red: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-200",
    blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200",
  } as const;
  return <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export function JobBadges({ job }: { job: Job }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <Tag tone="orange">JLPT {job.jlpt_min === "tidak_wajib" ? "tidak wajib" : `min. ${labelOf(JLPT_REQUIREMENTS, job.jlpt_min)}`}</Tag>
      <Tag>{labelOf(JOB_TYPES, job.job_type)}</Tag>
      <Tag tone={job.work_mode === "remote" ? "blue" : "gray"}>{labelOf(WORK_MODES, job.work_mode)}</Tag>
      {job.experience_years > 0 && <Tag>Pengalaman {job.experience_years}+ thn</Tag>}
    </div>
  );
}
