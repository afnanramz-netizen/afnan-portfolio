"use client";

import { useSyncExternalStore } from "react";
import { getActiveSection, subscribeToActiveSection } from "@/lib/active-section";
import type { SectionKey } from "@/lib/scene/moods";

/** The section the visitor is currently in: "home", "about", "skills", "projects" or "contact". */
export function useActiveSection(): SectionKey {
  return useSyncExternalStore(
    subscribeToActiveSection,
    getActiveSection,
    () => "home" as const,
  );
}
