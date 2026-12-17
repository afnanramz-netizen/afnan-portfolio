"use client";

import { useEffect, useState } from "react";
import { DepthBackdrop } from "@/components/backdrops/DepthBackdrop";
import { HallBackdrop } from "@/components/backdrops/HallBackdrop";
import { useHydrated } from "@/hooks/useHydrated";
import styles from "./backdrops.module.css";

type Option = "a" | "b" | "c";

const OPTIONS: Array<{ id: Option; name: string }> = [
  { id: "a", name: "Clean" },
  { id: "b", name: "3D hall" },
  { id: "c", name: "Hybrid" },
];

/** The option named in the address, as in /background-preview?bg=b. */
function optionInAddress(): Option {
  const asked = new URLSearchParams(window.location.search).get("bg");
  return asked === "b" || asked === "c" ? asked : "a";
}

/**
 * The switch of the background preview page: shows the chosen background behind the page and lets the visitor
 * change it. A = the site as it is (nothing added). B = the real-time hall. C = the CSS depth layers.
 *
 * The choice is written on <html> as data-bg (option C's one rule is in globals.css, section 6h). The hall
 * raises its own flag, data-hall, exactly as it does on the home page.
 */
export function BackgroundLab() {
  const hydrated = useHydrated();
  const [chosen, setChosen] = useState<Option | null>(null);
  const option: Option = chosen ?? (hydrated ? optionInAddress() : "a");

  useEffect(() => {
    document.documentElement.dataset.bg = option;
    return () => {
      delete document.documentElement.dataset.bg;
    };
  }, [option]);

  return (
    <>
      {option === "b" && <HallBackdrop />}
      {option === "c" && <DepthBackdrop />}
      <div role="group" aria-label="Background option" className={styles.switch}>
        <span className={`lx-label ${styles.switchLabel}`}>Background</span>
        {OPTIONS.map(({ id, name }) => (
          <button key={id} type="button" aria-pressed={option === id} onClick={() => setChosen(id)} className={styles.option}>
            {id.toUpperCase()}
            <span className={styles.optionName}>{name}</span>
          </button>
        ))}
      </div>
    </>
  );
}
