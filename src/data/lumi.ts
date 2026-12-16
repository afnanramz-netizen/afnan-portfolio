/**
 * LUMI's pictures and the credits that go with them, kept in one place so the project card, the case study and the
 * footer can never disagree.
 *
 * LUMI is a concept: a fictional travel app designed for a motion film. The screen pictures were rendered from the
 * film's own screen code; the "scene" pictures are still frames of the film.
 *
 * The film on this site is a SILENT copy: its audio rights are not confirmed, so the sound track was removed from the
 * file. Do not replace it with a version with sound until those rights are settled. There is no link to the LUMI
 * repository, which holds the version with sound.
 *
 * The photographs inside the screens are from Wikimedia Commons. CC BY photographs must be credited wherever they are
 * shown: every picture below lists the ones visible in it. Authors and licences were checked against Commons on
 * 2026-12-16. CC0 photographs (Saumesh Kumar, Xandrium) need no credit and are thanked once on the case study.
 */

import { projectImage } from "@/lib/utils";
import type { ImageAsset, ProjectCredit } from "@/types";
import type { FilmVideo } from "@/types/case-study";

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
const ccBy = (version: "2.0" | "3.0" | "4.0") => ({
  license: `CC BY ${version}`,
  licenseUrl: `https://creativecommons.org/licenses/by/${version}/`,
  kind: "Photograph",
  modified: true,
});

const resort: ProjectCredit = {
  ...ccBy("2.0"),
  work: "Maldives resort",
  author: "john mchugh",
  sourceUrl: commons("Maldives_resort.jpg"),
};
const pool: ProjectCredit = {
  ...ccBy("2.0"),
  work: "Private Pool & Cabanas @ Villa Club (8472825947)",
  author: "Prayitno / Thank you for (12 millions +) view from Los Angeles, USA",
  sourceUrl: commons("Private_Pool_%26_Cabanas_@_Villa_Club_(8472825947).jpg"),
};
const santorini: ProjectCredit = {
  ...ccBy("3.0"),
  work: "Oia sunset - panoramio",
  author: "TomasEE",
  sourceUrl: commons("Oia_sunset_-_panoramio.jpg"),
};
const kyoto: ProjectCredit = {
  ...ccBy("4.0"),
  work: "Nio-mon gate Kiyomizu-dera Kyoto Japan by Don Ramey Logan",
  author: "Don Ramey Logan",
  sourceUrl: commons("Nio-mon_gate_Kiyomizu-dera_Kyoto_Japan_by_Don_Ramey_Logan.jpg"),
};
const beach: ProjectCredit = {
  ...ccBy("4.0"),
  work: "Koh Mak (island), Thailand, Sunset on the beach with coconut palms",
  author: "© Vyacheslav Argenberg",
  sourceUrl: commons("Koh_Mak_(island),_Thailand,_Sunset_on_the_beach_with_coconut_palms.jpg"),
};

/** All five CC BY photographs, for the footer's credit lines. */
export const lumiCredits: ProjectCredit[] = [resort, pool, santorini, kyoto, beach];

const picture = (file: string, width: number, height: number, alt: string, credits: ProjectCredit[] = [], label?: string): ImageAsset => ({
  src: projectImage("lumi", file),
  alt,
  width,
  height,
  ...(credits.length > 0 ? { credits } : {}),
  ...(label ? { label } : {}),
});

const screen = (file: string, alt: string, credits?: ProjectCredit[]) => picture(file, 1170, 2532, alt, credits);
const scene = (file: string, alt: string, credits?: ProjectCredit[]) => picture(file, 1600, 900, alt, credits);

export const lumiCover = picture(
  "cover.webp",
  1600,
  1000,
  "Three phones showing LUMI's home, explore and booking screens above the LUMI mark and the line 'The art of getting away'",
  [resort, santorini, kyoto, beach],
  "Closing frame",
);

/** Landscape pictures for the moving strip on the home page: three screens side by side, and one film still. */
export const lumiStrip: ImageAsset[] = [
  picture("strip-01-discover.webp", 1600, 1000, "LUMI's home, explore and destination screens side by side", [santorini, kyoto, beach], "Discover"),
  picture("strip-02-stay.webp", 1600, 1000, "LUMI's hotel, rooms and reservation screens side by side", [resort, pool], "Stay"),
  picture("strip-03-book.webp", 1600, 1000, "LUMI's weather, reservation total and confirmation screens side by side", [resort], "Book"),
  scene("scene-02.webp", "Film frame: 'Every journey, beautifully curated' beside LUMI's home screen", [santorini, kyoto, beach]),
];

export const lumiScreens: { image: ImageAsset; title: string; text: string }[] = [
  {
    image: screen("screen-01-home.webp", "LUMI home screen: a greeting, destination search, a featured Maldives card and popular destinations", [santorini, kyoto, beach]),
    title: "Home",
    text: "A greeting, search, a featured destination and popular places.",
  },
  {
    image: screen("screen-02-explore.webp", "LUMI Explore screen with a search for 'Sunsets', the Beaches filter chosen and destination cards", [santorini]),
    title: "Explore",
    text: "Search and category filters over destination cards with ratings and prices.",
  },
  {
    image: screen("screen-03-explore-results.webp", "LUMI Explore screen with the Cities filter chosen, showing a Kyoto card", [santorini, kyoto]),
    title: "Explore: cities",
    text: "The same list with the Cities filter, down to Kyoto.",
  },
  {
    image: screen("screen-04-destination.webp", "LUMI Maldives screen with a sunset photograph, rating, description and travel highlights"),
    title: "Destination",
    text: "A full-width photograph, a short description and travel highlights.",
  },
  {
    image: screen("screen-05-destination-details.webp", "LUMI Maldives screen scrolled to weather, travel time and a featured hotel", [resort]),
    title: "Weather and hotels",
    text: "Weather, best season, travel time and a featured hotel.",
  },
  {
    image: screen("screen-06-hotel.webp", "LUMI hotel screen for The Azure Retreat with a pool photograph, rating and nightly price", [pool]),
    title: "Hotel",
    text: "A photo carousel, rating, nightly price and free cancellation.",
  },
  {
    image: screen("screen-07-rooms.webp", "LUMI hotel screen showing room categories with sizes and prices, and amenities", [pool]),
    title: "Rooms and amenities",
    text: "Room categories with sizes and prices, then amenities.",
  },
  {
    image: screen("screen-08-booking.webp", "LUMI reservation screen with dates, two guests, the Ocean Suite and a price breakdown", [resort]),
    title: "Reservation",
    text: "Dates, guests and room, with the price broken down.",
  },
  {
    image: screen("screen-09-booking-total.webp", "LUMI reservation screen changed to three guests and the Overwater Villa, total 11,603 euros", [resort]),
    title: "Reservation, changed",
    text: "Another room and a third guest: the total follows.",
  },
  {
    image: screen("screen-10-confirmation.webp", "LUMI confirmation screen reading 'Your escape awaits' with a booking reference and itinerary"),
    title: "Confirmation",
    text: "A booking reference and the travel itinerary.",
  },
];

export const lumiStoryboard: { image: ImageAsset; time: string; title: string; text: string }[] = [
  {
    image: scene("scene-01.webp", "Film frame: the LUMI wordmark over a Maldives sunset"),
    time: "0–5 s",
    title: "Brand intro",
    text: "A slow push into a Maldives sunset as the mark and wordmark appear.",
  },
  {
    image: scene("scene-02.webp", "Film frame: 'Every journey, beautifully curated' beside a phone showing LUMI's home screen", [santorini, kyoto, beach]),
    time: "5–12 s",
    title: "Product reveal",
    text: "The phone turns to the camera and the home screen wakes.",
  },
  {
    image: scene("scene-03.webp", "Film frame: 'Places worth leaving for' beside the Explore screen", [santorini, kyoto]),
    time: "12–20 s",
    title: "Discovery",
    text: "Search, filter and scroll, until a destination opens to fill the screen.",
  },
  {
    image: scene("scene-04.webp", "Film frame: 'Suites chosen with intent' beside the hotel screen", [pool]),
    time: "20–29 s",
    title: "Hotel and booking",
    text: "The hotel opens, then dates, guests, room and a total.",
  },
  {
    image: scene("scene-05.webp", "Film frame: 'Your escape awaits' beside the confirmation screen"),
    time: "29–37 s",
    title: "Confirmation",
    text: "The studio turns navy as the booking is confirmed.",
  },
  {
    image: scene("scene-06.webp", "Film frame: three phones above the LUMI wordmark", [resort, santorini, kyoto, beach]),
    time: "37–45 s",
    title: "Finale",
    text: "Three screens float above the mark and the tagline.",
  },
];

export const lumiFilm: FilmVideo = {
  src: "/video/lumi/lumi-film-silent.mp4",
  poster: lumiStoryboard[0].image,
  specs: "45 s · 1080p web copy · silent: the soundtrack is left off this site.",
  chapters: [
    { seconds: 0, label: "Brand intro" },
    { seconds: 5, label: "Product reveal" },
    { seconds: 12, label: "Discovery" },
    { seconds: 20, label: "Hotel and booking" },
    { seconds: 29, label: "Confirmation" },
    { seconds: 37, label: "Finale" },
  ],
};
