import type { MetadataRoute } from "next";

// Daftar halaman untuk Google — otomatis tersedia di /sitemap.xml
// Ganti SITE_URL jika nanti memakai domain sendiri.
const SITE_URL = "https://nihongo-career-hub-qpgz.vercel.app";

const ROUTES: { path: string; priority: number; freq: "daily" | "weekly" | "monthly" }[] = [
  { path: "/", priority: 1.0, freq: "weekly" },
  { path: "/kanji", priority: 0.9, freq: "weekly" },
  { path: "/kotoba", priority: 0.9, freq: "weekly" },
  { path: "/bunpou", priority: 0.9, freq: "weekly" },
  { path: "/dokkai", priority: 0.9, freq: "daily" },
  { path: "/kotoba/kerja", priority: 0.8, freq: "monthly" },
  { path: "/kotoba/k3", priority: 0.8, freq: "monthly" },
  { path: "/kotoba/keigo", priority: 0.8, freq: "monthly" },
  { path: "/career", priority: 0.7, freq: "weekly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return ROUTES.map((r) => ({
    url: `${SITE_URL}${r.path === "/" ? "" : r.path}`,
    lastModified: now,
    changeFrequency: r.freq,
    priority: r.priority,
  }));
}
