import { Compass } from "lucide-react";
import { ConfidenceBadge } from "@/components/itinerary/confidence-badge";
import { InlineSourceLinks } from "@/components/itinerary/source-list";
import type { NormalisedSource } from "@/lib/schemas/api-response";
import type { TravelTip } from "@/lib/schemas/itinerary-output";

interface TravelTipsProps {
  tips: readonly TravelTip[];
  sourceMap: ReadonlyMap<string, NormalisedSource>;
}

export function TravelTips({ tips, sourceMap }: TravelTipsProps) {
  return (
    <section
      id="travel-tips"
      aria-labelledby="tips-heading"
      className="bg-surface-container-low border border-outline-variant rounded-lg p-5 sm:p-6 flex flex-col gap-4 scroll-mt-6"
    >
      <h2
        id="tips-heading"
        className="font-headline text-2xl font-semibold text-on-surface"
      >
        Travel tips
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tips.map((tip, idx) => (
          <article
            key={`${tip.title}-${idx}`}
            className="p-4 rounded-md bg-surface-container-lowest border border-outline-variant flex flex-col justify-between gap-2.5"
          >
            <div className="flex flex-col gap-1.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Compass
                    className="size-4 text-primary shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
                    {tip.category}
                  </span>
                </div>
                <ConfidenceBadge confidence={tip.confidence} />
              </div>

              <h3 className="font-body text-sm font-semibold text-on-surface">
                {tip.title}
              </h3>

              <p className="font-body text-xs text-on-surface-variant leading-relaxed">
                {tip.description}
              </p>
            </div>

            <InlineSourceLinks sourceIds={tip.sourceIds} sourceMap={sourceMap} />
          </article>
        ))}
      </div>
    </section>
  );
}

