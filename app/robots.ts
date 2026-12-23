import { base } from "./meta";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/api/media/"],
      disallow: ["/admin", "/api/"],
    },
    sitemap: base + "/sitemap.xml",
  };
}
