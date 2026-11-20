import { useId, type ReactNode } from "react";

interface CircleBadgeProps {
  label: string;
  href: string;
  icon: ReactNode;
  external?: boolean;
}

/** Round link with its label repeated around a slowly spinning ring. */
export function CircleBadge({ label, href, icon, external = true }: CircleBadgeProps) {
  const id = useId().replace(/:/g, "");
  const unit = `${label.toUpperCase()} · `;
  const ring = unit.repeat(Math.max(2, Math.round(30 / unit.length)));

  return (
    <a
      href={href}
      {...(external && { target: "_blank", rel: "noreferrer" })}
      aria-label={label}
      className="group relative grid h-20 w-20 place-items-center text-muted transition-colors hover:text-fg"
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-spin-slow group-hover:[animation-duration:5s]" aria-hidden>
        <defs>
          <path id={`c-${id}`} d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text className="fill-current font-mono text-[9px] tracking-[0.18em]">
          <textPath href={`#c-${id}`} textLength={238} lengthAdjust="spacing">
            {ring}
          </textPath>
        </text>
      </svg>
      <span className="grid h-10 w-10 place-items-center rounded-full border border-line bg-card transition-colors group-hover:border-cyan/60 group-hover:text-cyan">
        {icon}
      </span>
    </a>
  );
}
