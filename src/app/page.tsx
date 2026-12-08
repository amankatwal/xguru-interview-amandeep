import type { Metadata } from "next";
import { AboutSection } from "@/components/marketing/about-section";
import { ExploreSection } from "@/components/marketing/explore-section";
import { FinalCtaSection } from "@/components/marketing/final-cta-section";
import { HeroSection } from "@/components/marketing/hero-section";
import { HowItWorksSection } from "@/components/marketing/how-it-works-section";
import { MarketingFooter } from "@/components/marketing/marketing-footer";
import { MarketingHeader } from "@/components/marketing/marketing-header";
import { TrustSection } from "@/components/marketing/trust-section";

export const metadata: Metadata = {
  title: "Tripwise — Thoughtful AI Travel Planning",
  description:
    "Turn your destination, dates, budget, and interests into a structured, day-by-day travel itinerary backed by real public sources.",
};

export default function MarketingHomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <MarketingHeader />

      <main className="flex-1 w-full">
        <HeroSection />
        <ExploreSection />
        <HowItWorksSection />
        <TrustSection />
        <AboutSection />
        <FinalCtaSection />
      </main>

      <MarketingFooter />
    </div>
  );
}
