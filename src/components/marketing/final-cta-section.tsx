"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";

export function FinalCtaSection() {
  return (
    <section className="w-full border-t border-outline-variant bg-primary text-on-primary">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-10">
        <div className="max-w-2xl flex flex-col gap-3">
          <h2 className="font-headline text-2xl sm:text-4xl font-semibold text-on-primary text-balance">
            Your next journey is waiting.
          </h2>
          <p className="font-body text-sm sm:text-base text-primary-container text-pretty leading-relaxed">
            Tell us what you&apos;re dreaming about. We&apos;ll help you turn it
            into a practical travel plan.
          </p>
        </div>

        <motion.div
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.99 }}
          transition={{ duration: 0.12 }}
          className="shrink-0"
        >
          <Link
            href="/planner#planner-form"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3.5 rounded bg-surface-container-lowest text-on-surface hover:bg-primary-container transition-colors duration-150 font-body text-sm font-medium shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pure-white"
          >
            <span>Create my trip plan</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

