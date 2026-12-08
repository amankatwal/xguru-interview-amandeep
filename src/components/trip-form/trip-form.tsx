"use client";

import { AlertCircle, ArrowRight, LocateFixed, MapPin } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useShallow } from "zustand/react/shallow";
import { BudgetField } from "@/components/trip-form/budget-field";
import { DateModeField } from "@/components/trip-form/date-mode-field";
import { FieldError } from "@/components/trip-form/field-error";
import { InterestSelector } from "@/components/trip-form/interest-selector";
import { PreferenceFields } from "@/components/trip-form/preference-fields";
import { TravellerSelector } from "@/components/trip-form/traveller-selector";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTripForm } from "@/hooks/use-trip-form";
import type { TripInput } from "@/lib/schemas/trip-input";
import { fadeIn, staggerContainer, staggerItem } from "@/lib/utils/motion";
import { useTripPlannerStore } from "@/stores/trip-planner-store";

interface TripFormProps {
  onValidSubmit?: (validatedTrip: TripInput) => void | Promise<void>;
}

export function TripForm({ onValidSubmit }: TripFormProps) {
  const { origin, destination, originError, destinationError } =
    useTripPlannerStore(
      useShallow((state) => ({
        origin: state.formDraft.origin,
        destination: state.formDraft.destination,
        originError: state.fieldErrors.origin,
        destinationError: state.fieldErrors.destination,
      })),
    );

  const updateFormField = useTripPlannerStore((state) => state.updateFormField);
  const { handleSubmit, isSubmitting, errorCount, hasErrors } = useTripForm({
    onValidSubmit,
  });

  return (
    <section
      id="planner-form"
      aria-labelledby="form-heading"
      className="bg-surface-container-lowest border border-outline-variant rounded-lg p-5 sm:p-8 shadow-sm"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-outline-variant pb-5 mb-6">
        <div>
          <h2
            id="form-heading"
            className="font-body text-xl font-semibold tracking-tight text-on-surface"
          >
            Plan your itinerary
          </h2>
          <p className="font-body text-xs sm:text-sm text-on-surface-variant">
            Complete the details below to generate a tailored guide.
          </p>
        </div>
        <span className="font-mono text-xs text-on-surface-variant shrink-0">
          * Required fields
        </span>
      </div>

      <AnimatePresence initial={false}>
        {hasErrors ? (
          <motion.div
            key="form-error-summary"
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="mb-6"
          >
            <Alert
              variant="destructive"
              className="bg-error-container text-on-error-container border-error/25"
            >
              <AlertCircle className="size-4 text-error" aria-hidden="true" />
              <AlertTitle className="text-sm font-semibold">
                Please check the highlighted fields ({errorCount}{" "}
                {errorCount === 1 ? "field" : "fields"}).
              </AlertTitle>
              <AlertDescription className="text-xs text-on-error-container/90">
                Your remaining entries have been kept intact.
              </AlertDescription>
            </Alert>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.form
        noValidate
        onSubmit={handleSubmit}
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-7"
      >
        {/* Section A: Your journey */}
        <motion.fieldset variants={staggerItem} className="flex flex-col gap-4">
          <legend className="font-body text-base font-semibold text-on-surface mb-1">
            A. Your journey
          </legend>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="trip-field-origin"
                className="text-sm font-medium text-on-surface"
              >
                Departure location <span className="text-error">*</span>
              </Label>
              <div className="relative flex items-center">
                <LocateFixed
                  className={`size-4 absolute left-3.5 pointer-events-none ${
                    originError?.length ? "text-error" : "text-on-surface-variant"
                  }`}
                  aria-hidden="true"
                />
                <Input
                  id="trip-field-origin"
                  type="text"
                  value={origin}
                  placeholder="Delhi, India"
                  aria-invalid={Boolean(originError?.length)}
                  aria-describedby={
                    originError?.length ? "error-origin" : undefined
                  }
                  onChange={(e) => updateFormField("origin", e.target.value)}
                  className="h-11 rounded bg-surface-container-lowest border-outline-variant pl-10 pr-3.5 text-sm text-on-surface placeholder:text-on-surface-variant/70 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary aria-invalid:border-error aria-invalid:ring-error/20"
                />
              </div>
              <FieldError id="error-origin" messages={originError} />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label
                htmlFor="trip-field-destination"
                className="text-sm font-medium text-on-surface"
              >
                Destination <span className="text-error">*</span>
              </Label>
              <div className="relative flex items-center">
                <MapPin
                  className={`size-4 absolute left-3.5 pointer-events-none ${
                    destinationError?.length ? "text-error" : "text-primary"
                  }`}
                  aria-hidden="true"
                />
                <Input
                  id="trip-field-destination"
                  type="text"
                  value={destination}
                  placeholder="Jaipur, Rajasthan"
                  aria-invalid={Boolean(destinationError?.length)}
                  aria-describedby={
                    destinationError?.length ? "error-destination" : undefined
                  }
                  onChange={(e) =>
                    updateFormField("destination", e.target.value)
                  }
                  className="h-11 rounded bg-surface-container-lowest border-outline-variant pl-10 pr-3.5 text-sm text-on-surface placeholder:text-on-surface-variant/70 focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary aria-invalid:border-error aria-invalid:ring-error/20"
                />
              </div>
              <FieldError id="error-destination" messages={destinationError} />
            </div>
          </div>

          <DateModeField />
        </motion.fieldset>

        {/* Section B: Budget and travellers */}
        <motion.fieldset
          variants={staggerItem}
          className="flex flex-col gap-4 pt-6 border-t border-outline-variant"
        >
          <legend className="font-body text-base font-semibold text-on-surface mb-1">
            B. Budget and travellers
          </legend>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div className="md:col-span-7">
              <BudgetField />
            </div>
            <div className="md:col-span-5">
              <TravellerSelector />
            </div>
          </div>
        </motion.fieldset>

        {/* Section C: Interests */}
        <motion.fieldset
          variants={staggerItem}
          className="flex flex-col gap-3 pt-6 border-t border-outline-variant"
        >
          <legend className="font-body text-base font-semibold text-on-surface mb-1">
            C. Interests
          </legend>
          <InterestSelector />
        </motion.fieldset>

        {/* Section D: Preferences */}
        <motion.fieldset
          variants={staggerItem}
          className="flex flex-col gap-4 pt-6 border-t border-outline-variant"
        >
          <legend className="font-body text-base font-semibold text-on-surface mb-1">
            D. Preferences
          </legend>
          <PreferenceFields />
        </motion.fieldset>

        {/* Primary CTA */}
        <motion.div
          variants={staggerItem}
          className="flex flex-col items-center gap-3 pt-2"
        >
          <motion.div
            className="w-full"
            whileHover={isSubmitting ? undefined : { y: -1 }}
            whileTap={isSubmitting ? undefined : { scale: 0.99 }}
            transition={{ duration: 0.12 }}
          >
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded bg-primary text-on-primary hover:bg-primary/90 font-body text-sm font-medium gap-2 cursor-pointer disabled:opacity-60"
            >
              <span>
                {isSubmitting ? "Creating Your Plan..." : "Create My Trip Plan"}
              </span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </motion.div>

          <p className="font-body text-xs text-on-surface-variant text-center">
            Personalised recommendations · Budget breakdown · Useful travel
            sources
          </p>
        </motion.div>
      </motion.form>
    </section>
  );
}

