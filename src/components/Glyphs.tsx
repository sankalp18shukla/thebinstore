/** Brand glyphs drawn as clean single-weight outlines so they sit with the lucide set. */
type P = { size?: number; className?: string };

export function InstagramGlyph({ size = 18, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden>
      <rect x="3.25" y="3.25" width="17.5" height="17.5" rx="5" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.3" cy="6.7" r="1.05" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function WhatsAppGlyph({ size = 18, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M4.1 19.9l1.1-3.9A8.4 8.4 0 1 1 8.1 18.8l-4 1.1z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M9.2 8.3c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.2.3 0 .5.6 1 1.4 1.8 2.5 2.4.2.1.4.1.5 0l.6-.7c.2-.2.3-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .5-.2 1.2-.8 1.5-.5.3-1.3.5-2.4.1-1.4-.5-2.9-1.5-4-3-1-1.3-1.3-2.4-1.3-3.1 0-.8.4-1.3.6-1.6z"
        fill="currentColor"
      />
    </svg>
  );
}
