"use client";

import {
  Building2,
  CalendarDays,
  Compass,
  ShieldCheck,
  Train,
  Wallet,
} from "lucide-react";
import { motion } from "motion/react";
import { staggerContainer, staggerItem } from "@/lib/utils/motion";

const FEATURES = [
  {
    title: "Personalised itineraries",
    description:
      "Get a day-by-day travel plan based on your interests, preferences, and travel pace.",
    Icon: CalendarDays,
  },
  {
    title: "Budget-aware planning",
    description:
      "Understand estimated travel expenses across accommodation, transportation, food, and activities.",
    Icon: Wallet,
  },
  {
    title: "Discover places",
    description:
      "Explore attractions, local experiences, food, culture, and destinations that match your interests.",
    Icon: Compass,
  },
  {
    title: "Stay recommendations",
    description:
      "Explore suitable neighbourhoods and accommodation suggestions for your travel style.",
    Icon: Building2,
  },
  {
    title: "Transportation guidance",
    description:
      "Understand how to reach your destination and move around once you arrive.",
    Icon: Train,
  },
  {
    title: "Source transparency",
    description:
      "See where travel information comes from and distinguish checked information from estimates.",
    Icon: ShieldCheck,
  },
] as const;

export function ExploreSection() {
  return (
    <section
      id="explore"
      className="w-full border-t border-outline-variant bg-surface-container-low scroll-mt-16"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 flex flex-col gap-8 sm:gap-10">
        <div className="max-w-2xl flex flex-col gap-2.5 sm:gap-3">
          <span className="font-mono text-xs font-medium text-primary">
            EXPLORE TRIPWISE
          </span>
          <h2 className="font-headline text-2xl sm:text-4xl font-semibold text-on-surface text-balance">
            Everything you need to plan a better trip.
          </h2>
          <p className="font-body text-sm sm:text-base text-on-surface-variant">
            Less time researching. More time looking forward to the journey.
          </p>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 items-stretch"
        >
          {FEATURES.map(({ title, description, Icon }) => (
            <motion.article
              key={title}
              variants={staggerItem}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.16 }}
              className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 sm:p-6 flex flex-col gap-3 hover:border-primary/50 transition-colors"
            >
              <span className="size-10 rounded bg-primary-container text-on-primary-container inline-flex items-center justify-center shrink-0">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="font-body text-base sm:text-lg font-semibold text-on-surface">
                {title}
              </h3>
              <p className="font-body text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                {description}
              </p>
            </motion.article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

