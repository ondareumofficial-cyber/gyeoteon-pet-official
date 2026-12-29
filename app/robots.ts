import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: "https://gyeoteon.ongyeot.kr/sitemap.xml",
    host: "https://gyeoteon.ongyeot.kr",
  };
}
