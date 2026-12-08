import { ExternalLink, Globe, Info } from "lucide-react";
import type { NormalisedSource } from "@/lib/schemas/api-response";

interface InlineSourceLinksProps {
  sourceIds: readonly string[];
  sourceMap: ReadonlyMap<string, NormalisedSource>;
}

export function InlineSourceLinks({
  sourceIds,
  sourceMap,
}: InlineSourceLinksProps) {
  const matched = sourceIds
    .map((id) => sourceMap.get(id))
    .filter((s): s is NormalisedSource => Boolean(s));

  if (matched.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {matched.map((source) => (
        <a
          key={source.id}
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-body text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
          <span className="truncate max-w-[180px]">{source.domain}</span>
          <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

interface SourceListProps {
  sources: readonly NormalisedSource[];
  generatedAt: string;
}

export function SourceList({ sources, generatedAt }: SourceListProps) {
  const formattedTime = (() => {
    const parsed = new Date(generatedAt);
    if (Number.isNaN(parsed.getTime())) return generatedAt;
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(parsed);
  })();

  return (
    <section
      id="sources"
      aria-labelledby="sources-heading"
      className="flex flex-col gap-4 scroll-mt-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h2
            id="sources-heading"
            className="font-headline text-2xl sm:text-3xl font-semibold text-on-surface"
          >
            Sources &amp; research
          </h2>
          <p className="font-body text-xs sm:text-sm text-on-surface-variant">
            Public references retrieved for this plan. Estimates and unverified
            availability are labelled separately.
          </p>
        </div>
        <span className="font-mono text-xs text-on-surface-variant shrink-0">
          Checked: {formattedTime}
        </span>
      </div>

      {sources.length === 0 ? (
        <div
          role="status"
          className="rounded-lg border border-outline-variant bg-surface-container-low p-5 flex items-start gap-3 text-on-surface-variant"
        >
          <Info className="size-5 text-warning shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs sm:text-sm space-y-1">
            <p className="font-medium text-on-surface">
              No public sources were returned for this query.
            </p>
            <p>
              Recommendations in this plan are labelled as planning estimates or
              not verified. Verify timings, prices, and availability directly
              before booking.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-outline-variant bg-surface-container-lowest border border-outline-variant rounded-md">
          {sources.map((source) => (
            <article
              key={source.id}
              className="p-4 sm:p-5 flex flex-col gap-2"
            >
              <div className="flex items-start justify-between gap-3">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-body text-sm font-semibold text-on-surface hover:text-primary transition-colors"
                >
                  <span>{source.title}</span>
                  <ExternalLink
                    className="size-3.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                </a>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-surface-container text-on-surface-variant shrink-0">
                  {source.id}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                <Globe className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{source.domain}</span>
              </div>

              <p className="font-body text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                {source.excerpt}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

