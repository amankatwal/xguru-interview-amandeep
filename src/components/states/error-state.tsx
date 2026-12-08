"use client";

import {
  AlertTriangle,
  CloudOff,
  Compass,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import type { AppErrorPayload } from "@/lib/utils/errors";
import { fadeInUp } from "@/lib/utils/motion";

interface ErrorStateProps {
  error: AppErrorPayload;
  onRetry: () => void;
  onEditTrip: () => void;
}

function getErrorPresentation(code: AppErrorPayload["code"]) {
  switch (code) {
    case "SEARCH_FAILED":
    case "SEARCH_PROVIDER_ERROR":
      return {
        label: "Search provider unavailable",
        title: "Live destination sources are temporarily unreachable.",
        icon: Compass,
        tone: "bg-warning-container text-on-warning-container",
      };
    case "AI_OUTPUT_INVALID":
    case "BUDGET_CALCULATION_ERROR":
      return {
        label: "Incomplete itinerary format",
        title: "Your itinerary came back incomplete.",
        icon: AlertTriangle,
        tone: "bg-error-container text-on-error-container",
      };
    case "RATE_LIMITED":
      return {
        label: "Service busy",
        title: "The planning service is temporarily busy.",
        icon: AlertTriangle,
        tone: "bg-warning-container text-on-warning-container",
      };
    default:
      return {
        label: "Generation unavailable",
        title: "We couldn't generate your itinerary this time.",
        icon: CloudOff,
        tone: "bg-error-container text-on-error-container",
      };
  }
}

export function ErrorState({ error, onRetry, onEditTrip }: ErrorStateProps) {
  const presentation = getErrorPresentation(error.code);
  const Icon = presentation.icon;

  return (
    <motion.section
      variants={fadeInUp}
      initial="hidden"
      animate="visible"
      exit="exit"
      role="alert"
      className="w-full max-w-xl mx-auto bg-surface-container-lowest border border-outline-variant rounded-lg p-6 sm:p-8 shadow-sm flex flex-col gap-6"
    >
      <div className="flex items-start gap-4">
        <span
          className={`size-11 rounded-full inline-flex items-center justify-center shrink-0 ${presentation.tone}`}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>

        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-xs text-on-surface-variant">
            {presentation.label}
          </span>
          <h2 className="font-headline text-2xl font-semibold text-on-surface">
            {presentation.title}
          </h2>
          <p className="font-body text-sm text-on-surface-variant leading-relaxed">
            {error.message}
          </p>
          <p className="font-body text-xs text-on-surface-variant">
            Your entered trip details have been preserved.
          </p>
        </div>
      </div>

      <div className="pt-4 border-t border-outline-variant flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <Button
          type="button"
          onClick={onRetry}
          className="h-11 px-5 rounded bg-primary text-on-primary hover:bg-primary/90 gap-2 cursor-pointer"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          <span>Try Again</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={onEditTrip}
          className="h-11 px-5 rounded border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low gap-2 cursor-pointer"
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          <span>Edit Trip</span>
        </Button>
      </div>
    </motion.section>
  );
}

