import Image from "next/image";
import { FadeIn } from "@/components/animations/FadeIn";
import { PhotoCredit } from "@/components/case-study/PhotoCredit";
import { cn, padNumber } from "@/lib/utils";
import type { ImageAsset, ProjectCredit } from "@/types";
import type { Challenge, DesignSystem, Planning, Signature, Spotlight, TechRole } from "@/types/case-study";

/**
 * The storytelling blocks shared by every case study (Stage 6.8): planning, a project's own design system,
 * what each technology does, challenges with their fixes, and one diagram that belongs to a single project.
 * None of them needs JavaScript in the browser. All words and figures come from src/data.
 */

const LABEL = "text-[12px] font-semibold uppercase tracking-label";
const ACCENT = { color: "var(--cs-accent)" } as const;

/** Where a statement comes from, shown small under it. */
function OnRecord({ children }: { children: string }) {
  return (
    <p className="mt-3 text-[12px] leading-relaxed text-muted">
      <span className="font-semibold uppercase tracking-label">On record</span> · {children}
    </p>
  );
}

/** A plain list of links to the sections of a long page, for screens too narrow for the side index. */
export function SectionJump({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav aria-label="On this page" className="px-5 pb-6 sm:px-8 md:px-12 lg:px-16 2xl:hidden">
      <div className="mx-auto max-w-[1500px]">
        <p className={cn(LABEL, "text-muted")}>On this page</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {items.map((item, i) => (
            <li key={item.id}>
              <a href={`#${item.id}`} className="glass inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[12px] font-semibold text-secondary transition-colors hover:text-foreground">
                <span aria-hidden="true" className="tabular-nums" style={ACCENT}>
                  {padNumber(i + 1)}
                </span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

/** Research and planning: what was written down, and, said plainly, what was not done. */
export function PlanningBlock({ planning }: { planning: Planning }) {
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-5">
        <p className="text-lg font-light leading-relaxed text-secondary md:text-xl">{planning.summary}</p>
        <p role="note" className="mt-8 border-l-2 pl-5 text-[14.5px] leading-relaxed text-secondary" style={{ borderColor: "var(--cs-accent)" }}>
          <strong className="font-semibold text-foreground">Not done. </strong>
          {planning.notDone}
        </p>
      </div>
      <ol className="lg:col-span-7">
        {planning.items.map((item, i) => (
          <li key={item.title} className="grid grid-cols-[2.25rem_1fr] gap-x-4 border-t border-line py-6 first:border-t-0 first:pt-0">
            <span aria-hidden="true" className="pt-1 text-[12px] font-semibold tabular-nums" style={ACCENT}>
              {padNumber(i + 1)}
            </span>
            <div>
              <h3 className="text-[17px] font-semibold tracking-tight text-foreground">{item.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-secondary">{item.text}</p>
              <OnRecord>{item.record}</OnRecord>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A software project's own colours and typefaces. */
export function DesignSystemBlock({ system }: { system: DesignSystem }) {
  return (
    <div>
      <p className="max-w-3xl text-lg font-light leading-relaxed text-secondary md:text-xl">{system.note}</p>
      <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-16">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:col-span-8 xl:grid-cols-4" aria-label="Colours">
          {system.palette.map((tone) => (
            <li key={tone.name} className="overflow-hidden rounded-panel border border-line bg-white/[0.02]">
              <span aria-hidden="true" className="block h-20 border-b border-line" style={{ background: tone.hex }} />
              <div className="p-4">
                <p className="text-[14px] font-semibold text-foreground">{tone.name}</p>
                <p className="mt-1 font-mono text-[12px] uppercase text-secondary">{tone.hex}</p>
                <p className="mt-2 text-[12.5px] leading-snug text-muted">{tone.use}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="lg:col-span-4">
          <h3 className={cn(LABEL, "text-secondary")}>Typefaces</h3>
          <ul className="mt-5">
            {system.type.map((face) => (
              <li key={face.name} className="border-t border-line py-4">
                <p className="text-[17px] font-semibold tracking-tight text-foreground">{face.name}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-secondary">{face.role}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Each technology with the job it actually does in this project. */
export function TechRoles({ items }: { items: TechRole[] }) {
  return (
    <dl className="grid gap-x-12 lg:grid-cols-2">
      {items.map((item) => (
        <div key={item.name} className="grid gap-1 border-t border-line py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
          <dt className="text-[15px] font-semibold text-foreground">{item.name}</dt>
          <dd className="text-[15px] leading-relaxed text-secondary">{item.role}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Problems met while building, each with what was done and the record that supports it. */
export function ChallengeList({ items }: { items: Challenge[] }) {
  return (
    <ol className="space-y-5">
      {items.map((item, i) => (
        <li key={item.problem}>
          <FadeIn>
            <article className="glass grid gap-5 rounded-card p-6 md:grid-cols-[2.5rem_1fr_1fr] md:gap-10 md:p-8">
              <p aria-hidden="true" className="text-[12px] font-semibold tabular-nums" style={ACCENT}>
                {padNumber(i + 1)}
              </p>
              <div>
                <p className={cn(LABEL, "text-secondary")}>The problem</p>
                <h3 className="mt-3 text-[18px] font-semibold leading-snug tracking-tight text-foreground">{item.problem}</h3>
              </div>
              <div>
                <p className={cn(LABEL, "text-secondary")}>What was done</p>
                <p className="mt-3 text-[15.5px] leading-relaxed text-secondary">{item.solution}</p>
                <OnRecord>{item.record}</OnRecord>
              </div>
            </article>
          </FadeIn>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
/* One diagram per project                                             */
/* ------------------------------------------------------------------ */

type DataPath = Extract<Signature, { kind: "data-path" }>;
type Weights = Extract<Signature, { kind: "weights" }>;
type Timeline = Extract<Signature, { kind: "timeline" }>;

/** AeroTrack: the route a request takes, from the browser to OpenSky. */
function DataPathDiagram({ signature }: { signature: DataPath }) {
  return (
    <ol className="grid gap-4 lg:grid-cols-[1fr_1fr_1fr_0.78fr] lg:gap-0">
      {signature.steps.map((step, i) => (
        <li key={step.name} className={cn("relative", i < signature.steps.length - 1 && "lg:pr-9")}>
          <div className="glass h-full rounded-panel p-5">
            <p aria-hidden="true" className="text-[12px] font-semibold tabular-nums" style={ACCENT}>
              {padNumber(i + 1)}
            </p>
            <h4 className="mt-2 text-[17px] font-semibold tracking-tight text-foreground">{step.name}</h4>
            <p className="mt-1 break-words font-mono text-[12px] leading-snug text-muted">{step.where}</p>
            <ul className="mt-4 space-y-2">
              {step.points.map((point) => (
                <li key={point} className="flex gap-2.5 text-[13.5px] leading-snug text-secondary">
                  <span aria-hidden="true" className="mt-[0.5em] size-1 shrink-0 rounded-full" style={{ background: "var(--cs-accent)" }} />
                  {point}
                </li>
              ))}
            </ul>
          </div>
          {i < signature.steps.length - 1 && (
            <svg viewBox="0 0 16 16" aria-hidden="true" className="absolute right-2.5 top-1/2 hidden size-4 -translate-y-1/2 lg:block" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={ACCENT}>
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          )}
        </li>
      ))}
    </ol>
  );
}

/** AUTOVÉRA: each 3D model's download size before and after the web workflow, drawn to one scale. */
function WeightChart({ signature }: { signature: Weights }) {
  const max = Math.max(...signature.rows.map((row) => row.before));
  return (
    <div>
      <ul className="space-y-7">
        {signature.rows.map((row) => (
          <li key={row.name} className="grid gap-3 md:grid-cols-[15rem_1fr] md:items-center md:gap-8">
            <p className="text-[15px] font-semibold text-foreground">{row.name}</p>
            <div className="space-y-2">
              <div className="flex items-center gap-4">
                <div className="min-w-0 flex-1">
                  <span aria-hidden="true" className="block h-2.5 rounded-full bg-white/25" style={{ width: `${(row.before / max) * 100}%`, minWidth: 4 }} />
                </div>
                <span className="w-20 shrink-0 text-right text-[13px] tabular-nums text-secondary">{row.before} MB</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="min-w-0 flex-1">
                  <span aria-hidden="true" className="block h-2.5 rounded-full" style={{ width: `${(row.after / max) * 100}%`, minWidth: 4, background: "var(--cs-accent)" }} />
                </div>
                <span className="w-20 shrink-0 text-right text-[13px] font-semibold tabular-nums text-foreground">{row.after} MB</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-muted">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="block h-2 w-6 rounded-full bg-white/25" /> Original download
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden="true" className="block h-2 w-6 rounded-full" style={{ background: "var(--cs-accent)" }} /> Web-ready file
        </span>
      </p>
    </div>
  );
}

/** SONORA: the build, phase by phase, in the words of its own progress table. */
function PhaseTimeline({ signature }: { signature: Timeline }) {
  return (
    <ol className="relative border-l border-line-strong pl-6 md:pl-10">
      {signature.rows.map((row) => (
        <li key={row.label} className="relative pb-8 last:pb-0">
          <span aria-hidden="true" className="absolute top-1.5 size-2 rounded-full -left-[calc(1.5rem+4.5px)] md:-left-[calc(2.5rem+4.5px)]" style={{ background: "var(--cs-accent)" }} />
          <div className="grid gap-1.5 md:grid-cols-[8rem_1fr_13rem] md:gap-8">
            <p className={cn(LABEL, "pt-0.5 text-muted")}>{row.label}</p>
            <div>
              <h4 className="text-[17px] font-semibold tracking-tight text-foreground">{row.title}</h4>
              {row.text && <p className="mt-1.5 text-[14.5px] leading-relaxed text-secondary">{row.text}</p>}
            </div>
            <p className="text-[13px] leading-relaxed text-secondary md:text-right">{row.status}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function SignatureBlock({ signature }: { signature: Signature }) {
  return (
    <figure className="mb-14 md:mb-20">
      <figcaption className="mb-8 max-w-3xl">
        <h3 className="text-2xl font-semibold tracking-tight text-foreground">{signature.title}</h3>
        <p className="mt-3 text-[14.5px] leading-relaxed text-secondary">{signature.note}</p>
      </figcaption>
      {signature.kind === "data-path" && <DataPathDiagram signature={signature} />}
      {signature.kind === "weights" && <WeightChart signature={signature} />}
      {signature.kind === "timeline" && <PhaseTimeline signature={signature} />}
    </figure>
  );
}

/** ORBIT: the film's scenes as one bar, each block as wide as the scene is long. */
export function SceneBar({ chapters, total }: { chapters: { seconds: number; label: string }[]; total: number }) {
  const length = (i: number) => (chapters[i + 1]?.seconds ?? total) - chapters[i].seconds;
  return (
    <figure className="mb-12 md:mb-16">
      <div role="img" aria-label={`The film's ${chapters.length} scenes drawn to scale over ${total} seconds`} className="flex h-14 gap-[3px] overflow-hidden rounded-panel">
        {chapters.map((chapter, i) => (
          <div
            key={chapter.seconds}
            className="grid min-w-0 place-items-center text-[12px] font-semibold tabular-nums text-foreground"
            style={{ flexGrow: length(i), flexBasis: 0, background: `color-mix(in srgb, var(--cs-accent) ${18 + i * 4}%, transparent)` }}
          >
            {padNumber(i + 1)}
          </div>
        ))}
      </div>
      <ol className="mt-3 hidden gap-[3px] md:flex" aria-hidden="true">
        {chapters.map((chapter, i) => (
          <li key={chapter.seconds} className="min-w-0 text-[12px] leading-snug text-muted" style={{ flexGrow: length(i), flexBasis: 0 }}>
            <span className="block truncate text-secondary">{chapter.label}</span>
            {length(i)} s
          </li>
        ))}
      </ol>
      <figcaption className="mt-4 text-[13px] leading-relaxed text-muted">
        One block per scene, drawn to scale: {total} seconds, {chapters.length} scenes, {chapters.length - 1} transitions.
      </figcaption>
    </figure>
  );
}

/** LUMI: the one journey the film follows, screen by screen. */
export function JourneyFlow({ steps }: { steps: { image: ImageAsset; title: string }[] }) {
  const credits = [...new Map(steps.flatMap((step) => step.image.credits ?? []).map((credit): [string, ProjectCredit] => [credit.work, credit])).values()];
  return (
    <figure className="mb-14 md:mb-20">
      <ol className="grid grid-cols-3 gap-x-4 gap-y-8 md:grid-cols-6 md:gap-x-6">
        {steps.map((step, i) => (
          <li key={step.title}>
            <div className="skeleton relative aspect-[390/844] overflow-hidden rounded-[1.1rem] border border-line-strong">
              <Image src={step.image.src} alt="" width={step.image.width} height={step.image.height} sizes="(min-width: 768px) 14vw, 30vw" className="size-full object-cover" />
            </div>
            <p className="mt-3 text-[12px] font-semibold tabular-nums" style={ACCENT}>
              {padNumber(i + 1)}
            </p>
            <p className="text-[14px] font-semibold leading-snug text-foreground">{step.title}</p>
          </li>
        ))}
      </ol>
      <figcaption className="mt-5 text-[13px] leading-relaxed text-muted">The single scripted journey the film follows, in order.</figcaption>
      <PhotoCredit credits={credits} className="mt-3" />
    </figure>
  );
}

/** Key features of a software project, each shown large with its own screenshot. Three layouts, one per project. */
export function Spotlights({ items, variant, name }: { items: Spotlight[]; variant: "console" | "lookbook" | "stage"; name: string }) {
  return (
    <ul className={cn("mb-16 md:mb-24", variant === "lookbook" ? "space-y-16 md:space-y-28" : "space-y-12 md:space-y-16")}>
      {items.map((item, i) => {
        const flip = variant === "lookbook" && i % 2 === 1;
        return (
          <li key={item.title}>
            <FadeIn>
              <figure className="grid items-center gap-6 lg:grid-cols-12 lg:gap-12">
                <div
                  className={cn(
                    "overflow-hidden border border-line bg-white/[0.02]",
                    variant === "console" && "rounded-panel lg:col-span-8",
                    variant === "lookbook" && "rounded-card lg:col-span-8",
                    variant === "stage" && "rounded-surface lg:col-span-12",
                    flip && "lg:order-2",
                  )}
                >
                  {variant === "console" && (
                    <div aria-hidden="true" className="flex items-center justify-between border-b border-line px-4 py-2.5 font-mono text-[12px] uppercase tracking-[0.14em] text-muted">
                      <span style={ACCENT}>
                        {padNumber(i + 1)} / {padNumber(items.length)}
                      </span>
                      <span>{name}</span>
                    </div>
                  )}
                  <Image src={item.image.src} alt={item.image.alt} width={item.image.width} height={item.image.height} sizes={variant === "stage" ? "(min-width: 1600px) 1500px, 92vw" : "(min-width: 1024px) 62vw, 92vw"} className="h-auto w-full" />
                </div>
                <figcaption className={cn("lg:col-span-4", variant === "stage" && "lg:col-span-7", flip && "lg:order-1")}>
                  <p className={LABEL} style={ACCENT}>
                    {variant === "lookbook" ? "Plate" : "Feature"} {padNumber(i + 1)}
                  </p>
                  <h3 className={cn("mt-3 tracking-tight text-foreground", variant === "lookbook" ? "text-[clamp(1.6rem,2.6vw,2.4rem)] font-light leading-[1.1]" : "text-2xl font-semibold")}>{item.title}</h3>
                  <p className="mt-3 text-[15.5px] leading-relaxed text-secondary">{item.text}</p>
                  <PhotoCredit credits={item.image.credits} className="mt-4" />
                  {item.credits && item.credits.length > 0 && (
                    <ul className="mt-4 space-y-1 break-words text-[12px] leading-relaxed text-muted" aria-label="3D model credits for this picture">
                      {item.credits.map((credit) => (
                        <li key={credit.work}>
                          3D model “{credit.work}” by {credit.author},{" "}
                          <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2 hover:text-secondary">
                            {credit.license}
                          </a>
                          ,{" "}
                          <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-2 hover:text-secondary">
                            source<span className="sr-only"> of {credit.work}</span>
                          </a>
                          {credit.modified ? " (modified)" : ""}
                        </li>
                      ))}
                    </ul>
                  )}
                </figcaption>
              </figure>
            </FadeIn>
          </li>
        );
      })}
    </ul>
  );
}
