import { CopyEmail } from "@/components/motion/CopyEmail";
import { Button } from "@/components/ui/Button";
import { ScrollLink } from "@/components/ui/ScrollLink";
import { contactEmail, socialLinks } from "@/data/social-links";
import { newsreader } from "@/lib/creator/gallery-fonts";
import { NAV_LINKS, SECTION_IDS } from "@/lib/constants";
import styles from "./FooterLinks.module.css";

/** A short line under each profile's name. A new profile without one just shows its name. */
const HINTS: Record<string, string> = {
  GitHub: "See my code",
  Upwork: "Hire me there",
  Fiverr: "Order a gig",
};

/**
 * The footer's links: the work email as a signature line, a card for each profile in src/data/social-links.ts (add one there and it appears here), then
 * the sections of the page and "Back to top".
 */
export function FooterLinks() {
  return (
    <div className="relative mx-auto mt-10 max-w-[1500px] md:mt-14">
      {contactEmail && (
        <div className={styles.signature}>
          <p className={styles.eyebrow}>Write to me</p>
          <div className={styles.signatureLine}>
            {/* the id is what CopyEmail selects if the browser won't let it copy */}
            <a id="contact-email" href={`mailto:${contactEmail}`} className={`${styles.address} ${newsreader.className}`}>
              {contactEmail.split("@")[0]}
              <span className={styles.at}>@</span>
              {contactEmail.split("@")[1]}
            </a>
            <CopyEmail email={contactEmail} />
          </div>
        </div>
      )}
      {socialLinks.length > 0 && (
        <>
          <p className={styles.eyebrow}>Work with me</p>
          <ul className={styles.cards}>
            {socialLinks.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noopener noreferrer" data-cursor="label" data-cursor-label="OPEN" className={styles.card}>
                  <span className={styles.mark} aria-hidden="true">
                    {link.platform === "github" ? "</>" : link.label.slice(0, 2)}
                  </span>
                  <span className={styles.text}>
                    <span className={styles.name}>{link.label}</span>
                    {HINTS[link.label] && <span className={styles.hint}>{HINTS[link.label]}</span>}
                  </span>
                  <svg viewBox="0 0 16 16" aria-hidden="true" className={styles.arrow} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
                  </svg>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className={styles.bottom}>
        <nav aria-label="Footer">
          <ul className={styles.sections}>
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <ScrollLink to={link.id} className={styles.section}>
                  {link.label}
                </ScrollLink>
              </li>
            ))}
          </ul>
        </nav>
        <Button scrollTo={SECTION_IDS.home} variant="ghost">
          Back to top
        </Button>
      </div>
    </div>
  );
}
