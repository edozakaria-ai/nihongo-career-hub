import type { MetadataRoute } from "next";

// Manifest PWA — Next.js otomatis membuat /manifest.webmanifest dari file ini
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nihongo Career Hub",
    short_name: "Nihongo Hub",
    description: "Belajar bahasa Jepang (Kanji, Kotoba, Bunpou, Dokkai, JLPT) untuk karier di perusahaan Jepang.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#111116",
    theme_color: "#f97316",
    lang: "id",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Kanji", url: "/kanji", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Kotoba", url: "/kotoba", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Latihan JLPT", url: "/latihan", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
