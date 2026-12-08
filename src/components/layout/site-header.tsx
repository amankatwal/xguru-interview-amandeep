import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="w-full border-b border-outline-variant bg-surface">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-3.5 sm:py-4 flex items-center justify-between gap-4 sm:gap-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
        >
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
        </Link>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-4 sm:gap-8"
        >
          <Link
            href="/#explore"
            className="hidden md:inline-block font-body text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors duration-150"
          >
            Explore
          </Link>
          <Link
            href="/#how-it-works"
            className="hidden md:inline-block font-body text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors duration-150"
          >
            How it works
          </Link>
          <Link
            href="/#about"
            className="hidden md:inline-block font-body text-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors duration-150"
          >
            About
          </Link>
          <Link
            href="/planner#planner-form"
            className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary/90 transition-colors duration-150 font-body text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            Plan a trip
          </Link>
        </nav>
      </div>
    </header>
  );
}

