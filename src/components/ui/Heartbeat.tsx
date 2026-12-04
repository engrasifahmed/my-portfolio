/**
 * A single-lead ECG trace with a bright pulse travelling along it.
 * Pure SVG + CSS, so it costs nothing when off-screen.
 */
const BEAT = "h46 l6 -6 l6 6 h14 l5 7 l8 -40 l8 52 l6 -19 h18 l9 -9 l9 9 h48";

export function Heartbeat({ className = "", beats = 6 }: { className?: string; beats?: number }) {
  const d = `M0 30 ${Array.from({ length: beats }, () => BEAT).join(" ")}`;
  const width = beats * 183;
  return (
    <svg aria-hidden viewBox={`0 0 ${width} 60`} preserveAspectRatio="none" className={`h-12 w-full ${className}`}>
      <defs>
        <linearGradient id="ecg-fade" x1="0" x2="1">
          <stop offset="0" stopColor="var(--cyan)" stopOpacity="0" />
          <stop offset="0.15" stopColor="var(--cyan)" stopOpacity="1" />
          <stop offset="0.85" stopColor="var(--emerald)" stopOpacity="1" />
          <stop offset="1" stopColor="var(--emerald)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={d} fill="none" stroke="var(--line-strong)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
      <path
        d={d}
        fill="none"
        stroke="url(#ecg-fade)"
        strokeWidth="1.8"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        pathLength={100}
        strokeDasharray="14 86"
        className="animate-[ecg_3.2s_linear_infinite] motion-reduce:animate-none"
        style={{ filter: "drop-shadow(0 0 4px var(--cyan))" }}
      />
    </svg>
  );
}
