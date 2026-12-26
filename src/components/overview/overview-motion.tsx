"use client";

import type { ComponentProps, ReactNode } from "react";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { useMoving, useSectionTransition } from "@/components/motion/section-transition";
import { cn } from "@/lib/cn";

/*
 * Overview "build up / tear down" (same system as Impostazioni and Abbonamento, see section-transition.tsx).
 * The page stays a server component: these wrappers only add motion around its server-rendered sections.
 * Entering: on first load and on every return (also back/forward), keyed on the visit. Leaving: any in-app link.
 */

type Dir = { x: number; y: number };
export const ovDirs = {
  hero: { x: -10, y: 0 },
  setup: { x: 10, y: 0 },
  kpi1: { x: 0, y: 12 },
  kpi2: { x: 0, y: 12 },
  kpi3: { x: 10, y: 0 },
  quotes: { x: -10, y: 0 },
  templates: { x: 0, y: 12 },
} satisfies Record<string, Dir>;

const ease = [0.16, 1, 0.3, 1] as const;
const spring = { type: "spring", stiffness: 420, damping: 36, mass: 0.7 } as const;

function useOvMotion() {
  const reduced = useReducedMotion() ?? false;
  const { leaving } = useSectionTransition();
  const grid: Variants = reduced
    ? { hidden: {}, show: {}, exit: {} }
    : { hidden: {}, show: { transition: { staggerChildren: 0.025, delayChildren: 0.02 } }, exit: { transition: { staggerChildren: 0, staggerDirection: -1 } } };
  const item: Variants = reduced
    ? { hidden: { opacity: 1, x: 0, y: 0, scale: 1 }, show: { opacity: 1, x: 0, y: 0, scale: 1, transition: { duration: 0 } }, exit: { opacity: 1 } }
    : {
        hidden: (d: Dir = { x: 0, y: 12 }) => ({ opacity: 0, x: d.x, y: d.y, scale: 0.995 }),
        show: { opacity: 1, x: 0, y: 0, scale: 1, transition: { ...spring, opacity: { duration: 0.2, ease } } },
        exit: { opacity: 1, x: 0, y: 0, scale: 1, transition: { duration: 0 } },
      };
  const lift = reduced || leaving ? undefined : { y: -4, transition: { duration: 0.25, ease } };
  return { reduced, leaving, grid, item, lift };
}

/** Provider: the app shell's (section-transition.tsx). */
export function OverviewMotion({ children }: { children: ReactNode }) {
  const m = useOvMotion();
  const { visit, leaving } = useSectionTransition();
  const { moving, settle } = useMoving();
  return (
    <div className={cn("ov-stage", moving && "is-moving")}>
      <motion.div key={visit} className={cn("ov", leaving && "is-leaving")} variants={m.grid} initial="hidden" animate={leaving ? "exit" : "show"} onAnimationComplete={settle}>
        {children}
      </motion.div>
    </div>
  );
}

/** Page header: fades and drops in, rises out. */
export function OvHead({ children, className }: { children: ReactNode; className: string }) {
  const m = useOvMotion();
  const variants: Variants = m.reduced
    ? { hidden: { opacity: 1 }, show: { opacity: 1 }, exit: { opacity: 1 } }
    : { hidden: { opacity: 0, y: -8 }, show: { opacity: 1, y: 0, transition: { duration: 0.2, ease } }, exit: { opacity: 1, y: 0, transition: { duration: 0 } } };
  return (
    <motion.header className={className} variants={variants}>
      {children}
    </motion.header>
  );
}

/** A card of the Overview: flies in from `dir`, lifts on hover (kit). */
export function OvCard({ dir, lift = true, className, children, ...rest }: { dir: Dir; lift?: boolean; className: string; children: ReactNode } & Pick<ComponentProps<"section">, "aria-labelledby">) {
  const m = useOvMotion();
  return (
    <motion.section className={className} variants={m.item} custom={dir} whileHover={lift ? m.lift : undefined} {...rest}>
      {children}
    </motion.section>
  );
}

/** Groups (rows) pass the variants through to their cards. */
export function OvRow({ className, children }: { className: string; children: ReactNode }) {
  return (
    <motion.div className={className} variants={{ hidden: {}, show: { transition: { staggerChildren: 0.025 } }, exit: { transition: { staggerChildren: 0, staggerDirection: -1 } } }}>
      {children}
    </motion.div>
  );
}
