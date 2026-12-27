import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://marwan-dev.vercel.app/sitemap.xml",
    host: "https://marwan-dev.vercel.app",
  };
}
