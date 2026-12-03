import type { MetadataRoute } from "next";

// Aturan untuk mesin pencari — otomatis tersedia di /robots.txt
const SITE_URL = "https://nihongo-career-hub-qpgz.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/login", "/register", "/profil", "/dashboard"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
