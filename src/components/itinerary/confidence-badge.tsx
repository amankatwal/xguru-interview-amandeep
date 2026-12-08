import { Calculator, CheckCircle2, HelpCircle } from "lucide-react";
import type { ConfidenceLevel } from "@/lib/schemas/itinerary-output";
import { CONFIDENCE_LABELS } from "@/lib/utils/constants";

interface ConfidenceBadgeProps {
  confidence: ConfidenceLevel;
  className?: string;
}

const BADGE_CONFIG: Record<
  ConfidenceLevel,
  {
    styles: string;
    Icon: typeof CheckCircle2;
  }
> = {
  checked: {
    styles: "bg-primary-container text-on-primary-container border-primary/20",
    Icon: CheckCircle2,
  },
  estimate: {
    styles:
      "bg-secondary-container text-on-secondary-container border-secondary/30",
    Icon: Calculator,
  },
  not_verified: {
    styles: "bg-surface-container text-on-surface-variant border-outline-variant",
    Icon: HelpCircle,
  },
};

export function ConfidenceBadge({
  confidence,
  className = "",
}: ConfidenceBadgeProps) {
  const { styles, Icon } = BADGE_CONFIG[confidence];
  const label = CONFIDENCE_LABELS[confidence];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-body text-xs font-medium shrink-0 ${styles} ${className}`}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

