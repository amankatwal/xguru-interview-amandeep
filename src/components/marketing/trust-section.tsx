"use client";

import { Info } from "lucide-react";
import { motion } from "motion/react";
import { ConfidenceBadge } from "@/components/itinerary/confidence-badge";
import { staggerContainer, staggerItem } from "@/lib/utils/motion";

const TRUST_CARDS = [
  {
    confidence: "checked" as const,
    description: "Information supported by retrieved public sources.",
  },
  {
    confidence: "estimate" as const,
    description: "Approximate costs and planning assumptions that may change.",
  },
  {
    confidence: "not_verified" as const,
    description: "Details that could not be confirmed from the available sources.",
  },
] as const;

export function TrustSection() {
  return (
    <section className="w-full border-t border-outline-variant bg-surface-container-low">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 flex flex-col gap-8">
        <div className="max-w-2xl flex flex-col gap-2">
          <span className="font-mono text-xs font-medium text-primary">
            TRANSPARENCY BY DESIGN
          </span>
          <h2 className="font-headline text-2xl sm:text-4xl font-semibold text-on-surface text-balance">
            Travel planning you can understand and trust.
          </h2>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-stretch"
        >
          {TRUST_CARDS.map(({ confidence, description }) => (
            <motion.article
              key={confidence}
              variants={staggerItem}
              className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-3"
            >
              <ConfidenceBadge confidence={confidence} className="self-start" />
              <p className="font-body text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                {description}
              </p>
            </motion.article>
          ))}
        </motion.div>

        <div
          role="note"
          className="flex items-start sm:items-center gap-3 p-4 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface-variant"
        >
          <Info className="size-5 text-primary shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
          <p className="font-body text-xs sm:text-sm leading-relaxed">
            Tripwise helps you plan. It does not book flights, hotels, or
            activities. Always confirm current prices and availability directly
            with the provider.
          </p>
        </div>
      </div>
    </section>
  );
}

