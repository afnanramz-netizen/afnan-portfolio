/** LUMI's mark, redrawn from the film's own SVG: a sun rising from a horizon line inside a fine circle ("lumi" = light). */
export function LumiMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" className={className}>
      <circle cx="32" cy="32" r="30" />
      <path d="M20 38a12 12 0 0 1 24 0" />
      <path d="M14 38h36" />
      <path d="M22 44.5h20" opacity="0.55" />
    </svg>
  );
}
