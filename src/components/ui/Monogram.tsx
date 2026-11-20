/** Geometric "AA" monogram — two interlocking chevrons inside a rotated square. */
export function Monogram({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden>
      <rect x="1" y="1" width="38" height="38" rx="10" stroke="var(--line-strong)" strokeWidth="1.5" />
      <path d="M9 29 15.5 11 22 29" stroke="var(--fg)" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M18 29 24.5 11 31 29" stroke="var(--cyan)" strokeWidth="2.25" strokeLinejoin="round" strokeLinecap="round" />
      <path d="M12 23h7M21 23h7" stroke="var(--fg)" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}
