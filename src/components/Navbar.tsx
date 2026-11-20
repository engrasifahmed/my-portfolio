"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowDown, Menu, X } from "lucide-react";
import { useState } from "react";
import { navLinks, profile } from "@/data/portfolioData";
import { Monogram } from "./ui/Monogram";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 16));

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? "border-b border-line bg-bg/80 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a href="#top" className="flex items-center gap-3" aria-label={`${profile.name} — back to top`}>
          <Monogram size={32} />
          <span className="text-sm font-semibold tracking-tight text-fg">{profile.name}</span>
        </a>

        <div className="flex items-center gap-1">
          <ul className="mr-2 hidden items-center md:flex">
            {navLinks.map((l, i) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="group rounded-md px-3 py-2 text-sm text-muted transition-colors hover:text-fg"
                >
                  <span className="mr-1 font-mono text-[10px] text-subtle group-hover:text-cyan">0{i + 1}</span>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <ThemeToggle />
          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="group ml-1 hidden items-center gap-1.5 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition-opacity hover:opacity-85 sm:inline-flex"
          >
            Resume
            <ArrowDown size={14} className="transition-transform group-hover:translate-y-0.5" />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="ml-1 grid h-9 w-9 place-items-center rounded-full border border-line text-muted hover:text-fg md:hidden"
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-line md:hidden"
          >
            <ul className="px-4 py-3">
              {navLinks.map((l, i) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline gap-3 border-b border-line py-3 text-base text-fg last:border-0"
                  >
                    <span className="font-mono text-[11px] text-cyan">0{i + 1}</span>
                    {l.label}
                  </a>
                </li>
              ))}
              <li className="pt-3">
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg"
                >
                  Resume <ArrowDown size={14} />
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
