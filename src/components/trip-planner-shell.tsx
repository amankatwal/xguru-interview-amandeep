"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Compass,
  Route,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { TripForm } from "@/components/trip-form/trip-form";
import type { TripInput } from "@/lib/schemas/trip-input";
import { formatCurrency } from "@/lib/utils/currency";
import { formatDateRange } from "@/lib/utils/dates";
import { fadeInUp } from "@/lib/utils/motion";

export function TripPlannerShell() {
  const [validatedInput, setValidatedInput] = useState<TripInput | null>(null);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-surface text-on-surface">
      <SiteHeader />

      <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Editorial Hero & Trust Highlights (5 cols on desktop) */}
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            className="lg:col-span-5 flex flex-col gap-5 lg:pt-2"
          >
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-primary-container text-on-primary-container">
              <Sparkles className="size-3.5" aria-hidden="true" />
              <span className="font-body text-xs font-medium">
                AI-powered travel planning
              </span>
            </div>

            <h1 className="font-headline text-3xl sm:text-4xl lg:text-[48px] lg:leading-[54px] font-semibold tracking-tight text-on-surface text-balance">
              Your next adventure, thoughtfully planned.
            </h1>

            <p className="font-body text-sm sm:text-base text-on-surface-variant text-pretty max-w-prose leading-relaxed">
              Tell us where you want to go, what you love, and your budget.
              We&apos;ll turn it into a personalised travel experience.
            </p>

            {/* Editorial Preview Card (SVG illustration, no fragile external image URLs) */}
            <figure
              id="explore"
              className="mt-1 rounded-lg overflow-hidden border border-outline-variant bg-surface-container-lowest"
            >
              <div className="w-full h-44 sm:h-52 bg-surface-container-low flex items-center justify-center px-6">
                <svg
                  viewBox="0 0 360 130"
                  fill="none"
                  aria-hidden="true"
                  className="w-full max-w-[320px] h-auto"
                >
                  <path
                    d="M24 104H336"
                    stroke="#E7E8E3"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <path
                    d="M42 104L96 58L144 104"
                    stroke="#777E78"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                    opacity="0.45"
                  />
                  <path
                    d="M118 104L164 68L206 104"
                    stroke="#777E78"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                    opacity="0.35"
                  />
                  <path
                    d="M236 104L276 70L314 104"
                    stroke="#777E78"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                    opacity="0.3"
                  />
                  <path
                    d="M58 82C110 34 176 34 224 72C258 98 288 82 308 58"
                    stroke="#267052"
                    strokeWidth="2"
                    strokeDasharray="5 5"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="58"
                    cy="82"
                    r="5"
                    fill="#DCE9DF"
                    stroke="#267052"
                    strokeWidth="2"
                  />
                  <circle
                    cx="224"
                    cy="72"
                    r="13"
                    fill="#FFFFFF"
                    stroke="#267052"
                    strokeWidth="2"
                  />
                  <path
                    d="M224 63L227 72L224 81L221 72L224 63Z"
                    fill="#267052"
                  />
                  <circle
                    cx="308"
                    cy="58"
                    r="6"
                    fill="#E8A45B"
                    stroke="#202923"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>
              <figcaption className="px-4 py-3 flex items-center justify-between gap-2 border-t border-outline-variant">
                <span className="font-body text-xs text-on-surface-variant">
                  Sample route: Delhi → Jaipur · 4 days
                </span>
                <span className="font-mono text-xs font-medium text-primary tabular-nums">
                  ₹41,200 est.
                </span>
              </figcaption>
            </figure>

            {/* Calm Trust Highlights */}
            <div id="how-it-works" className="grid grid-cols-1 gap-3.5 pt-2">
              <div className="flex items-start gap-3">
                <Route
                  className="size-5 text-primary mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-body text-sm font-semibold text-on-surface">
                    Day-by-day structure
                  </p>
                  <p className="font-body text-xs text-on-surface-variant">
                    Morning, afternoon, and evening pacing tailored to your
                    energy.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Wallet
                  className="size-5 text-primary mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-body text-sm font-semibold text-on-surface">
                    Transparent cost estimates
                  </p>
                  <p className="font-body text-xs text-on-surface-variant">
                    Clear category budgets with public sources cited alongside.
                  </p>
                </div>
              </div>

              <div id="about" className="flex items-start gap-3">
                <ShieldCheck
                  className="size-5 text-primary mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-body text-sm font-semibold text-on-surface">
                    Verified vs. estimated labels
                  </p>
                  <p className="font-body text-xs text-on-surface-variant">
                    Checked public facts are separated from planning estimates
                    and unverified availability.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Primary Trip Planning Form (7 cols on desktop) */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <TripForm onValidSubmit={(trip) => setValidatedInput(trip)} />

            {/* Phase 3 validation confirmation banner (no mock itinerary generated) */}
            <AnimatePresence initial={false}>
              {validatedInput ? (
                <motion.div
                  key="validated-confirmation"
                  variants={fadeInUp}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  role="status"
                  className="rounded-lg border border-primary/25 bg-primary-container/50 p-4 flex items-start gap-3 text-on-primary-container"
                >
                  <CheckCircle2
                    className="size-5 text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="flex-1 min-w-0 text-xs space-y-1">
                    <p className="font-semibold text-sm flex items-center gap-1.5">
                      <Compass className="size-4 shrink-0" aria-hidden="true" />
                      Trip details validated and ready for planning
                    </p>
                    <p className="tabular-nums">
                      {validatedInput.origin} → {validatedInput.destination} ·{" "}
                      {validatedInput.dateMode === "dates"
                        ? formatDateRange(
                            validatedInput.startDate,
                            validatedInput.endDate,
                          )
                        : `${validatedInput.durationDays} days`}{" "}
                      ·{" "}
                      {formatCurrency(
                        validatedInput.budget,
                        validatedInput.currency,
                      )}{" "}
                      · {validatedInput.travellerCount}{" "}
                      {validatedInput.travellerCount === 1
                        ? "traveller"
                        : "travellers"}
                    </p>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

