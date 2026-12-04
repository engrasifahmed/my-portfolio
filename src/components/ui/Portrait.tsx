"use client";

import Image from "next/image";
import { useState } from "react";
import { profile } from "@/data/portfolioData";

/**
 * Portrait frame. Drop a photo at `public/images/about.jpg` (see `profile.aboutPortrait`);
 * until then a monogram placeholder is shown.
 */
export function Portrait() {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="relative">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-elevated">
        {!failed ? (
          <Image
            src={profile.aboutPortrait}
            alt={`Portrait of ${profile.name}`}
            fill
            sizes="(min-width: 1024px) 520px, 90vw"
            className="object-cover grayscale-[20%]"
            onError={() => setFailed(true)}
          />
        ) : (
          <div className="bg-dots absolute inset-0 grid place-items-center">
            <div className="text-center">
              <span className="block text-7xl font-semibold tracking-[-0.06em] text-fg/90">{profile.initials}</span>
              <span className="mt-3 block font-mono text-[10px] uppercase tracking-[0.2em] text-subtle">
                /images/about.jpg
              </span>
            </div>
          </div>
        )}
        {/* corner ticks */}
        {["left-3 top-3 border-l border-t", "right-3 top-3 border-r border-t", "bottom-3 left-3 border-b border-l", "bottom-3 right-3 border-b border-r"].map(
          (c) => (
            <span key={c} aria-hidden className={`absolute h-3 w-3 border-cyan/70 ${c}`} />
          ),
        )}
      </div>
      <figcaption className="mt-3 flex items-center justify-between font-mono text-[11px] text-subtle">
        <span>{profile.name}</span>
        <span>{profile.location}</span>
      </figcaption>
    </figure>
  );
}
