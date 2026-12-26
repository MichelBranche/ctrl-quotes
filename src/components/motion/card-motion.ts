"use client";

import { useReducedMotion, type Variants } from "motion/react";

/* Shared card choreography for the sections that build up card by card (section-transition.tsx drives
   visit): each card eases in from a short offset with a tight stagger. Navigation itself is immediate. */
export type Dir = { x: number; y: number };
export const FROM_TOP: Dir = { x: 0, y: -10 };
export const FROM_BOTTOM: Dir = { x: 0, y: 12 };
export const FROM_LEFT: Dir = { x: -10, y: 0 };
export const FROM_RIGHT: Dir = { x: 10, y: 0 };

export const cardEase = [0.16, 1, 0.3, 1] as const;
const spring = { type: "spring", stiffness: 420, damping: 36, mass: 0.7 } as const;

/** `cards`: how many cards stagger; long lists keep a short total entrance. */
export function useCardMotion(cards = 4) {
  const reduced = useReducedMotion() ?? false;
  const grid: Variants = reduced
    ? { hidden: {}, show: {}, exit: {} }
    : {
        hidden: {},
        show: { transition: { staggerChildren: Math.min(0.025, 0.16 / Math.max(1, cards)), delayChildren: 0.02 } },
        exit: { transition: { staggerChildren: 0, staggerDirection: -1 } },
      };
  const item: Variants = reduced
    ? { hidden: { opacity: 1, x: 0, y: 0, scale: 1 }, show: { opacity: 1, x: 0, y: 0, scale: 1, transition: { duration: 0 } }, exit: { opacity: 1 } }
    : {
        hidden: (d: Dir) => ({ opacity: 0, x: d.x, y: d.y, scale: 0.995 }),
        show: { opacity: 1, x: 0, y: 0, scale: 1, transition: { ...spring, opacity: { duration: 0.2, ease: cardEase } } },
        exit: { opacity: 1, x: 0, y: 0, scale: 1, transition: { duration: 0 } },
      };
  /** Page title: fades down a few pixels on arrival. */
  const head = (leaving: boolean) => ({
    initial: reduced ? false : { opacity: 0, y: -8 },
    animate: leaving && !reduced ? { opacity: 0, y: -8 } : { opacity: 1, y: 0 },
    transition: { duration: leaving ? 0.12 : 0.2, ease: cardEase },
  });
  /** Kit hover for small cards: a short lift. */
  const lift = reduced ? undefined : { y: -4, transition: { duration: 0.25, ease: cardEase } };
  return { reduced, grid, item, head, lift };
}
