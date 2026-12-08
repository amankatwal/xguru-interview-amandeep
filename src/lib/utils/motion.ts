import type { Variants } from "motion/react";

export const MOTION_TIMING = {
  stateChange: 0.12,
  surfaceEnter: 0.24,
  surfaceExit: 0.16,
  staggerStep: 0.055,
  enterEase: [0.2, 0, 0, 1] as const,
  exitEase: [0.3, 0, 1, 1] as const,
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: MOTION_TIMING.surfaceEnter,
      ease: MOTION_TIMING.enterEase,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: MOTION_TIMING.surfaceExit,
      ease: MOTION_TIMING.exitEase,
    },
  },
};

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_TIMING.surfaceEnter,
      ease: MOTION_TIMING.enterEase,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: MOTION_TIMING.surfaceExit,
      ease: MOTION_TIMING.exitEase,
    },
  },
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: MOTION_TIMING.staggerStep,
      delayChildren: 0.04,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: MOTION_TIMING.surfaceExit,
      ease: MOTION_TIMING.exitEase,
    },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_TIMING.surfaceEnter,
      ease: MOTION_TIMING.enterEase,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: {
      duration: MOTION_TIMING.surfaceExit,
      ease: MOTION_TIMING.exitEase,
    },
  },
};

export const pageTransition: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_TIMING.surfaceEnter,
      ease: MOTION_TIMING.enterEase,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: MOTION_TIMING.surfaceExit,
      ease: MOTION_TIMING.exitEase,
    },
  },
};

