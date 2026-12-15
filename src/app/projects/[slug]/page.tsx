import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { ViewTransition } from "react";
import { FilmCaseStudyView } from "@/components/case-study/FilmCaseStudyView";
import { ProjectAtmosphere } from "@/components/case-study/ProjectAtmosphere";
import { SoftwareCaseStudyView } from "@/components/case-study/SoftwareCaseStudyView";
import { getCaseStudy } from "@/data/case-studies";
import { projects } from "@/data/projects";
import { getProject, projectPath } from "@/lib/projects";
import type { CaseTheme } from "@/types/case-study";

/** The four case studies are built ahead of time, one per project. */
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  const study = getCaseStudy(slug);
  if (!project || !study) return { title: "Project not found" };

  const title = `${project.title}: case study`;
  const cover = project.images.cover;
  return {
    title,
    description: `${study.tagline} ${project.description}`,
    alternates: { canonical: projectPath(slug) },
    openGraph: {
      type: "article",
      url: projectPath(slug),
      title: `${project.title}: case study`,
      description: project.description,
      ...(cover ? { images: [{ url: cover.src, width: cover.width, height: cover.height, alt: cover.alt }] } : {}),
    },
  };
}

/** The project's own colours, handed to every part of its page as CSS variables. */
function themeVariables(theme: CaseTheme): CSSProperties {
  return {
    "--cs-accent": theme.accent,
    "--cs-glow": theme.glow,
    "--cs-ground": theme.ground,
  } as CSSProperties;
}

const slideBetweenProjects = {
  "nav-forward": "nav-forward",
  "nav-back": "nav-back",
  default: "none",
} as const;

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const project = getProject(slug);
  const study = getCaseStudy(slug);
  if (!project || !study) notFound();

  return (
    <ViewTransition enter={slideBetweenProjects} exit={slideBetweenProjects} default="none">
      <article style={themeVariables(study.theme)}>
        <ProjectAtmosphere kind={study.theme.atmosphere} />
        <div className="relative z-10">
          {study.kind === "film" ? (
            <FilmCaseStudyView project={project} study={study} />
          ) : (
            <SoftwareCaseStudyView project={project} study={study} />
          )}
        </div>
      </article>
    </ViewTransition>
  );
}
