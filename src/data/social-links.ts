/**
 * HOW PEOPLE CONTACT YOU. Edit this file to change the email and social links.
 *
 * This site is public, so everything here is visible to every visitor. The
 * email and GitHub link below were added on 2026-12-13 with the owner's explicit
 * approval. The contact section shows an item only when it has a value, so
 * clearing one hides it again.
 */

import type { SocialLink } from "@/types";

/** The address visitors write to (used by the Contact Me button and the line under it). */
export const contactEmail = "work@afnanramz.com";

/** One entry per profile. Each gets a card in the footer. */
export const socialLinks: SocialLink[] = [
  { platform: "github", label: "GitHub", url: "https://github.com/afnanramz-netizen" },
  { platform: "other", label: "Upwork", url: "https://www.upwork.com/freelancers/~01a565d400f7bd9f96" },
  { platform: "other", label: "Fiverr", url: "https://www.fiverr.com/afnan_359" },
];
