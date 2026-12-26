"use server";

import { isBillingInterval, type BillingInterval } from "@/domain/plans";
import { requireContext } from "@/server/context";
import { toAction, type ActionResult } from "@/server/actions/result";
import { resolvePublicBaseUrl } from "@/domain/public-url";
import { createCheckoutSession, createPortalSession, createTemplateUnlockCheckout } from "@/server/stripe/checkout";

function originFromRequest(): string {
  return resolvePublicBaseUrl(process.env);
}

export async function startCheckoutAction(planId: string, interval: BillingInterval = "monthly"): Promise<ActionResult<{ url: string }>> {
  const { db, actor } = await requireContext();
  const cycle = isBillingInterval(interval) ? interval : "monthly";
  const result = await createCheckoutSession(db, actor, planId, originFromRequest(), cycle);
  return toAction(result);
}

export async function startTemplateUnlockAction(templateId: string): Promise<ActionResult<{ url: string }>> {
  const { db, actor } = await requireContext();
  const result = await createTemplateUnlockCheckout(db, actor, templateId.slice(0, 64), originFromRequest());
  return toAction(result);
}

export async function startPortalAction(): Promise<ActionResult<{ url: string }>> {
  const { db, actor } = await requireContext();
  const result = await createPortalSession(db, actor, originFromRequest());
  return toAction(result);
}
