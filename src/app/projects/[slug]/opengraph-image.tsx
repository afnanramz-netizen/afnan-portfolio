import { notFound } from "next/navigation";
import { getCaseStudy } from "@/data/case-studies";
import { projects } from "@/data/projects";
import { OG_SIZE, projectCard } from "@/lib/og-cards";
import { getProject } from "@/lib/projects";

export const alt = "A case study by Afnan Ramz";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  const study = getCaseStudy(slug);
  if (!project || !study) notFound();
  return projectCard({
    title: project.title,
    category: project.category,
    tagline: study.tagline,
    ground: study.theme.ground,
    accent: study.theme.accent,
    glow: study.theme.glow.replace(/rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)/, "rgba($1,$2,$3,$4)"),
  });
}
