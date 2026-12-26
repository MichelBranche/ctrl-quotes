"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";

type Cta = { kind: "accept" | "pay"; label: string; target: string };

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollToTarget(id: string) {
  const node = document.getElementById(id);
  if (!node) return;
  node.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
}

export function PublicQuoteBar({
  total,
  pdfHref,
  cta,
}: {
  total: string;
  pdfHref: string;
  cta: Cta | null;
}) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!cta) return;
    const node = document.getElementById(cta.target);
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setHidden(Boolean(entry?.isIntersecting)),
      { root: null, threshold: 0.28, rootMargin: "0px 0px -12% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [cta]);

  function onCta() {
    if (!cta) return;
    if (cta.kind === "accept") {
      window.dispatchEvent(new Event("ctrl:open-sign"));
      window.requestAnimationFrame(() => scrollToTarget(cta.target));
      return;
    }
    scrollToTarget(cta.target);
  }

  return (
    <div className={hidden ? "pq-bar is-away" : "pq-bar"} aria-label="Totale e azione" aria-hidden={hidden || undefined}>
      <div>
        <small>Totale IVA inclusa</small>
        <strong className="pq-bar-total">{total}</strong>
      </div>
      {cta ? (
        <button type="button" className="pq-btn dark" onClick={onCta}>
          {cta.label}
        </button>
      ) : (
        <a className="pq-btn dark" href={pdfHref} download>
          <Download size={16} aria-hidden="true" /> PDF
        </a>
      )}
    </div>
  );
}
