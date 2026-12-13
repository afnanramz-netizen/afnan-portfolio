"use client";

import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import Image from "next/image";
import { useEffect, useMemo, useRef } from "react";
import { ProjectPlaceholder } from "@/components/projects/ProjectPlaceholder";
import { marqueeImages, projects } from "@/data/projects";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { ImageAsset, Project } from "@/types";

/** One picture in the marquee: a real screenshot, or an honest placeholder. */
type Tile =
  | { id: string; kind: "image"; image: ImageAsset; label: string }
  | { id: string; kind: "placeholder"; project: Project };

/** Pictures shown in one group (the group is repeated, so it must outgrow the screen). */
const MIN_TILES_PER_GROUP = 6;

/**
 * Builds the list of tiles from src/data/projects.ts only: every project's
 * screenshots, plus a placeholder for a project that has none yet. Placeholders
 * are spread out between the real pictures.
 */
function buildTiles(): Tile[] {
  const seen = new Set<string>();
  const pictures: Tile[] = [];
  const placeholders: Tile[] = [];

  for (const project of projects) {
    const own = [project.images.cover, ...project.images.gallery].filter(
      (image): image is ImageAsset => Boolean(image),
    );
    if (own.length === 0) {
      placeholders.push({ id: `${project.slug}-placeholder`, kind: "placeholder", project });
      continue;
    }
    for (const image of own) {
      if (seen.has(image.src)) continue;
      seen.add(image.src);
      pictures.push({ id: image.src, kind: "image", image, label: project.title });
    }
  }
  for (const image of marqueeImages) {
    if (seen.has(image.src)) continue;
    seen.add(image.src);
    pictures.push({ id: image.src, kind: "image", image, label: "" });
  }

  const tiles = [...pictures];
  placeholders.forEach((placeholder, order) => {
    const at = Math.floor(((order + 1) * (pictures.length + 1)) / (placeholders.length + 1));
    tiles.splice(at + order, 0, placeholder);
  });
  return tiles;
}

/** Repeats a list until it has at least `min` items. */
function repeatUntil<T>(items: T[], min: number): T[] {
  if (items.length === 0) return items;
  const out = [...items];
  while (out.length < min) out.push(...items);
  return out;
}

/** Keeps a number inside [min, max) by wrapping around. */
function wrap(min: number, max: number, value: number): number {
  const range = max - min;
  return ((((value - min) % range) + range) % range) + min;
}

function MarqueeTile({ tile, decorative }: { tile: Tile; decorative: boolean }) {
  const label = tile.kind === "image" ? tile.label : tile.project.title;
  return (
    <div className="relative aspect-[16/10] w-[clamp(250px,27vw,470px)] shrink-0 overflow-hidden rounded-2xl border border-line bg-surface">
      {tile.kind === "image" ? (
        <Image
          src={tile.image.src}
          alt={decorative ? "" : tile.image.alt}
          width={tile.image.width}
          height={tile.image.height}
          sizes="(min-width: 1024px) 27vw, 250px"
          loading="lazy"
          className="size-full object-cover"
        />
      ) : (
        <ProjectPlaceholder kind={tile.project.placeholder} title={tile.project.title} />
      )}
      {label && (
        <span className="glass absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-foreground">
          {label}
        </span>
      )}
    </div>
  );
}

type MarqueeRowProps = {
  tiles: Tile[];
  /** -1 = drifts left, 1 = drifts right. */
  direction: -1 | 1;
  /** Seconds for one full loop at rest. */
  secondsPerLoop: number;
  /** Starting offset (percent of one group), so the two rows do not line up. */
  startAt?: number;
};

/**
 * One endless row. The row holds two identical groups side by side and slides
 * by exactly one group's width before jumping back, so the loop has no seam.
 * It speeds up while the page is being scrolled, slows down under the pointer,
 * and stops entirely when off screen or when reduced motion is requested.
 */
function MarqueeRow({ tiles, direction, secondsPerLoop, startAt = 0 }: MarqueeRowProps) {
  const reducedMotion = useReducedMotion();
  const rowRef = useRef<HTMLDivElement>(null);
  const visible = useInView(rowRef, { margin: "200px 0px 200px 0px" });
  const visibleRef = useRef(false);
  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  const group = useMemo(() => repeatUntil(tiles, MIN_TILES_PER_GROUP), [tiles]);

  const offset = useMotionValue(-startAt);
  const transform = useTransform(offset, (value) => `translate3d(${value}%, 0, 0)`);

  const { scrollY } = useScroll();
  const scrollSpeed = useSpring(useVelocity(scrollY), { stiffness: 120, damping: 30 });
  const hoverSlowdown = useSpring(1, { stiffness: 60, damping: 18 });

  useAnimationFrame((_, deltaMs) => {
    if (reducedMotion || !visibleRef.current) return;
    const boost = 1 + Math.min(Math.abs(scrollSpeed.get()) / 700, 4);
    const percentPerSecond = (50 / secondsPerLoop) * boost * hoverSlowdown.get();
    offset.set(wrap(-50, 0, offset.get() + direction * percentPerSecond * (deltaMs / 1000)));
  });

  return (
    <div
      ref={rowRef}
      onPointerEnter={() => hoverSlowdown.set(0.12)}
      onPointerLeave={() => hoverSlowdown.set(1)}
      className="mask-fade-x overflow-hidden"
    >
      <motion.div style={{ transform }} className="flex w-max will-change-transform">
        {[false, true].map((decorative) => (
          <div
            key={String(decorative)}
            aria-hidden={decorative || undefined}
            className="flex shrink-0 gap-4 pr-4 md:gap-5 md:pr-5"
          >
            {group.map((tile, index) => (
              <MarqueeTile key={`${tile.id}-${index}`} tile={tile} decorative={decorative} />
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

/**
 * Two rows of project pictures drifting in opposite directions. Everything
 * shown comes from src/data/projects.ts.
 */
export function ProjectMarquee() {
  const tiles = useMemo(() => buildTiles(), []);
  const rowOne = tiles.filter((_, index) => index % 2 === 0);
  const rowTwo = tiles.filter((_, index) => index % 2 === 1);

  return (
    <section aria-label="Project previews" className="relative flex flex-col gap-4 py-12 md:gap-5 md:py-20">
      <MarqueeRow tiles={rowOne} direction={-1} secondsPerLoop={70} />
      <MarqueeRow tiles={rowTwo.length ? rowTwo : rowOne} direction={1} secondsPerLoop={80} startAt={22} />
    </section>
  );
}
