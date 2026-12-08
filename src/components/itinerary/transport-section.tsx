import { AlertCircle, Bus, Clock, Train } from "lucide-react";
import { ConfidenceBadge } from "@/components/itinerary/confidence-badge";
import { InlineSourceLinks } from "@/components/itinerary/source-list";
import type { NormalisedSource } from "@/lib/schemas/api-response";
import type { TransportationPlan } from "@/lib/schemas/itinerary-output";
import { formatCurrency } from "@/lib/utils/currency";

interface TransportSectionProps {
  transportation: TransportationPlan;
  origin: string;
  destination: string;
  sourceMap: ReadonlyMap<string, NormalisedSource>;
}

export function TransportSection({
  transportation,
  origin,
  destination,
  sourceMap,
}: TransportSectionProps) {
  const { recommendedIntercity, localOptions, caveats } = transportation;

  return (
    <section
      id="getting-there"
      aria-labelledby="transport-heading"
      className="flex flex-col gap-5 scroll-mt-6"
    >
      <h2
        id="transport-heading"
        className="font-headline text-2xl sm:text-3xl font-semibold text-on-surface"
      >
        Getting there &amp; getting around
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
        {/* Intercity */}
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-primary">
                <Train className="size-5 shrink-0" aria-hidden="true" />
                <h3 className="font-body text-base font-semibold text-on-surface">
                  {origin} → {destination}
                </h3>
              </div>
              <ConfidenceBadge confidence={recommendedIntercity.confidence} />
            </div>

            <p className="font-body text-xs font-medium text-on-surface">
              {recommendedIntercity.mode}
            </p>

            <p className="font-body text-xs sm:text-sm text-on-surface-variant leading-relaxed">
              {recommendedIntercity.description}
            </p>
          </div>

          <div className="pt-3 border-t border-outline-variant flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
            <div className="flex items-center gap-3 text-on-surface font-medium">
              <span className="inline-flex items-center gap-1 text-on-surface-variant">
                <Clock className="size-3.5" aria-hidden="true" />
                {recommendedIntercity.estimatedDuration}
              </span>
              <span>
                {recommendedIntercity.estimatedCost !== null
                  ? `~${formatCurrency(recommendedIntercity.estimatedCost, recommendedIntercity.currency)}`
                  : "Cost not verified"}
              </span>
            </div>

            <InlineSourceLinks
              sourceIds={recommendedIntercity.sourceIds}
              sourceMap={sourceMap}
            />
          </div>
        </article>

        {/* Local Transport */}
        <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-primary">
            <Bus className="size-5 shrink-0" aria-hidden="true" />
            <h3 className="font-body text-base font-semibold text-on-surface">
              Getting around {destination}
            </h3>
          </div>

          <div className="flex flex-col divide-y divide-outline-variant">
            {localOptions.map((opt, idx) => (
              <div
                key={`${opt.mode}-${idx}`}
                className="py-2.5 first:pt-0 last:pb-0 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-sm font-medium text-on-surface">
                    {opt.mode}
                  </span>
                  <ConfidenceBadge confidence={opt.confidence} />
                </div>
                <p className="font-body text-xs text-on-surface-variant">
                  {opt.description}
                </p>
                <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
                  <span className="font-medium text-on-surface">
                    {opt.estimatedCost !== null
                      ? `~${formatCurrency(opt.estimatedCost, opt.currency)}`
                      : "Cost not verified"}
                  </span>
                  <InlineSourceLinks
                    sourceIds={opt.sourceIds}
                    sourceMap={sourceMap}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>

      {caveats.length > 0 ? (
        <div className="rounded-md bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-on-surface">
            <AlertCircle className="size-4 text-warning" aria-hidden="true" />
            <span>Transport notes &amp; caveats</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-xs text-on-surface-variant">
            {caveats.map((caveat, idx) => (
              <li key={idx}>{caveat}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

