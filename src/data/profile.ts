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
    "I didn’t start out in software engineering. My journey began with aircraft engineering, where I originally dreamed of becoming an aerospace engineer. But somewhere along the way, I found myself becoming more curious about something entirely different — how websites, applications and digital products are built.",
    "What started with watching YouTube tutorials slowly turned into something much bigger. I began experimenting with web development, exploring app development and building things of my own. The more I learned, the more I wanted to create.",
    "Today, I’m a software developer who enjoys bringing ideas to life through code, design and technology. From building applications and working with APIs and databases to exploring 3D and interactive experiences, I enjoy the process of figuring things out and turning concepts into something real.",
    "I’m still learning, still experimenting and still building. And honestly, that’s what I enjoy most about this journey.",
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
