"use client";

import { createContext, useCallback, useContext, useState, type ComponentProps, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

/**
 * Visit-keyed entrance for card sections (Abbonamento, Impostazioni, elenchi).
 *
 * Every visit to a view gets a new `visit` number; the view keys its card grid on it, so the cards
 * ease in again even when Next 16 reveals a route it kept hidden in the DOM (back/forward, or a view
 * seen before). Navigation is never delayed: links push immediately and the entrance plays on arrival.
 */

type Ctx = { visit: number; leaving: boolean; navigate: (href: string) => void };
const SectionTransitionContext = createContext<Ctx>({ visit: 0, leaving: false, navigate: () => {} });

export function SectionTransitionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  // Derived from the path during render (React's "adjust state on prop change" pattern), not in an effect.
  const [nav, setNav] = useState({ path: pathname, visit: 0 });
  if (nav.path !== pathname) {
    setNav({ path: pathname, visit: nav.visit + 1 });
  }

  const navigate = useCallback(
    (href: string) => {
      if (href === pathname) return;
      router.push(href);
    },
    [pathname, router],
  );

  return <SectionTransitionContext.Provider value={{ visit: nav.visit, leaving: false, navigate }}>{children}</SectionTransitionContext.Provider>;
}

export function useSectionTransition(): Ctx {
  return useContext(SectionTransitionContext);
}

/**
 * True while a view's cards are easing in after a visit. Containers clip overflow only then, and keep
 * it visible at rest so card shadows are never cut. Call `settle` from the grid's onAnimationComplete("show").
 */
export function useMoving(): { moving: boolean; settle: (definition: unknown) => void } {
  const { visit } = useSectionTransition();
  const [settled, setSettled] = useState(-1);
  return { moving: settled !== visit, settle: (definition) => definition === "show" && setSettled(visit) };
}

/** next/link that still prefetches; navigation is immediate. */
export function SectionLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  return <Link href={href} prefetch {...props} />;
}
