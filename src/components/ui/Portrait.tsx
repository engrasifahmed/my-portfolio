"use client";

import { RotateCcw } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { profile } from "@/data/portfolioData";

const corners = [
  "left-3 top-3 border-l border-t",
  "right-3 top-3 border-r border-t",
  "bottom-3 left-3 border-b border-l",
  "bottom-3 right-3 border-b border-r",
];

/**
 * About photo card that flips to reveal a comic on the back.
 * Mouse: flips while hovered. Touch: tap to flip. Keyboard: Enter / Space.
 * With reduced motion the sides swap instantly instead of spinning.
 */
export function Portrait() {
  const [failed, setFailed] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const pointerType = useRef<string>("");

  const onPointerEnter = (e: PointerEvent) => {
    pointerType.current = e.pointerType;
    if (e.pointerType === "mouse") setFlipped(true);
  };
  const onPointerLeave = (e: PointerEvent) => {
    if (e.pointerType === "mouse") setFlipped(false);
  };
  const onPointerDown = (e: PointerEvent) => {
    pointerType.current = e.pointerType;
  };
  const onClick = (e: MouseEvent) => {
    // A mouse already flips on hover, so its click does nothing; touch taps and keys (detail 0) toggle.
    if (e.detail > 0 && pointerType.current === "mouse") return;
    setFlipped((f) => !f);
  };

  return (
    <figure className="relative">
      <button
        type="button"
        aria-pressed={flipped}
        aria-label={flipped ? `Show ${profile.name}'s photo` : `Flip to see the other side of ${profile.name}`}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        onClick={onClick}
        className="group relative block aspect-[4/5] w-full rounded-2xl text-left [perspective:1400px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan"
      >
        <span
          className={`relative block h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d] motion-reduce:transition-none ${
            flipped ? "[transform:rotateY(180deg)]" : ""
          }`}
        >
          {/* Front: the photo */}
          <span className="absolute inset-0 block overflow-hidden rounded-2xl border border-line bg-elevated [backface-visibility:hidden]">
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
              <span className="bg-dots absolute inset-0 grid place-items-center">
                <span className="text-center">
                  <span className="block text-7xl font-semibold tracking-[-0.06em] text-fg/90">{profile.initials}</span>
                  <span className="mt-3 block font-mono text-[10px] uppercase tracking-[0.2em] text-subtle">
                    {profile.aboutPortrait}
                  </span>
                </span>
              </span>
            )}
            {corners.map((c) => (
              <span key={c} aria-hidden className={`absolute h-3 w-3 border-cyan/70 ${c}`} />
            ))}
            {/* flip hint */}
            <span
              aria-hidden
              className="absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur-md transition-opacity group-hover:opacity-0"
            >
              <RotateCcw size={11} />
              <span className="hidden [@media(hover:hover)]:inline">Hover to flip</span>
              <span className="[@media(hover:hover)]:hidden">Tap to flip</span>
            </span>
          </span>

          {/* Back: the comic, square and uncropped, with a caption underneath */}
          <span className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-cyan/40 bg-elevated [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <span className="relative block aspect-square w-full">
              <Image
                src={profile.aboutComic}
                alt={`Comic illustration of ${profile.name}: cheering, coding, eating pizza, napping and hanging out with a cat`}
                fill
                sizes="(min-width: 1024px) 520px, 90vw"
                className="object-cover"
              />
            </span>
            <span className="flex flex-1 flex-col items-center justify-center gap-1 border-t border-line px-4 text-center">
              <span className="text-sm font-semibold text-fg">The other side of Asif 😄</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-subtle">
                <span className="hidden [@media(hover:hover)]:inline">Move away to flip back</span>
                <span className="[@media(hover:hover)]:hidden">Tap to flip back</span>
              </span>
            </span>
          </span>
        </span>
      </button>
      <figcaption className="mt-3 flex items-center justify-between font-mono text-[11px] text-subtle">
        <span>{profile.name}</span>
        <span>{profile.location}</span>
      </figcaption>
    </figure>
  );
}
