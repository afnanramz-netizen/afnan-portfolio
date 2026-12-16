/**
 * ABOUT YOU. Edit this file to change the words about you anywhere on the site.
 *
 * Everything below is written exactly as you gave it. The hero shows the
 * tagline, introduction and availability in capitals where the design calls
 * for it, so write them in normal sentence case here.
 */

import { ASSETS } from "@/lib/constants";
import type { Profile } from "@/types";

export const profile: Profile = {
  name: "Afnan Ramz",
  brand: "AFNAN",

  title: "Creative Developer & Software Engineer",
  tagline: "From aircraft engineering to building the digital world.",
  introduction:
    "I build digital experiences, interactive applications, and creative web products where technology meets design.",
  availability: "Available for creative projects",

  story: [
    "I started my journey in aircraft engineering, with an original dream of becoming an aerospace engineer. But as I explored aircraft maintenance, I realized my interests were taking me somewhere different.",
    "I became curious about how websites and applications are built. I started learning web development through YouTube, experimented with app development, and gradually discovered a new direction in software engineering.",
    "Today, I enjoy turning ideas into digital experiences, combining development, design, APIs, databases, and interactive technologies.",
    "I’m still learning, experimenting, and building — one project at a time.",
  ],

  siteDescription:
    "Afnan Ramz: software engineer and creative developer building digital experiences, interactive apps and 3D web experiences where technology meets design.",

  avatar: {
    // The path is set once in src/lib/constants.ts (ASSETS.avatar).
    src: ASSETS.avatar,
    alt: "Stylized 3D cartoon portrait of Afnan: dark wavy hair, a short beard, a calm smirk and a black hoodie",
  },

  /** The big portrait in the Hero only (the About portrait above is a separate picture). */
  heroAvatar: {
    src: ASSETS.heroAvatar,
    width: ASSETS.heroAvatarWidth,
    height: ASSETS.heroAvatarHeight,
    alt: "Stylized 3D cartoon portrait of Afnan: dark wavy hair, a short beard, a calm smirk and a black hoodie",
  },
};
