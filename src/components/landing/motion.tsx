"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, useGSAP);

declare global {
  interface Window {
    __lpReady?: boolean;
  }
}

/**
 * Landing motion only: Lenis, a short hero entrance, scroll reveals and parallax.
 * The markup stays in the server tree so Next.js does not serialize the full page as client children.
 * Markup is fully visible without JS; the hero is hidden only while `html.lp-motion` is set by the
 * inline boot script (which also bails out for prefers-reduced-motion and after a failsafe timeout).
 */
export function LandingMotion() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const found = root.current?.closest(".lp") ?? document.querySelector(".lp");
      if (!(found instanceof HTMLElement)) return;
      const el = found;
      window.__lpReady = true;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const html = document.documentElement;
      const q = gsap.utils.selector(el);

      if (reduce) {
        html.classList.remove("lp-motion");
        return;
      }

      const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      const onAnchor = (event: MouseEvent) => {
        const link = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="#"]');
        if (!link) return;
        const target = link.getAttribute("href");
        if (!target || target === "#") return;
        const node = document.querySelector(target);
        if (!node) return;
        event.preventDefault();
        lenis.scrollTo(node as HTMLElement, { offset: -12, duration: 1.2 });
        history.replaceState(null, "", target);
      };
      el.addEventListener("click", onAnchor);

      const intro = gsap.timeline({ defaults: { ease: "expo.out" }, onStart: () => html.classList.remove("lp-motion") });
      intro
        .from(q(".lp-nav"), { y: -16, opacity: 0, duration: 0.36 }, 0)
        .from(q(".lp-hero-kicker"), { y: 10, opacity: 0, duration: 0.32 }, 0.04)
        .from(q(".lp-hero h1 .lp-line > span"), { yPercent: 110, duration: 0.42, stagger: 0.04 }, 0.05)
        .from(q(".lp-hero h1 .lp-mark"), { scale: 0.86, rotate: -4, opacity: 0, duration: 0.34, ease: "back.out(1.6)" }, 0.2)
        .from(q(".lp-hero-sub, .lp-hero-actions, .lp-hero-proof"), { y: 12, opacity: 0, duration: 0.34, stagger: 0.03 }, 0.16)
        .from(q(".lp-float"), { y: 28, opacity: 0, duration: 0.4, stagger: 0.04 }, 0.1)
        .from(q(".lp-hero-tabs, .lp-hero-switch"), { y: 10, opacity: 0, duration: 0.3, stagger: 0.04 }, 0.22);

      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px)", () => {
        const floats = q<HTMLElement>(".lp-float");
        const movers = floats.map((node) => {
          const depth = Number(node.dataset.depth ?? 1);
          return { x: gsap.quickTo(node, "x", { duration: 0.9, ease: "power3" }), y: gsap.quickTo(node, "y", { duration: 0.9, ease: "power3" }), depth };
        });
        const hero = el.querySelector<HTMLElement>(".lp-hero");
        const onMove = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          movers.forEach((m) => {
            m.x(nx * 18 * m.depth);
            m.y(ny * 14 * m.depth);
          });
        };
        hero?.addEventListener("pointermove", onMove);

        gsap.to(q(".lp-hero-copy"), { yPercent: 12, opacity: 0.35, ease: "none", scrollTrigger: { trigger: ".lp-hero", start: "top top", end: "bottom top", scrub: true } });
        gsap.to(q(".lp-hero-stage"), { yPercent: -6, ease: "none", scrollTrigger: { trigger: ".lp-hero", start: "top top", end: "bottom top", scrub: true } });

        return () => hero?.removeEventListener("pointermove", onMove);
      });

      const reveals = q<HTMLElement>("[data-reveal]");
      gsap.set(reveals, { y: 36, opacity: 0 });
      ScrollTrigger.batch(reveals, {
        start: "top 88%",
        once: true,
        onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 0.7, ease: "expo.out", stagger: 0.06, overwrite: true }),
      });

      q<HTMLElement>("[data-split]").forEach((heading) => {
        gsap.from(heading.querySelectorAll(".lp-line > span"), {
          yPercent: 110,
          duration: 0.7,
          ease: "expo.out",
          stagger: 0.05,
          scrollTrigger: { trigger: heading, start: "top 85%", once: true },
        });
      });

      const words = q<HTMLElement>(".lp-manifesto .lp-word");
      if (words.length) {
        gsap.fromTo(
          words,
          { opacity: 0.14 },
          { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: ".lp-manifesto", start: "top 75%", end: "bottom 55%", scrub: true } },
        );
      }

      q<SVGPathElement>(".lp-draw path").forEach((path) => {
        const length = path.getTotalLength();
        gsap.fromTo(
          path,
          { strokeDasharray: length, strokeDashoffset: length },
          { strokeDashoffset: 0, duration: 1.1, ease: "power2.out", scrollTrigger: { trigger: path, start: "top 85%", once: true } },
        );
      });

      gsap.from(q(".lp-chart-bar"), {
        scaleY: 0,
        transformOrigin: "50% 100%",
        duration: 0.8,
        ease: "expo.out",
        stagger: 0.04,
        scrollTrigger: { trigger: ".lp-chart", start: "top 85%", once: true },
      });

      q<HTMLElement>("[data-speed]").forEach((node) => {
        const speed = Number(node.dataset.speed);
        gsap.to(node, { yPercent: speed * -30, ease: "none", scrollTrigger: { trigger: node.parentElement ?? node, start: "top bottom", end: "bottom top", scrub: true } });
      });

      const bands = q<HTMLElement>(".lp-band-track");
      const skew = gsap.quickTo(bands, "skewX", { duration: 0.5, ease: "power3" });
      ScrollTrigger.create({
        onUpdate: (self) => skew(gsap.utils.clamp(-8, 8, self.getVelocity() / -260)),
      });

      requestAnimationFrame(() => ScrollTrigger.refresh());

      return () => {
        el.removeEventListener("click", onAnchor);
        gsap.ticker.remove(raf);
        lenis.destroy();
        mm.revert();
        html.classList.remove("lp-motion");
      };
    },
    { scope: root },
  );

  return <div ref={root} hidden />;
}

/** Runs before paint: hides the hero for its entrance, unless reduced motion. Failsafe after 3 s. */
export const landingBootScript = `(function(){try{var d=document.documentElement;if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('lp-motion');setTimeout(function(){if(!window.__lpReady)d.classList.remove('lp-motion')},3000)}catch(e){}})();`;
