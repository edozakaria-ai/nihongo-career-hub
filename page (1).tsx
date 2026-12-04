import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import DashboardView from "@/components/dashboard/DashboardView";

export const metadata: Metadata = pageMetadata({
  title: "Dashboard",
  description: "Pantau progres belajar, kosakata harian, dan hafalan Anda.",
  path: "/dashboard",
});

export default function DashboardPage() {
  return <DashboardView />;
}
