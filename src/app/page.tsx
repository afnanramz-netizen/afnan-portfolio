import { CreatorAbout } from "@/components/creator/CreatorAbout";
import { CreatorContact } from "@/components/creator/CreatorContact";
import { CreatorHero } from "@/components/creator/CreatorHero";
import { IntroCurtain } from "@/components/creator/IntroCurtain";
import { CreatorMarquee, type MarqueeTile } from "@/components/creator/CreatorMarquee";
import { CreatorMotion } from "@/components/creator/CreatorMotion";
import { CreatorProjects, type CreatorProject } from "@/components/creator/CreatorProjects";
import { CreatorSkills } from "@/components/creator/CreatorSkills";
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
import type { ImageAsset } from "@/types";

/**
 * The home page, in the "3D Creator" design: hero with the living portrait, two rows of project pictures that slide
 * with the scroll, About, Skills, the stacked project cards, and Contact. All words and pictures about Afnan and the
 * projects come from src/data/. The footer is the site's existing one: it carries the credits that picture licences require.
 */
const STATUS: Record<string, string> = { live: "Live", "in-development": "In development", concept: "Concept" };
const names = (picture: ImageAsset) => [...new Set((picture.credits ?? []).map((credit) => credit.author.split(" / ")[0]))].join(", ");
const photoCredit = (pictures: ImageAsset[]) => {
  const authors = [...new Set(pictures.flatMap((picture) => (picture.credits ?? []).map((credit) => credit.author.split(" / ")[0])))];
  return authors.length ? `Photos, CC BY: ${authors.join(", ")}. Titles and sources in the case study and the footer.` : null;
};

/** Every project picture, alternating between projects, split into the two rows. */
function marqueeRows(): [MarqueeTile[], MarqueeTile[]] {
  const lists = projects.map((project) =>
    [project.images.cover, ...project.images.gallery]
      .filter((picture): picture is ImageAsset => Boolean(picture) && (picture as ImageAsset).width > (picture as ImageAsset).height)
      .map((picture) => ({ src: picture.src, alt: picture.alt, href: projectPath(project.slug), credit: names(picture) ? `Photo, CC BY: ${names(picture)}` : null })),
  );
  const all: MarqueeTile[] = [];
  for (let i = 0; lists.some((list) => i < list.length); i++) for (const list of lists) if (i < list.length) all.push(list[i]);
  const half = Math.ceil(all.length / 2);
  return [all.slice(0, half), all.slice(half)];
}

/** One card per project: two of its pictures on the left, its cover on the right. */
function projectCards(): CreatorProject[] {
  return projects.map((project) => {
    const wide = project.images.gallery.filter((picture) => picture.width > picture.height);
    const cover = project.images.cover ?? wide[0];
    const left = wide.filter((picture) => picture.src !== cover?.src).slice(0, 2);
    while (left.length < 2 && cover) left.push(cover);
    const pictures = [left[0], left[1], cover] as [ImageAsset, ImageAsset, ImageAsset];
    const kinds = [...new Set((project.credits ?? []).map((credit) => credit.kind ?? "3D model"))].join(" and ");
    const authors = [...new Set((project.credits ?? []).map((credit) => credit.author.split(" / ")[0]))].join(", ");
    return {
      slug: project.slug,
      title: project.title,
      category: project.category,
      status: project.status ? (STATUS[project.status] ?? null) : null,
      caseStudy: projectPath(project.slug),
      live: project.links?.live ?? null,
      pictures: pictures.map((picture) => ({ src: picture.src, alt: picture.alt })) as CreatorProject["pictures"],
      credit: photoCredit(pictures) ?? (authors ? `${kinds}, CC BY: ${authors}. Titles and sources in the case study and the footer.` : null),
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
            <CreatorMarquee rows={marqueeRows()} />
            <CreatorAbout story={profile.story.join(" ")} avatar={{ ...profile.heroAvatar }} />
            <CreatorSkills groups={skillCategories.map((category) => ({ title: category.title, skills: category.skills }))} />
            <CreatorProjects projects={projectCards()} />
            <CreatorContact line={profile.availability} email={contactEmail} links={socialLinks.map((link) => ({ label: link.label, url: link.url }))} />
          </main>
          <Footer />
        </div>
      </CreatorMotion>
    </>
  );
}
