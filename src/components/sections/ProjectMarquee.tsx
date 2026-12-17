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
import Link from "next/link";
import { useEffect, useMemo, useRef, useSyncExternalStore, type FocusEvent } from "react";
import { ProjectPlaceholder } from "@/components/projects/ProjectPlaceholder";
import { marqueeImages, projects } from "@/data/projects";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { projectPath } from "@/lib/projects";
import { cn } from "@/lib/utils";
import type { ImageAsset, Project } from "@/types";
import { Tag } from "@/components/ui/Tag";

/** One picture in the marquee: a real screenshot, or an honest placeholder. A click opens its project. */
type Tile =
  | { id: string; kind: "image"; image: ImageAsset; project?: Project }
  | { id: string; kind: "placeholder"; project: Project };

/** Pictures shown in one group (the group is repeated, so it must outgrow the screen). */
const MIN_TILES_PER_GROUP = 6;

/** Every project's pictures from src/data/projects.ts, and a placeholder for a project that has none yet. */
function buildTiles(): Tile[] {
  const seen = new Set<string>();
  const tiles: Tile[] = [];

  for (const project of projects) {
    const own = [project.images.cover, ...project.images.gallery].filter((image): image is ImageAsset => Boolean(image));
    if (own.length === 0) {
      tiles.push({ id: `${project.slug}-placeholder`, kind: "placeholder", project });
      continue;
    }
    for (const image of own) {
      if (seen.has(image.src)) continue;
      seen.add(image.src);
      tiles.push({ id: image.src, kind: "image", image, project });
    }
  }
  for (const image of marqueeImages) {
    if (seen.has(image.src)) continue;
    seen.add(image.src);
    tiles.push({ id: image.src, kind: "image", image });
  }
  return tiles;
}

const slugOf = (tile: Tile) => tile.project?.slug ?? tile.id;

/** Deals the pictures out one project at a time. The same every time, so the server and the first paint agree. */
function interleave(tiles: Tile[]): Tile[] {
  const byProject = new Map<string, Tile[]>();
  for (const tile of tiles) byProject.set(slugOf(tile), [...(byProject.get(slugOf(tile)) ?? []), tile]);
  const queues = [...byProject.values()];
  const out: Tile[] = [];
  for (let turn = 0; out.length < tiles.length; turn++) {
    for (const queue of queues) if (queue[turn]) out.push(queue[turn]);
  }
  return out;
}

/** A random order in which two pictures of the same project do not sit side by side (where that is possible). */
function shuffle(tiles: Tile[]): Tile[] {
  let order: Tile[] = tiles;
  // a few tries, so the two ends also differ where the loop joins up
  for (let attempt = 0; attempt < 30; attempt++) {
    const pool = [...tiles];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    order = [];
    while (pool.length > 0) {
      const previous = order.length > 0 ? slugOf(order[order.length - 1]) : "";
      // a project holding most of what is left has to be placed now, or its pictures end up together
      const crowded = pool.find((tile) => slugOf(tile) !== previous && pool.filter((other) => slugOf(other) === slugOf(tile)).length * 2 >= pool.length);
      const next = crowded ?? pool.find((tile) => slugOf(tile) !== previous) ?? pool[0];
      order.push(...pool.splice(pool.indexOf(next), 1));
    }
    if (slugOf(order[0]) !== slugOf(order[order.length - 1])) break;
  }
  return order;
}

// Each project's pictures are split between the two rows.
const ALL_TILES = buildTiles();
const SPLIT = [ALL_TILES.filter((_, i) => i % 2 === 0), ALL_TILES.filter((_, i) => i % 2 === 1)];
const FIRST_PAINT = SPLIT.map(interleave);

// The random order is drawn once per visit, so it does not change under you when you come Back to this page.
let drawn: Tile[][] | null = null;
const drawOrder = () => (drawn ??= SPLIT.map(shuffle));
const neverChanges = () => () => {};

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

/** The names of the photographers in a picture, for the small line on its tile. */
const photographers = (image: ImageAsset) => image.credits?.map((credit) => credit.author.split(" / ")[0]).join(", ");

function MarqueeTile({ tile, decorative }: { tile: Tile; decorative: boolean }) {
  const { project } = tile;
  const content = (
    <>
      {tile.kind === "image" ? (
        <Image
          src={tile.image.src}
          alt={decorative ? "" : tile.image.alt}
          width={tile.image.width}
          height={tile.image.height}
          sizes="(min-width: 1024px) 27vw, 250px"
          loading="lazy"
          draggable={false}
          className="size-full object-cover transition-transform duration-700 ease-out group-hover/tile:scale-[1.04]"
        />
      ) : (
        <ProjectPlaceholder kind={tile.project.placeholder} title={tile.project.title} />
      )}
      {project && (
        <Tag tone="foreground" className="absolute left-3 top-3 bg-background/85">
          {project.title}
        </Tag>
      )}
      {tile.kind === "image" && tile.image.credits && (
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/70 to-transparent px-3 pb-2 pt-5 text-[12px] leading-snug text-white/90">
          Photos CC BY: {photographers(tile.image)}
        </span>
      )}
    </>
  );
  const frame = "group/tile relative block aspect-[16/10] w-[clamp(250px,27vw,470px)] shrink-0 overflow-hidden rounded-panel border border-line bg-surface";

  if (!project) return <div className={frame}>{content}</div>;
  return (
    <Link
      href={projectPath(project.slug)}
      transitionTypes={["nav-forward"]}
      // the second copy of the row is for the seamless loop only: clickable, but not a second stop for the keyboard
      tabIndex={decorative ? -1 : undefined}
      draggable={false}
      aria-label={`Open the ${project.title} case study. ${tile.kind === "image" ? tile.image.alt : ""}`.trim()}
      data-cursor="label"
      data-cursor-label="VIEW"
      className={cn(frame, "transition-[border-color] duration-300 hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-focus")}
    >
      {content}
    </Link>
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
 * It speeds up while the page is being scrolled, comes to rest under the pointer
 * or the keyboard so a picture can be chosen, and stops entirely when off screen
 * or when reduced motion is requested (the row can then be scrolled by hand).
 */
function MarqueeRow({ tiles, direction, secondsPerLoop, startAt = 0 }: MarqueeRowProps) {
  const reducedMotion = useReducedMotion();
  const rowRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const held = useRef(false);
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
    if (reducedMotion || held.current || !visibleRef.current) return;
    const boost = 1 + Math.min(Math.abs(scrollSpeed.get()) / 700, 4);
    const percentPerSecond = (50 / secondsPerLoop) * boost * hoverSlowdown.get();
    offset.set(wrap(-50, 0, offset.get() + direction * percentPerSecond * (deltaMs / 1000)));
  });

  // Keyboard users: hold the row still and slide the chosen picture into view.
  function onFocus(event: FocusEvent<HTMLDivElement>) {
    const row = rowRef.current;
    const track = trackRef.current;
    if (reducedMotion || !row || !track || !event.target.matches(":focus-visible")) return;
    held.current = true;
    row.scrollLeft = 0;
    const left = event.target.getBoundingClientRect().left - track.getBoundingClientRect().left - row.clientWidth * 0.12;
    // held inside the first group: wrapping round here would carry the focused picture itself off the screen
    offset.set(Math.max(-49.9, Math.min(0, (-left / track.scrollWidth) * 100)));
  }

  return (
    <div
      ref={rowRef}
      onPointerEnter={() => hoverSlowdown.set(0)}
      onPointerLeave={() => hoverSlowdown.set(1)}
      onFocus={onFocus}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) held.current = false;
      }}
      // the browser may scroll a clipped box to reach a focused link, which would break the loop
      onScroll={(event) => {
        if (!reducedMotion) event.currentTarget.scrollLeft = 0;
      }}
      className={cn("mask-fade-x", reducedMotion ? "overflow-x-auto" : "overflow-hidden")}
    >
      <motion.div ref={trackRef} style={reducedMotion ? undefined : { transform }} className="flex w-max will-change-transform">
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
 * Two rows of project pictures drifting in opposite directions, in a random
 * order on each visit. Each picture opens its project's case study. Everything
 * shown comes from src/data/projects.ts.
 */
export function ProjectMarquee() {
  const [rowOne, rowTwo] = useSyncExternalStore(neverChanges, drawOrder, () => FIRST_PAINT);

  return (
    <section aria-label="Project previews" className="relative flex flex-col gap-4 py-12 md:gap-5 md:py-20">
      <MarqueeRow tiles={rowOne} direction={-1} secondsPerLoop={70} />
      <MarqueeRow tiles={rowTwo.length ? rowTwo : rowOne} direction={1} secondsPerLoop={80} startAt={22} />
    </section>
  );
}
