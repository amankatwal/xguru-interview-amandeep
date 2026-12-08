import type { Metadata } from "next";
import { TripPlannerShell } from "@/components/trip-planner-shell";

export const metadata: Metadata = {
  title: "Tripwise — Plan Your Trip",
  description:
    "Enter your origin, destination, dates, group budget, and interests to generate a structured, source-aware itinerary.",
};

export default function PlannerPage() {
  return <TripPlannerShell />;
}

