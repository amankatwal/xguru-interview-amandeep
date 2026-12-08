import { Info } from "lucide-react";
import { ConfidenceBadge } from "@/components/itinerary/confidence-badge";
import { InlineSourceLinks } from "@/components/itinerary/source-list";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { NormalisedSource } from "@/lib/schemas/api-response";
import type { AccommodationSuggestion } from "@/lib/schemas/itinerary-output";
import { formatCurrency } from "@/lib/utils/currency";

interface StaySuggestionsProps {
  accommodations: readonly AccommodationSuggestion[];
  sourceMap: ReadonlyMap<string, NormalisedSource>;
}

export function StaySuggestions({
  accommodations,
  sourceMap,
}: StaySuggestionsProps) {
  return (
    <section
      id="where-to-stay"
      aria-labelledby="stay-heading"
      className="flex flex-col gap-5 scroll-mt-6"
    >
      <div>
        <h2
          id="stay-heading"
          className="font-headline text-2xl sm:text-3xl font-semibold text-on-surface"
        >
          Where to stay
        </h2>
        <p className="font-body text-xs sm:text-sm text-on-surface-variant">
          Recommended areas and accommodation styles matched to your
          preferences.
        </p>
      </div>

      <Alert className="bg-primary-container/50 text-on-primary-container border-primary/20">
        <Info className="size-4 text-primary" aria-hidden="true" />
        <AlertDescription className="text-xs sm:text-sm text-on-primary-container">
          Availability not verified. Contact the property directly.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
        {accommodations.map((stay, idx) => (
          <article
            key={`${stay.area}-${idx}`}
            className="bg-surface-container-lowest border border-outline-variant rounded-md p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-body text-base font-semibold text-on-surface">
                    {stay.name ?? `${stay.area} area stay`}
                  </h3>
                  <p className="font-body text-xs text-on-surface-variant">
                    {stay.area}
                  </p>
                </div>
                <ConfidenceBadge confidence={stay.confidence} />
              </div>

              <p className="font-body text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                {stay.description}
              </p>

              <p className="font-body text-[11px] text-on-surface-variant italic">
                {stay.availabilityNote}
              </p>
            </div>

            <div className="pt-3 border-t border-outline-variant flex items-center justify-between gap-2">
              <span className="font-body text-xs sm:text-sm font-medium text-on-surface tabular-nums">
                {stay.estimatedPrice !== null
                  ? `~${formatCurrency(stay.estimatedPrice, stay.currency)} / night`
                  : "Price not verified"}
              </span>
              <InlineSourceLinks
                sourceIds={stay.sourceIds}
                sourceMap={sourceMap}
              />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

