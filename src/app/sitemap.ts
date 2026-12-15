import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { SITE } from "@/lib/constants";
import { projectPath } from "@/lib/projects";

/** The pages search engines should know about: the home page and the four case studies. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE.url, changeFrequency: "monthly", priority: 1 },
    ...projects.map((project) => ({
      url: `${SITE.url}${projectPath(project.slug)}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
