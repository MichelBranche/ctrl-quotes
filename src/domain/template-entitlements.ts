import type { PlanId } from "@/domain/plans";
import type { TemplateKey } from "@/domain/templates";

/** One-time workspace unlock for a single template that the active plan does not include. */
export const TEMPLATE_UNLOCK_AMOUNT_CENTS = 200;
export const TEMPLATE_UNLOCK_CURRENCY = "eur";
export const TEMPLATE_UNLOCK_KIND = "template_unlock";

/** Templates included in Starter, and in the card-free trial that uses Starter limits. */
export const starterTemplateKeys = ["minimal", "studio"] as const satisfies readonly TemplateKey[];

/** The five original templates. Pro includes these; later additions stay outside Pro. */
export const proTemplateKeys = ["minimal", "studio", "editorial", "corporate", "bold"] as const satisfies readonly TemplateKey[];

export const TEMPLATE_LOCKED_MESSAGE =
  "Questo template non è incluso nel tuo piano. Sbloccalo per 2 € oppure passa a un piano superiore.";

/**
 * Business includes every template in the registry, including ones added later.
 * Starter and Pro use explicit lists so a new key is not granted to those plans by accident.
 */
export function planIncludesTemplate(plan: PlanId, key: string): boolean {
  if (plan === "business") return key.length > 0;
  if (plan === "pro") return (proTemplateKeys as readonly string[]).includes(key);
  return (starterTemplateKeys as readonly string[]).includes(key);
}

/** Lowest plan that includes the template, or null when only a purchase unlocks it. */
export function planThatIncludesTemplate(key: string): PlanId | null {
  if (planIncludesTemplate("starter", key)) return "starter";
  if (planIncludesTemplate("pro", key)) return "pro";
  if (planIncludesTemplate("business", key)) return "business";
  return null;
}

export function templateIncludedLabel(key: string): string | null {
  const plan = planThatIncludesTemplate(key);
  if (plan === "pro") return "Incluso nel Piano Pro";
  if (plan === "business") return "Incluso nel Piano Business";
  return null;
}

export function templateEntitled(input: {
  plan: PlanId;
  key: string;
  unlockedKeys: ReadonlySet<string> | readonly string[];
}): boolean {
  if (planIncludesTemplate(input.plan, input.key)) return true;
  const unlocked = input.unlockedKeys instanceof Set ? input.unlockedKeys : new Set(input.unlockedKeys);
  return unlocked.has(input.key);
}
