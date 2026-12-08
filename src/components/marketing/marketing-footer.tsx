import Link from "next/link";

export function MarketingFooter() {
  return (
    <footer className="w-full border-t border-outline-variant bg-surface">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-10 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row items-start justify-between gap-6 sm:gap-8">
          <div className="flex flex-col gap-2 max-w-sm">
            <Link
              href="/"
              className="flex items-center gap-2 text-on-surface w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 28 28"
                fill="none"
                aria-hidden="true"
                className="text-primary shrink-0"
              >
                <circle
                  cx="14"
                  cy="14"
                  r="12"
                  stroke="currentColor"
                  strokeWidth="1.75"
                />
                <path
                  d="M14 6.5L17.2 14L14 21.5L10.8 14L14 6.5Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <circle cx="14" cy="14" r="1.5" fill="currentColor" />
              </svg>
              <span className="font-headline text-lg font-semibold text-on-surface">
                Tripwise
              </span>
            </Link>
            <p className="font-body text-xs sm:text-sm text-on-surface-variant">
              Thoughtful travel planning, powered by AI and real-world
              information.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-8 gap-y-2"
          >
            <Link
              href="/#explore"
              className="font-body text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors"
            >
              Explore
            </Link>
            <Link
              href="/#how-it-works"
              className="font-body text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors"
            >
              How it works
            </Link>
            <Link
              href="/#about"
              className="font-body text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors"
            >
              About
            </Link>
            <Link
              href="/planner#planner-form"
              className="font-body text-sm font-medium text-primary hover:underline"
            >
              Plan a trip
            </Link>
          </nav>
        </div>

        <div className="pt-6 border-t border-outline-variant flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-on-surface-variant">
          <span>
            Travel prices and availability may change. Verify important details
            before booking.
          </span>
          <span>Tripwise</span>
        </div>
      </div>
    </footer>
  );
}
