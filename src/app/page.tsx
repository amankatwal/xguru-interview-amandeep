export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="w-full border-b border-outline-variant bg-surface">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <svg
              width="26"
              height="26"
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
            <span className="font-headline text-xl font-semibold tracking-tight text-on-surface">
              Tripwise
            </span>
          </div>
          <span className="font-mono text-xs text-on-surface-variant">
            Editorial AI Travel Planner
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-12 flex flex-col justify-center">
        <div className="max-w-xl space-y-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-primary-container text-on-primary-container text-xs font-medium">
            Foundation Ready
          </span>
          <h1 className="font-headline text-4xl sm:text-5xl font-semibold tracking-tight text-on-surface">
            Your next adventure, thoughtfully planned.
          </h1>
          <p className="font-body text-base text-on-surface-variant leading-relaxed">
            Tripwise converts your destination, travel dates, group budget, and
            interests into a structured, source-aware itinerary.
          </p>
        </div>
      </main>

      <footer className="w-full border-t border-outline-variant bg-surface mt-auto">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-on-surface-variant">
          <span>Tripwise · Editorial AI Travel Planner</span>
          <span>Illustrative estimates · Always verify bookings directly</span>
        </div>
      </footer>
    </div>
  );
}
