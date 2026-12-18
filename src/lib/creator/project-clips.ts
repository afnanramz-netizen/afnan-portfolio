/**
 * Short silent clips that take the place of the big picture on each project card (Afnan, 2026-12-18). Kept apart from
 * data/projects.ts, which is a protected file. AEROTRACK, AUTOVÉRA and SONORA are recordings of their live sites;
 * ORBIT and LUMI are cuts from their own films (LUMI's from the silent copy). How they were made:
 * luxury-3d/frontend-restart/clips/README.md.
 */
export type ProjectClip = { src: string; poster: string; label: string };

export const PROJECT_CLIPS: Record<string, ProjectClip> = {
  aerotrack: { src: "/video/projects/aerotrack-clip.mp4", poster: "/images/clips/aerotrack-poster.jpg", label: "AEROTRACK in use: the globe of live flights turning and zooming in" },
  autovera: { src: "/video/projects/autovera-clip.mp4", poster: "/images/clips/autovera-poster.jpg", label: "AUTOVÉRA: the Beyond the Drive opening, then the featured cars" },
  sonora: { src: "/video/projects/sonora-clip.mp4", poster: "/images/clips/sonora-poster.jpg", label: "SONORA: a scroll through its 3D world of rooms, discovery, friends and library" },
  orbit: { src: "/video/projects/orbit-clip.mp4", poster: "/images/clips/orbit-poster.jpg", label: "ORBIT film excerpt: Jupiter, Saturn, Mars and Earth in the Eight worlds view" },
  lumi: { src: "/video/projects/lumi-clip.mp4", poster: "/images/clips/lumi-poster.jpg", label: "LUMI film excerpt: the app's phone screens, from curated journeys to places worth leaving for" },
};
