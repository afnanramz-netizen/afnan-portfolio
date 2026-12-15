/**
 * Puts structured data (schema.org, as JSON-LD) into the page so search engines
 * can understand it. The data is always written in our own code, never taken
 * from a visitor, and "<" is escaped so the text can never close the script tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
