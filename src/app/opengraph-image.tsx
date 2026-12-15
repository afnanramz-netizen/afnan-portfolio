import { homeCard, OG_SIZE } from "@/lib/og-cards";

export const alt = "Afnan Ramz: software engineer and creative developer";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpengraphImage() {
  return homeCard();
}
