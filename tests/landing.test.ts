import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { landingFaqs, landingJsonLd, landingPlans, landingTemplateBadge, landingTemplateMood, landingTemplateOrder } from "@/domain/landing";
import { templateKeys } from "@/domain/templates";
import { planIncludesTemplate } from "@/domain/template-entitlements";

describe("landing product alignment", () => {
  it("keeps FAQ, JSON-LD and template badges on the live entitlement rules", () => {
    const faq = landingFaqs.find((item) => item.q === "Quali template sono inclusi nel piano?");
    expect(faq?.a).toContain("Swiss Minimal e Studio Editorial");
    expect(faq?.a).toContain("5 template originali");
    expect(faq?.a).toContain("tutti gli 11");
    expect(faq?.a).toContain("2 € una tantum");
    expect(faq?.a).not.toMatch(/inclusi in ogni piano/i);

    expect(landingTemplateBadge("minimal")).toBe("Incluso in Starter");
    expect(landingTemplateBadge("studio")).toBe("Incluso in Starter");
    expect(landingTemplateBadge("bold")).toBe("Incluso in Pro");
    expect(landingTemplateBadge("vulcano")).toBe("Business o 2 € una tantum");

    expect(landingTemplateOrder).toEqual([...templateKeys]);
    expect(Object.keys(landingTemplateMood).sort()).toEqual([...templateKeys].sort());
    expect(templateKeys.filter((key) => planIncludesTemplate("starter", key))).toHaveLength(2);
    expect(templateKeys.filter((key) => planIncludesTemplate("pro", key))).toHaveLength(5);
  });

  it("shows live plan templates on the public pricing cards and hides upcoming badges", () => {
    const cards = landingPlans();
    expect(cards.find((plan) => plan.id === "starter")?.includes.some((item) => item.label === "2 template inclusi")).toBe(true);
    expect(cards.find((plan) => plan.id === "pro")?.includes.some((item) => item.label === "5 template inclusi")).toBe(true);
    expect(cards.find((plan) => plan.id === "business")?.includes.some((item) => item.label === "Tutti i template, anche quelli futuri")).toBe(true);
    expect(cards.every((plan) => plan.includes.every((item) => item.soon === false))).toBe(true);
    expect(JSON.stringify(cards)).not.toContain("In arrivo");
    expect(JSON.stringify(cards)).not.toContain("Template personalizzati");
  });

  it("emits SoftwareApplication offers and FAQPage from the same sources", () => {
    const jsonLd = landingJsonLd();
    const app = jsonLd["@graph"].find((node) => node["@type"] === "SoftwareApplication");
    const faq = jsonLd["@graph"].find((node) => node["@type"] === "FAQPage");
    expect(app && "offers" in app ? app.offers : []).toHaveLength(3);
    expect(faq && "mainEntity" in faq ? faq.mainEntity : []).toHaveLength(landingFaqs.length);
    expect(JSON.stringify(jsonLd)).toContain("Piano Pro");
  });

  it("shows uncropped A4 template covers without a nested gallery scroller", () => {
    const css = readFileSync("src/styles/landing.css", "utf8");
    const gallery = readFileSync("src/components/landing/template-gallery.tsx", "utf8");
    expect(css).toContain("aspect-ratio: 1 / 1.414");
    expect(css).toContain("object-fit: contain");
    expect(css).not.toContain("max-height: min(62vh, 560px)");
    expect(css).not.toMatch(/\.lp-gallery-preview img \{[\s\S]*object-fit: cover/);
    expect(css).not.toContain(".lp-gallery-strip");
    expect(gallery).toContain('useState<TemplateKey>(DEFAULT_TEMPLATE)');
    expect(gallery).toContain('"terra"');
  });

  it("uses 2026 mock quote codes on the public landing", () => {
    const landing = readFileSync("src/components/landing/landing.tsx", "utf8");
    const hero = readFileSync("src/components/landing/hero-stage.tsx", "utf8");
    expect(landing).toContain("LANDING_QUOTE_CODE");
    expect(hero).toContain("LANDING_QUOTE_CODE");
    expect(landing).not.toContain("PRE-2025-001");
    expect(hero).not.toContain("PRE-2025-001");
    expect(readFileSync("src/domain/landing.ts", "utf8")).toContain("PRE-2026-001");
  });
});
