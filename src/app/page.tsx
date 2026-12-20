import { CreatorAbout } from "@/components/creator/CreatorAbout";
import { CreatorContact } from "@/components/creator/CreatorContact";
import { CreatorHero } from "@/components/creator/CreatorHero";
import { GallerySphere, type SphereItem } from "@/components/creator/GallerySphere";
import { IntroCurtain } from "@/components/creator/IntroCurtain";
import { CreatorMotion } from "@/components/creator/CreatorMotion";
import { CreatorProjects, type CreatorProject } from "@/components/creator/CreatorProjects";
import { CreatorSkills } from "@/components/creator/CreatorSkills";
import { PreflightCheck } from "@/components/creator/PreflightCheck";
import "@/components/creator/creator.css";
import { Footer } from "@/components/layout/Footer";
import { JsonLd } from "@/components/seo/JsonLd";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillCategories } from "@/data/skills";
import { contactEmail, socialLinks } from "@/data/social-links";
import { SITE } from "@/lib/constants";
import { projectPath } from "@/lib/projects";
import { absoluteUrl, PERSON_ID, WEBSITE_ID } from "@/lib/seo";
import type { ImageAsset, ProjectCredit } from "@/types";

/**
 * The home page, in the "3D Creator" design: hero with the living portrait, two rows of project pictures that slide
 * with the scroll, About, Skills, the stacked project cards, and Contact. All words and pictures about Afnan and the
 * projects come from src/data/. The footer is the site's existing one; picture credits are in each case study.
 */
const STATUS: Record<string, string> = { live: "Live", "in-development": "In development", concept: "Concept" };
const names = (picture: ImageAsset) => [...new Set((picture.credits ?? []).map((credit) => credit.author.split(" / ")[0]))].join(", ");
const photoCredit = (pictures: ImageAsset[]) => {
  const authors = [...new Set(pictures.flatMap((picture) => (picture.credits ?? []).map((credit) => credit.author.split(" / ")[0])))];
  return authors.length ? `Photos, CC BY: ${authors.join(", ")}. Titles, licences and sources:` : null;
};

const projectCredit = (credits: ProjectCredit[]) => {
  const kinds = [...new Set(credits.map((credit) => credit.kind ?? "3D model"))].join(" and ");
  const authors = [...new Set(credits.map((credit) => credit.author.split(" / ")[0]))].join(", ");
  return `${kinds}, CC BY: ${authors}`;
};

/**
 * The screens of the Gallery sphere: every wide project picture (cover first), alternating between projects, at most
 * twenty (the brief's sphere holds twenty; the first ten form the intro's circle). The overview's second line is the
 * category and the project's status (the projects carry no year).
 */
function sphereItems(): SphereItem[] {
  const lists = projects.map((project) => {
    const pictures = [project.images.cover, ...project.images.gallery].filter(
      (picture): picture is ImageAsset => Boolean(picture) && (picture as ImageAsset).width > (picture as ImageAsset).height,
    );
    const unique = pictures.filter((picture, i) => pictures.findIndex((other) => other.src === picture.src) === i);
    // credited as a whole (3D models, textures): no picture of it carries its own credit, so every one shows the makers
    const whole = !unique.some((picture) => picture.credits?.length) && project.credits?.length ? projectCredit(project.credits) : null;
    const status = project.status ? STATUS[project.status] : null;
    return unique.map((picture) => ({
      src: picture.src,
      alt: picture.alt,
      width: picture.width,
      height: picture.height,
      title: project.title,
      label: picture.label ?? project.category,
      meta: status ? `${project.category}, ${status}` : project.category,
      description: project.description,
      tags: project.technologies.slice(0, 3),
      href: projectPath(project.slug),
      live: project.links?.live ?? null,
      credit: names(picture) ? `Photo, CC BY: ${names(picture)}` : whole,
    }));
  });
  const all: SphereItem[] = [];
  for (let i = 0; lists.some((list) => i < list.length); i++) for (const list of lists) if (i < list.length) all.push(list[i]);
  return all.slice(0, 20);
}

/** One card per project: two of its pictures on the left, its cover on the right. */
function projectCards(): CreatorProject[] {
  return projects.map((project) => {
    const wide = project.images.gallery.filter((picture) => picture.width > picture.height);
    const cover = project.images.cover ?? wide[0];
    const left = wide.filter((picture) => picture.src !== cover?.src).slice(0, 2);
    while (left.length < 2 && cover) left.push(cover);
    const pictures = [left[0], left[1], cover] as [ImageAsset, ImageAsset, ImageAsset];
    return {
      slug: project.slug,
      title: project.title,
      category: project.category,
      status: project.status ? (STATUS[project.status] ?? null) : null,
      caseStudy: projectPath(project.slug),
      live: project.links?.live ?? null,
      pictures: pictures.map((picture) => ({ src: picture.src, alt: picture.alt })) as CreatorProject["pictures"],
      credit: photoCredit(pictures) ?? (project.credits?.length ? `${projectCredit(project.credits)}. Titles, licences and sources:` : null),
    };
  });
}

export default function Home() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": WEBSITE_ID,
              url: SITE.url,
              name: `${SITE.name}: portfolio`,
              description: profile.siteDescription,
              inLanguage: "en",
              publisher: { "@id": PERSON_ID },
            },
            {
              "@type": "Person",
              "@id": PERSON_ID,
              name: SITE.name,
              url: SITE.url,
              image: absoluteUrl(profile.avatar.src),
              jobTitle: profile.title,
              description: profile.siteDescription,
              sameAs: socialLinks.map((link) => link.url),
              knowsAbout: skillCategories.flatMap((category) => category.skills),
            },
          ],
        }}
      />
      <CreatorMotion>
        <div className="creator-root">
          {/* the opening: the page opens behind red velvet curtains that draw apart */}
          <IntroCurtain />
          <main id="main" tabIndex={-1} className="outline-none">
            <CreatorHero name={profile.brand} line={profile.tagline} />
            <GallerySphere items={sphereItems()} wordmark={profile.brand} left={profile.name} right={profile.title} />
            <CreatorAbout story={profile.story} avatar={{ src: "/images/portrait/rest-1024.webp", width: 1024, height: 1024, alt: "Stylized 3D cartoon portrait of Afnan: dark curly hair and a calm smile" }} />
            <CreatorSkills groups={skillCategories.map((category) => ({ title: category.title, skills: category.skills }))} />
            <CreatorProjects projects={projectCards()} />
            <PreflightCheck />
            <CreatorContact email={contactEmail} />
          </main>
          <Footer />
        </div>
      </CreatorMotion>
    </>
  );
}
