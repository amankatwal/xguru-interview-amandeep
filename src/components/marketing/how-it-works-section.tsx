"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { staggerContainer, staggerItem } from "@/lib/utils/motion";

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="w-full border-t border-outline-variant bg-surface scroll-mt-16"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 flex flex-col gap-8 sm:gap-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 sm:gap-8">
          <div className="max-w-2xl flex flex-col gap-2.5 sm:gap-3">
            <span className="font-mono text-xs font-medium text-primary">
              HOW IT WORKS
            </span>
            <h2 className="font-headline text-2xl sm:text-4xl font-semibold text-on-surface text-balance">
              From travel idea to travel itinerary.
            </h2>
            <p className="font-body text-sm sm:text-base text-on-surface-variant">
              Planning your next getaway doesn&apos;t have to be complicated.
            </p>
          </div>

          <Link
            href="/planner#planner-form"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-primary/90 active:scale-[0.99] transition-colors duration-150 font-body text-sm font-medium shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <span>Start planning</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch"
        >
          {/* Step 1 */}
          <motion.article
            variants={staggerItem}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-5"
          >
            <div className="w-full h-36 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center p-4">
              <svg
                width="200"
                height="96"
                viewBox="0 0 200 96"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="20"
                  y="10"
                  width="160"
                  height="76"
                  rx="6"
                  fill="#FFFFFF"
                  stroke="#E7E8E3"
                  strokeWidth="1.5"
                />
                <rect x="34" y="24" width="60" height="10" rx="3" fill="#DCE9DF" />
                <rect
                  x="102"
                  y="24"
                  width="64"
                  height="10"
                  rx="3"
                  fill="#F3F2EC"
                  stroke="#E7E8E3"
                />
                <rect x="34" y="44" width="38" height="12" rx="6" fill="#267052" />
                <rect
                  x="78"
                  y="44"
                  width="42"
                  height="12"
                  rx="6"
                  fill="#F3F2EC"
                  stroke="#E7E8E3"
                />
                <rect
                  x="126"
                  y="44"
                  width="40"
                  height="12"
                  rx="6"
                  fill="#F3F2EC"
                  stroke="#E7E8E3"
                />
                <rect
                  x="34"
                  y="66"
                  width="132"
                  height="10"
                  rx="4"
                  fill="#267052"
                  opacity="0.85"
                />
              </svg>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-xs font-medium text-primary">
                STEP 1
              </span>
              <h3 className="font-body text-base sm:text-lg font-semibold text-on-surface">
                Tell us about your trip
              </h3>
              <p className="font-body text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                Choose your destination, travel dates, budget, number of
                travellers, and the experiences you enjoy.
              </p>
            </div>
          </motion.article>

          {/* Step 2 */}
          <motion.article
            variants={staggerItem}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-5"
          >
            <div className="w-full h-36 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center p-4">
              <svg
                width="200"
                height="96"
                viewBox="0 0 200 96"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="88"
                  cy="48"
                  r="26"
                  fill="#FFFFFF"
                  stroke="#267052"
                  strokeWidth="1.75"
                />
                <path
                  d="M107 67L124 84"
                  stroke="#267052"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <path
                  d="M76 48H100M88 36V60"
                  stroke="#DCE9DF"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <rect
                  x="130"
                  y="20"
                  width="48"
                  height="12"
                  rx="3"
                  fill="#FFFFFF"
                  stroke="#E7E8E3"
                />
                <rect
                  x="130"
                  y="38"
                  width="40"
                  height="12"
                  rx="3"
                  fill="#DCE9DF"
                />
                <rect
                  x="130"
                  y="56"
                  width="48"
                  height="12"
                  rx="3"
                  fill="#FFEEE0"
                />
              </svg>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-xs font-medium text-primary">
                STEP 2
              </span>
              <h3 className="font-body text-base sm:text-lg font-semibold text-on-surface">
                We research and organise
              </h3>
              <p className="font-body text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                Tripwise gathers relevant public travel information and
                organises recommendations around your preferences.
              </p>
            </div>
          </motion.article>

          {/* Step 3 */}
          <motion.article
            variants={staggerItem}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-5"
          >
            <div className="w-full h-36 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center p-4">
              <svg
                width="200"
                height="96"
                viewBox="0 0 200 96"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="24"
                  y="10"
                  width="152"
                  height="76"
                  rx="6"
                  fill="#FFFFFF"
                  stroke="#E7E8E3"
                  strokeWidth="1.5"
                />
                <circle cx="44" cy="30" r="6" fill="#267052" />
                <rect x="58" y="25" width="96" height="9" rx="3" fill="#ECEBE4" />
                <circle
                  cx="44"
                  cy="50"
                  r="6"
                  fill="#DCE9DF"
                  stroke="#267052"
                  strokeWidth="1.5"
                />
                <rect x="58" y="45" width="80" height="9" rx="3" fill="#ECEBE4" />
                <circle cx="44" cy="70" r="6" fill="#E8A45B" />
                <rect x="58" y="65" width="88" height="9" rx="3" fill="#ECEBE4" />
              </svg>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-xs font-medium text-primary">
                STEP 3
              </span>
              <h3 className="font-body text-base sm:text-lg font-semibold text-on-surface">
                Explore your itinerary
              </h3>
              <p className="font-body text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                Get a structured travel plan with daily activities, estimated
                expenses, practical guidance, and source links.
              </p>
            </div>
          </motion.article>
        </motion.div>
      </div>
    </section>
  );
}

