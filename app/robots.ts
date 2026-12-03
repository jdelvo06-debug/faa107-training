import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/design-lab", "/auth", "/login", "/signup"],
    },
    sitemap: "https://faa107training.org/sitemap.xml",
  };
}
