import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/editor", "/demo", "/dev"],
    },
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
  };
}
