/**
 * The projects that have their own cursor picture: an aircraft for AEROTRACK, a car for AUTOVÉRA, a cable for SONORA.
 * Used on each one's case study (CustomCursor) and over its two buttons on the home page. The pictures and where
 * their tips are live in globals.css and public/images/cursor/.
 */
export const PROJECT_CURSORS: Record<string, "aircraft" | "car" | "cable" | undefined> = {
  aerotrack: "aircraft",
  autovera: "car",
  sonora: "cable",
};
