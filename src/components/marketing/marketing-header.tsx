"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { fadeIn } from "@/lib/utils/motion";

export function MarketingHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="w-full border-b border-outline-variant bg-surface sticky top-0 z-30">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-3.5 sm:py-4 flex items-center justify-between gap-4 sm:gap-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="text-primary shrink-0"
          >
            <circle
              cx="14"
              cy="14"
              r="12"
              stroke="currentColor"
              strokeWidth="1.75"
            />
            <path
              d="M14 6.5L17.2 14L14 21.5L10.8 14L14 6.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle cx="14" cy="14" r="1.5" fill="currentColor" />
          </svg>
          <span className="font-headline text-xl font-semibold tracking-tight text-on-surface">
            Tripwise
          </span>
        </Link>

        {/* Desktop Section Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 lg:gap-10"
        >
          <Link
            href="/#explore"
            className="font-body text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors duration-150"
          >
            Explore
          </Link>
          <Link
            href="/#how-it-works"
            className="font-body text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors duration-150"
          >
            How it works
          </Link>
          <Link
            href="/#about"
            className="font-body text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors duration-150"
          >
            About
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/planner#planner-form"
            className="inline-flex items-center justify-center min-h-[44px] sm:min-h-[40px] px-4 sm:px-5 py-2 rounded bg-primary text-on-primary hover:bg-primary/90 active:scale-[0.99] transition-colors duration-150 font-body text-xs sm:text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            Plan a trip
          </Link>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="marketing-mobile-nav"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded border border-outline-variant bg-surface-container-lowest text-on-surface cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {mobileOpen ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Menu */}
      <AnimatePresence initial={false}>
        {mobileOpen ? (
          <motion.nav
            id="marketing-mobile-nav"
            aria-label="Mobile navigation"
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="md:hidden border-t border-outline-variant bg-surface-container-lowest px-4 py-3 flex flex-col gap-1"
          >
            <Link
              href="/#explore"
              onClick={() => setMobileOpen(false)}
              className="min-h-[44px] flex items-center px-2 rounded font-body text-sm font-medium text-on-surface hover:bg-surface-container-low"
            >
              Explore
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="min-h-[44px] flex items-center px-2 rounded font-body text-sm font-medium text-on-surface hover:bg-surface-container-low"
            >
              How it works
            </Link>
            <Link
              href="/#about"
              onClick={() => setMobileOpen(false)}
              className="min-h-[44px] flex items-center px-2 rounded font-body text-sm font-medium text-on-surface hover:bg-surface-container-low"
            >
              About
            </Link>
            <Link
              href="/planner#planner-form"
              onClick={() => setMobileOpen(false)}
              className="mt-2 min-h-[44px] flex items-center justify-center px-4 rounded bg-primary text-on-primary font-body text-sm font-medium"
            >
              Plan a trip
            </Link>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
