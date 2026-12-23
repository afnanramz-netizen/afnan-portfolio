import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { ViewTransition } from "react";
import { ConceptCaseStudyView } from "@/components/case-study/ConceptCaseStudyView";
import { FilmCaseStudyView } from "@/components/case-study/FilmCaseStudyView";
import { JsonLd } from "@/components/seo/JsonLd";
import { ProjectAtmosphere } from "@/components/case-study/ProjectAtmosphere";
import { SoftwareCaseStudyView } from "@/components/case-study/SoftwareCaseStudyView";
import { getCaseStudy } from "@/data/case-studies";
import { projects } from "@/data/projects";
import { SITE } from "@/lib/constants";
import { getProject, projectPath } from "@/lib/projects";
import { absoluteUrl, PERSON_ID, personSummaryNode, WEBSITE_ID, webApplicationNode, websiteNode } from "@/lib/seo";
import type { CaseTheme } from "@/types/case-study";

/** The case studies are built ahead of time, one per project. */
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  const study = getCaseStudy(slug);
  if (!project || !study) return { title: "Project not found" };

  // The title names the project and says what it is in the words people search (set per project in src/data/case-studies.ts).
  const title = study.seoTitle ?? `${project.title}: ${project.category} case study`;
  const description = study.metaDescription;
  // The share picture for each page comes from opengraph-image.tsx / twitter-image.tsx next to this file.
  return {
    title,
    description,
    alternates: { canonical: projectPath(slug) },
    openGraph: {
      type: "article",
      url: projectPath(slug),
      siteName: SITE.name,
      locale: "en_US",
      title,
      description,
      authors: [SITE.name],
    },
    twitter: { card: "summary_large_image", title, description },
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

  const url = absoluteUrl(projectPath(slug));
  const cover = project.images.cover;
  // A project that runs as a live web app is also described as one (only when its case study sets appCategory).
  const app = study.appCategory ? webApplicationNode(project, url, study.appCategory) : null;
  return (
    <ViewTransition enter={slideBetweenProjects} exit={slideBetweenProjects} default="none">
      <article style={themeVariables(study.theme)}>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              // the website and the author are named here too, so every @id below is defined on this very page
              websiteNode(),
              personSummaryNode(),
              {
                "@type": "CreativeWork",
                "@id": `${url}#work`,
                url,
                name: project.title,
                headline: `${project.title}: case study`,
                description: project.description,
                genre: project.category,
                keywords: project.technologies.join(", "),
                inLanguage: "en",
                author: { "@id": PERSON_ID },
                creator: { "@id": PERSON_ID },
                isPartOf: { "@id": WEBSITE_ID },
                ...(cover ? { image: absoluteUrl(cover.src) } : {}),
                // a live web app is described by its own node below; any other live address (the ORBIT film) is this same work
                ...(app ? { about: { "@id": `${url}#app` } } : project.links?.live ? { sameAs: [project.links.live] } : {}),
              },
              ...(app ? [app] : []),
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: SITE.url },
                  { "@type": "ListItem", position: 2, name: "Projects", item: `${SITE.url}/#projects` },
                  { "@type": "ListItem", position: 3, name: project.title, item: url },
                ],
              },
            ],
          }}
        />
        <ProjectAtmosphere kind={study.theme.atmosphere} />
        <div className="relative z-10">
          {study.kind === "film" ? (
            <FilmCaseStudyView project={project} study={study} />
          ) : study.kind === "concept" ? (
            <ConceptCaseStudyView project={project} study={study} />
          ) : (
            <SoftwareCaseStudyView project={project} study={study} />
          )}
        </div>
      </article>
    </ViewTransition>
  );
}
