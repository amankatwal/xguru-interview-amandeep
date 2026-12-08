"use client";

import { Clock, MapPin, Wallet } from "lucide-react";
import { motion } from "motion/react";
import { ConfidenceBadge } from "@/components/itinerary/confidence-badge";
import { InlineSourceLinks } from "@/components/itinerary/source-list";
import type { NormalisedSource } from "@/lib/schemas/api-response";
import type { Activity } from "@/lib/schemas/itinerary-output";
import { formatCurrency } from "@/lib/utils/currency";
import { staggerItem } from "@/lib/utils/motion";

interface ActivityItemProps {
  activity: Activity;
  sourceMap: ReadonlyMap<string, NormalisedSource>;
}

export function ActivityItem({ activity, sourceMap }: ActivityItemProps) {
  return (
    <motion.div
      variants={staggerItem}
      className="p-4 rounded-md bg-surface-container-low border border-outline-variant flex flex-col gap-2.5"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
        <div className="space-y-1">
          <h4 className="font-body text-sm sm:text-base font-semibold text-on-surface">
            {activity.title}
          </h4>
          <p className="font-body text-xs sm:text-sm text-on-surface-variant leading-relaxed">
            {activity.description}
          </p>
        </div>
        <ConfidenceBadge confidence={activity.confidence} className="self-start" />
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-on-surface-variant tabular-nums">
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{activity.location}</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{activity.estimatedDuration}</span>
        </span>
        <span className="inline-flex items-center gap-1 font-medium text-on-surface">
          <Wallet className="size-3.5 shrink-0" aria-hidden="true" />
          <span>
            {activity.estimatedCost !== null
              ? `${formatCurrency(activity.estimatedCost, activity.currency)} est.`
              : "Cost not verified"}
          </span>
        </span>

        <div className="sm:ml-auto">
          <InlineSourceLinks
            sourceIds={activity.sourceIds}
            sourceMap={sourceMap}
          />
        </div>
      </div>
    </motion.div>
  );
}

