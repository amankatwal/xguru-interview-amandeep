"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";
import { fadeInUp } from "@/lib/utils/motion";

export function HeroSection() {
  return (
    <section className="w-full max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Column: Editorial Headline & Actions */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="lg:col-span-6 flex flex-col gap-5 sm:gap-6"
        >
          <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full bg-primary-container text-on-primary-container">
            <Compass className="size-3.5" aria-hidden="true" />
            <span className="font-mono text-xs font-medium tracking-wide">
              YOUR NEXT ADVENTURE STARTS HERE
            </span>
          </div>

          <h1 className="font-headline text-3xl sm:text-4xl lg:text-[48px] lg:leading-[54px] font-semibold tracking-tight text-on-surface text-balance">
            Your next adventure, thoughtfully planned.
          </h1>

          <p className="font-body text-sm sm:text-base text-on-surface-variant text-pretty max-w-prose leading-relaxed">
            From choosing where to go to figuring out what to do and how much to
            spend, Tripwise helps turn your travel ideas into a personalised
            itinerary.
          </p>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-1">
            <motion.div
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.12 }}
            >
              <Link
                href="/planner#planner-form"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded bg-primary text-on-primary hover:bg-primary/90 transition-colors duration-150 font-body text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                <span>Plan your trip</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </motion.div>

            <Link
              href="/#how-it-works"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low transition-colors duration-150 font-body text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span>Discover how it works</span>
            </Link>
          </div>

          <ul className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-x-6 gap-y-2 pt-4 border-t border-outline-variant text-xs sm:text-sm text-on-surface-variant">
            <li className="inline-flex items-center gap-2">
              <CheckCircle2
                className="size-4 text-primary shrink-0"
                aria-hidden="true"
              />
              <span>Personalised itineraries</span>
            </li>
            <li className="inline-flex items-center gap-2">
              <CheckCircle2
                className="size-4 text-primary shrink-0"
                aria-hidden="true"
              />
              <span>Budget-aware planning</span>
            </li>
            <li className="inline-flex items-center gap-2">
              <CheckCircle2
                className="size-4 text-primary shrink-0"
                aria-hidden="true"
              />
              <span>Real travel sources</span>
            </li>
          </ul>
        </motion.div>

        {/* Right Column: Editorial Travel Preview Illustration */}
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.08 }}
          className="lg:col-span-6"
        >
          <figure className="rounded-lg overflow-hidden border border-outline-variant bg-surface-container-lowest shadow-sm">
            <div className="w-full h-56 sm:h-[380px] bg-surface-container-low flex items-center justify-center p-6 sm:p-10">
              <svg
                viewBox="0 0 420 260"
                fill="none"
                aria-hidden="true"
                className="w-full max-w-[380px] h-auto"
              >
                {/* Warm editorial horizon & hills */}
                <rect
                  x="16"
                  y="16"
                  width="388"
                  height="228"
                  rx="12"
                  fill="#F8F7F2"
                  stroke="#E7E8E3"
                  strokeWidth="1.5"
                />
                <path
                  d="M36 186L108 118L176 186"
                  fill="#DCE9DF"
                  opacity="0.55"
                />
                <path
                  d="M126 186L208 98L288 186"
                  fill="#DCE9DF"
                  opacity="0.75"
                />
                <path
                  d="M236 186L310 124L384 186"
                  fill="#FFEEE0"
                  opacity="0.8"
                />
                <path
                  d="M36 186H384"
                  stroke="#777E78"
                  strokeWidth="1.25"
                  opacity="0.45"
                />

                {/* Sun */}
                <circle cx="332" cy="72" r="20" fill="#E8A45B" opacity="0.85" />

                {/* Route Arc */}
                <path
                  d="M72 156C136 86 218 82 282 134C312 158 336 144 352 118"
                  stroke="#267052"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                />

                {/* Origin Marker */}
                <circle
                  cx="72"
                  cy="156"
                  r="7"
                  fill="#FFFFFF"
                  stroke="#267052"
                  strokeWidth="2.5"
                />

                {/* Compass Midpoint */}
                <circle
                  cx="210"
                  cy="98"
                  r="18"
                  fill="#FFFFFF"
                  stroke="#267052"
                  strokeWidth="2"
                />
                <path
                  d="M210 86L214.5 98L210 110L205.5 98L210 86Z"
                  fill="#267052"
                />

                {/* Destination Marker */}
                <circle
                  cx="352"
                  cy="118"
                  r="8"
                  fill="#E8A45B"
                  stroke="#202923"
                  strokeWidth="2"
                />

                {/* Mini Itinerary Card Overlay */}
                <rect
                  x="44"
                  y="198"
                  width="332"
                  height="30"
                  rx="6"
                  fill="#FFFFFF"
                  stroke="#E7E8E3"
                />
                <circle cx="62" cy="213" r="4" fill="#267052" />
                <rect
                  x="74"
                  y="209"
                  width="96"
                  height="8"
                  rx="3"
                  fill="#ECEBE4"
                />
                <rect
                  x="278"
                  y="207"
                  width="82"
                  height="12"
                  rx="6"
                  fill="#DCE9DF"
                />
              </svg>
            </div>
            <figcaption className="px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant bg-surface-container-lowest">
              <span className="font-body text-xs sm:text-sm text-on-surface-variant">
                Illustrative interface preview · Daily plans, stays, transport
                &amp; cited sources
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-body text-xs font-medium">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                Source-backed
              </span>
            </figcaption>
          </figure>
        </motion.div>
      </div>
    </section>
  );
}
