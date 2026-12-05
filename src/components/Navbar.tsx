"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowDown, Briefcase, FlaskConical, LayoutGrid, Mail, Menu, User, X, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { navLinks, profile } from "@/data/portfolioData";
import { Monogram } from "./ui/Monogram";
import { ThemeToggle } from "./ThemeToggle";

const icons: Record<string, LucideIcon> = {
  "#research": FlaskConical,
  "#projects": LayoutGrid,
  "#about": User,
  "#experience": Briefcase,
  "#contact": Mail,
};

/** Tracks which section currently crosses the upper-middle of the viewport. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const onTop = () => window.scrollY < window.innerHeight * 0.5 && setActive(null);
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, [ids]);
  return active;
}

const sectionIds = navLinks.map((l) => l.href.slice(1));

export function Navbar() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const active = useActiveSection(sectionIds);
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 40));

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        aria-hidden
        className={`absolute inset-0 -z-10 border-b border-line/70 bg-bg/85 backdrop-blur-xl transition-opacity duration-300 ${
          scrolled ? "opacity-100" : "opacity-0"
        }`}
      />
      <nav aria-label="Primary" className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" className="flex shrink-0 items-center gap-3" aria-label={`${profile.name} — back to top`}>
          <Monogram size={34} />
          <span className="hidden text-sm font-semibold tracking-tight text-fg sm:inline">{profile.name}</span>
        </a>

        {/* Floating pill */}
        <ul className="hidden items-center gap-0.5 rounded-full border border-line bg-elevated/80 p-1 backdrop-blur-xl light:shadow-sm md:flex">
          {navLinks.map((l) => {
            const Icon = icons[l.href] ?? LayoutGrid;
            const isActive = active === l.href.slice(1);
            return (
              <li key={l.href} className="relative">
                <a
                  href={l.href}
                  aria-current={isActive ? "location" : undefined}
                  title={l.label}
                  className={`relative z-10 flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] transition-colors ${
                    isActive ? "text-fg" : "text-muted hover:text-fg"
                  }`}
                >
                  <Icon size={15} className={isActive ? "text-cyan" : undefined} aria-hidden />
                  <span className="hidden lg:inline">{l.label}</span>
                  <span className="sr-only lg:hidden">{l.label}</span>
                </a>
                {isActive && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-full bg-card-hover"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  >
                    <span className="absolute -top-1 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-cyan shadow-[0_0_10px_var(--cyan)]" />
                  </motion.span>
                )}
              </li>
            );
          })}
        </ul>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <a
            href={profile.resumeUrl}
            download="Asif_Ahmed_CV.pdf"
            target="_blank"
            rel="noreferrer"
            className="group hidden items-center gap-1.5 rounded-full bg-cyan px-4 py-2 text-sm font-semibold text-accent-ink shadow-[0_0_24px_-6px_var(--cyan)] transition-transform hover:-translate-y-0.5 sm:inline-flex"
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
            className="grid h-9 w-9 place-items-center rounded-full border border-line bg-bg/60 text-muted backdrop-blur hover:text-fg md:hidden"
          >
            {open ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mx-4 rounded-2xl border border-line bg-bg/95 p-2 backdrop-blur-xl md:hidden"
          >
            <ul>
              {navLinks.map((l) => {
                const Icon = icons[l.href] ?? LayoutGrid;
                return (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-4 py-3 text-base text-fg hover:bg-card-hover"
                    >
                      <Icon size={16} className="text-cyan" aria-hidden />
                      {l.label}
                    </a>
                  </li>
                );
              })}
              <li className="p-2">
                <a
                  href={profile.resumeUrl}
                  download="Asif_Ahmed_CV.pdf"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-full bg-cyan px-4 py-2.5 text-sm font-semibold text-accent-ink"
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
