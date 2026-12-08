export function AboutSection() {
  return (
    <section
      id="about"
      className="w-full border-t border-outline-variant bg-surface scroll-mt-16"
    >
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <figure className="rounded-lg overflow-hidden border border-outline-variant bg-surface-container-lowest shadow-sm">
              <div className="w-full h-56 sm:h-80 bg-surface-container-low flex items-center justify-center p-8">
                <svg
                  viewBox="0 0 360 220"
                  fill="none"
                  aria-hidden="true"
                  className="w-full max-w-[320px] h-auto"
                >
                  {/* Folded Map & Travel Journal */}
                  <rect
                    x="28"
                    y="32"
                    width="196"
                    height="156"
                    rx="8"
                    fill="#FFFFFF"
                    stroke="#E7E8E3"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M94 32V188M158 32V188"
                    stroke="#E7E8E3"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M52 142C86 92 132 136 164 88C180 64 198 76 206 90"
                    stroke="#267052"
                    strokeWidth="2.5"
                    strokeDasharray="5 5"
                    strokeLinecap="round"
                  />
                  <circle cx="52" cy="142" r="5" fill="#267052" />
                  <circle cx="164" cy="88" r="5" fill="#E8A45B" />

                  {/* Brass Compass */}
                  <circle
                    cx="278"
                    cy="112"
                    r="48"
                    fill="#FFFFFF"
                    stroke="#267052"
                    strokeWidth="2"
                  />
                  <circle
                    cx="278"
                    cy="112"
                    r="38"
                    fill="#F8F7F2"
                    stroke="#E7E8E3"
                    strokeWidth="1.5"
                  />
                  <path
                    d="M278 82L286 112L278 142L270 112L278 82Z"
                    fill="#267052"
                  />
                  <circle cx="278" cy="112" r="4" fill="#E8A45B" />
                </svg>
              </div>
            </figure>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2 flex flex-col gap-4">
            <span className="font-mono text-xs font-medium text-primary">
              ABOUT TRIPWISE
            </span>
            <h2 className="font-headline text-2xl sm:text-4xl font-semibold text-on-surface text-balance">
              Better planning. More meaningful journeys.
            </h2>
            <p className="font-body text-sm sm:text-base text-on-surface-variant text-pretty max-w-prose leading-relaxed">
              Tripwise was designed to make travel planning easier by bringing
              destination research, personal preferences, practical itineraries,
              and budget awareness into one experience.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

