import Image from "next/image";
import { FadeIn } from "@/components/animations/FadeIn";
import { CaseHero } from "@/components/case-study/CaseHero";
import { AssetCredits, CREDITS_SECTION, CreditsLink } from "@/components/case-study/AssetCredits";
import { CaseIndex } from "@/components/case-study/CaseIndex";
import { CaseSection, GlassPanel } from "@/components/case-study/CaseSection";
import { FilmPlayer } from "@/components/case-study/FilmPlayer";
import { LumiMark } from "@/components/case-study/LumiMark";
import { NextProject } from "@/components/case-study/NextProject";
import { PhotoCredit } from "@/components/case-study/PhotoCredit";
import { ScreenGallery } from "@/components/case-study/ScreenGallery";
import { getPosition } from "@/lib/projects";
import { padNumber } from "@/lib/utils";
import type { Project } from "@/types";
import type { ConceptCaseStudy } from "@/types/case-study";
import { ChallengeList, JourneyFlow, PlanningBlock, SectionJump, TechRoles } from "@/components/case-study/StorySections";

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "challenge", label: "Challenge" },
  { id: "features", label: "Features" },
  { id: "process", label: "Process" },
  { id: "screens", label: "Screens" },
  { id: "film", label: "The film" },
  { id: "design", label: "Design" },
  { id: "tools", label: "Tools" },
  { id: "challenges", label: "Challenges" },
  { id: "outcome", label: "Outcome" },
];

/**
 * The layout for LUMI, an app concept that was designed and filmed but never built as a product. It reads like a
 * travel magazine: serif headings, the screens large, and the brand's own colours. It says what LUMI is not before
 * anything else, and never uses the software template.
 */
export function ConceptCaseStudyView({ project, study }: { project: Project; study: ConceptCaseStudy }) {
  const sections = project.credits?.length ? [...SECTIONS, CREDITS_SECTION] : SECTIONS;
  return (
    <div className="editorial">
      <CaseIndex items={sections} />
      <CaseHero
        project={project}
        study={study}
        position={getPosition(project.slug)}
        jumpTo={{ id: "screens", label: "See the screens" }}
        mark={<LumiMark className="size-16 md:size-20" />}
        coverNote={study.coverNote}
      />
      <SectionJump items={sections} />

      <div className="px-5 sm:px-8 md:px-12 lg:px-16">
        <div className="mx-auto max-w-[1500px]">
          <FadeIn>
            <p
              role="note"
              className="glass max-w-4xl rounded-panel border-l-2 px-6 py-5 text-[15px] leading-relaxed text-secondary"
              style={{ borderLeftColor: "var(--cs-accent)" }}
            >
              <strong className="font-semibold text-foreground">A concept, not a product. </strong>
              {study.honesty}
            </p>
          </FadeIn>

          <CaseSection id="overview" number="01" label="Project overview" title="A trip, designed to be filmed">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="space-y-6 text-lg font-light leading-relaxed text-secondary md:text-xl lg:col-span-7">
                {study.overview.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <FadeIn className="lg:col-span-5">
                <GlassPanel>
                  <p className="text-[12px] font-semibold uppercase tracking-label text-secondary">My role</p>
                  <p className="mt-4 text-[15px] leading-relaxed text-foreground/90">{study.role.summary}</p>
                  <ul className="mt-5 space-y-3">
                    {study.role.points.map((point) => (
                      <li key={point} className="flex gap-3 text-[14px] leading-relaxed text-secondary">
                        <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 rounded-full" style={{ background: "var(--cs-accent)" }} />
                        {point}
                      </li>
                    ))}
                  </ul>
                </GlassPanel>
              </FadeIn>
            </div>
          </CaseSection>

          <CaseSection id="challenge" number="02" label="Problem and goals" title="Make an app feel like a journey">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="space-y-6 text-lg font-light leading-relaxed text-secondary lg:col-span-5">
                {study.challenge.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <ol className="lg:col-span-7">
                {study.objectives.map((goal, i) => (
                  <li key={goal} className="flex gap-6 border-t border-line py-5">
                    <span className="font-semibold tabular-nums" style={{ color: "var(--cs-accent)" }}>
                      {padNumber(i + 1)}
                    </span>
                    <span className="text-[17px] leading-relaxed text-foreground/90">{goal}</span>
                  </li>
                ))}
              </ol>
            </div>
          </CaseSection>

          <CaseSection id="features" number="03" label="Features" title="Six screens, one trip">
            <JourneyFlow steps={[0, 1, 3, 5, 7, 9].map((i) => ({ image: study.screens[i].image, title: study.features[[0, 1, 3, 5, 7, 9].indexOf(i)].title }))} />
            <ol className="grid gap-x-10 md:grid-cols-2 lg:grid-cols-3">
              {study.features.map((feature, i) => (
                <li key={feature.title} className="border-t border-line py-6">
                  <p className="text-[12px] font-semibold tabular-nums text-muted">{padNumber(i + 1)}</p>
                  <h3 className="mt-3 font-serif text-2xl text-foreground">{feature.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-secondary">{feature.text}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 max-w-2xl text-[14px] leading-relaxed text-muted">{study.featuresNote}</p>
          </CaseSection>

          <CaseSection id="process" number="04" label="Research, planning and design process" title="From brief to storyboard">
            <div className="mb-14 md:mb-20">
              <PlanningBlock planning={study.planning} />
            </div>
            <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
              {study.process.map((step, i) => (
                <li key={step.title} className="border-t pt-4" style={{ borderColor: "color-mix(in srgb, var(--cs-accent) 45%, transparent)" }}>
                  <p className="text-[12px] font-semibold uppercase tracking-label text-secondary">
                    {padNumber(i + 1)} · {step.title}
                  </p>
                  <p className="mt-3 text-[14px] leading-relaxed text-secondary">{step.text}</p>
                </li>
              ))}
            </ol>

            <h3 className="mt-16 font-serif text-3xl text-foreground">The storyboard</h3>
            <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-muted">Still frames from the film, one for each of its six scenes.</p>
            <ol className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-2">
              {study.storyboard.map((scene) => (
                <li key={scene.image.src}>
                  <figure>
                    <div className="skeleton overflow-hidden rounded-card border border-line">
                      <Image
                        src={scene.image.src}
                        alt={scene.image.alt}
                        width={scene.image.width}
                        height={scene.image.height}
                        sizes="(min-width: 768px) 46vw, 92vw"
                        className="h-auto w-full"
                      />
                    </div>
                    <figcaption className="mt-4">
                      <p className="text-[14px] text-foreground">
                        <span className="font-semibold tabular-nums" style={{ color: "var(--cs-accent)" }}>
                          {scene.time}
                        </span>{" "}
                        · <span className="font-semibold">{scene.title}</span>
                      </p>
                      <p className="mt-1 text-[14px] leading-relaxed text-secondary">{scene.text}</p>
                      <PhotoCredit credits={scene.image.credits} className="mt-3" />
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ol>
          </CaseSection>

          <CaseSection id="screens" number="05" label="App screens" title="The interfaces, up close">
            <ScreenGallery screens={study.screens} label="LUMI app screens" />
            <p className="mt-10 max-w-3xl text-[13px] leading-relaxed text-muted">
              Rendered from the film&apos;s own screen designs. The prices, dates and names are sample content. Other
              photographs in these pictures are public domain (CC0), by Saumesh Kumar and Xandrium.
            </p>
          </CaseSection>

          <CaseSection id="film" number="06" label="The film" title="Watch the film">
            <FilmPlayer video={study.video} name={project.title} />
            <div className="mt-8 max-w-3xl">
              {project.credits && project.credits.length > 0 && <CreditsLink />}
              <p className="mt-2 text-[12px] leading-relaxed text-muted">Other photographs in the film are public domain (CC0), by Saumesh Kumar and Xandrium.</p>
            </div>
          </CaseSection>

          <CaseSection id="design" number="07" label="Design system and visual direction" title="Ivory, navy and champagne gold">
            {/* an ivory spread, in LUMI's own colours */}
            <div className="rounded-card bg-[#f6f2ea] p-6 text-[#101d2b] md:p-12 lg:rounded-surface">
              <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
                {study.direction.palette.map((swatch) => (
                  <li key={swatch.hex}>
                    <span aria-hidden="true" className="block aspect-[4/3] rounded-panel border border-[#101d2b]/15" style={{ background: swatch.hex }} />
                    <p className="mt-3 text-[13px] font-semibold">{swatch.name}</p>
                    <p className="text-[12px] tabular-nums text-[#101d2b]/75">{swatch.hex}</p>
                    <p className="mt-1 text-[12px] leading-relaxed text-[#101d2b]/75">{swatch.use}</p>
                  </li>
                ))}
              </ul>
              <ul className="mt-10 grid gap-6 border-t border-[#101d2b]/15 pt-8 md:grid-cols-2">
                {study.direction.type.map((face) => (
                  <li key={face.name}>
                    <p className="text-[12px] font-semibold uppercase tracking-label text-[#101d2b]/75">{face.role}</p>
                    <p className="mt-2 text-2xl md:text-3xl">{face.name}</p>
                  </li>
                ))}
              </ul>
              <ul className="mt-10 grid gap-8 border-t border-[#101d2b]/15 pt-8 md:grid-cols-3">
                {study.direction.principles.map((principle) => (
                  <li key={principle.title}>
                    <h3 className="font-serif text-2xl">{principle.title}</h3>
                    <p className="mt-2 text-[14px] leading-relaxed text-[#101d2b]/80">{principle.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </CaseSection>

          <CaseSection id="tools" number="08" label="Technology" title="What it was made with">
            <TechRoles items={study.techRoles} />
          </CaseSection>

          <CaseSection id="challenges" number="09" label="Challenges and solutions" title="What went wrong, and what was done">
            <ChallengeList items={study.challenges} />
          </CaseSection>

          <CaseSection id="outcome" number="10" label="Outcome and deliverables" title="What was delivered">
            <ul className="grid gap-x-10 md:grid-cols-2">
              {study.deliverables.map((item) => (
                <li key={item} className="border-t border-line py-4 text-[16px] leading-relaxed text-foreground/90">
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-2xl text-lg font-light leading-relaxed text-secondary">{study.outcome}</p>
          </CaseSection>

          <AssetCredits number="11" project={project.title} credits={project.credits ?? []} note="Other photographs in the film and screens are public domain (CC0), by Saumesh Kumar and Xandrium." />

          <NextProject current={project.slug} />
        </div>
      </div>
    </div>
  );
}
