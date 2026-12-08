"use client";

import { AlertCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { fadeIn } from "@/lib/utils/motion";

interface FieldErrorProps {
  id: string;
  messages?: string[];
}

export function FieldError({ id, messages }: FieldErrorProps) {
  const firstMessage = messages?.[0];

  return (
    <AnimatePresence mode="wait" initial={false}>
      {firstMessage ? (
        <motion.p
          key={firstMessage}
          id={id}
          role="alert"
          variants={fadeIn}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="font-body text-xs text-error flex items-center gap-1.5 pt-0.5"
        >
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{firstMessage}</span>
        </motion.p>
      ) : null}
    </AnimatePresence>
  );
}

