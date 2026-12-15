import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants";

/**
 * Search engines are welcome on the real, published site and told to stay away
 * from preview and development copies (see SITE.indexable in lib/constants.ts).
 */
export default function robots(): MetadataRoute.Robots {
  if (!SITE.indexable) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
