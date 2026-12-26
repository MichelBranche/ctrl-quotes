import "server-only";
import { eq } from "drizzle-orm";
import type { AppDatabase } from "@/db/client";
import { stripeProcessedEvents, subscriptions, templates, workspaces } from "@/db/schema";
import { createId } from "@/domain/ids";
import {
  isPaidCheckoutPlan,
  paidCheckoutPlanIds,
  paidPlanFromWorkspacePlan,
  stripePriceEnvNames,
  stripePriceLookupKeys,
  workspacePlanValue,
  type PaidCheckoutPlanId,
} from "@/domain/stripe-plans";
import { writeAuditLog } from "@/server/audit";
import {
  TEMPLATE_UNLOCK_AMOUNT_CENTS,
  TEMPLATE_UNLOCK_CURRENCY,
  TEMPLATE_UNLOCK_KIND,
} from "@/domain/template-entitlements";
import { fulfillTemplateUnlock } from "@/server/template-access";

export type StripeLikeEvent = {
  id: string;
  type: string;
  data: { object: object };
};

export type ApplyStripeEventResult = { applied: boolean; skipped: boolean; workspaceId: string | null };

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function metadataOf(object: Record<string, unknown>): Record<string, string> {
  const raw = object.metadata;
  if (!raw || typeof raw !== "object") return {};
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof value === "string") out[key] = value;
  }
  return out;
}

function unixToDate(value: unknown): Date | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return null;
  return new Date(value * 1000);
}

export function planFromStripeObject(
  object: Record<string, unknown>,
  env: Record<string, string | undefined> = process.env,
): PaidCheckoutPlanId | null {
  const meta = metadataOf(object);
  if (isPaidCheckoutPlan(meta.plan)) return meta.plan;
  const items = (object.items as { data?: Array<{ price?: Record<string, unknown> }> } | undefined)?.data ?? [];
  const price = items[0]?.price ?? (object.price as Record<string, unknown> | undefined);
  const lookup = asString(price?.lookup_key);
  const priceId = asString(price?.id);
  for (const planId of paidCheckoutPlanIds) {
    const keys = stripePriceLookupKeys[planId];
    if (lookup && (lookup === keys.monthly || lookup === keys.yearly)) return planId;
    const envs = stripePriceEnvNames[planId];
    if (priceId && (priceId === env[envs.monthly]?.trim() || priceId === env[envs.yearly]?.trim())) return planId;
  }
  return null;
}

function subscriptionStatus(value: string | null, fallback = "active"): string {
  if (!value) return fallback;
  return value;
}

async function existingWorkspaceId(db: AppDatabase, candidate: string | null): Promise<string | null> {
  if (!candidate) return null;
  const [row] = await db.select({ id: workspaces.id }).from(workspaces).where(eq(workspaces.id, candidate)).limit(1);
  return row?.id ?? null;
}

async function findWorkspaceId(
  db: AppDatabase,
  object: Record<string, unknown>,
): Promise<string | null> {
  const meta = metadataOf(object);
  const fromMeta = await existingWorkspaceId(db, meta.workspace_id ?? null);
  if (fromMeta) return fromMeta;
  const parent = object.subscription && typeof object.subscription === "object" ? (object.subscription as Record<string, unknown>) : null;
  const fromParent = await existingWorkspaceId(db, parent ? metadataOf(parent).workspace_id ?? null : null);
  if (fromParent) return fromParent;
  const subscriptionId =
    asString(object.subscription) ??
    (object.object === "subscription" ? asString(object.id) : null);
  const customerId = asString(object.customer);
  if (subscriptionId) {
    const [row] = await db
      .select({ workspaceId: subscriptions.workspaceId })
      .from(subscriptions)
      .where(eq(subscriptions.stripeSubscriptionId, subscriptionId))
      .limit(1);
    if (row) return row.workspaceId;
  }
  if (customerId) {
    const [row] = await db
      .select({ workspaceId: subscriptions.workspaceId })
      .from(subscriptions)
      .where(eq(subscriptions.stripeCustomerId, customerId))
      .limit(1);
    if (row) return row.workspaceId;
  }
  return null;
}

async function upsertSubscription(
  db: AppDatabase,
  input: {
    workspaceId: string;
    customerId: string | null;
    subscriptionId: string | null;
    status: string;
    plan: PaidCheckoutPlanId | null;
    periodEnd: Date | null;
    cancelAtPeriodEnd: boolean;
    priceId: string | null;
    now: Date;
  },
): Promise<void> {
  const [existing] = await db
    .select({ id: subscriptions.id })
    .from(subscriptions)
    .where(eq(subscriptions.workspaceId, input.workspaceId))
    .limit(1);
  const values = {
    stripeCustomerId: input.customerId,
    stripeSubscriptionId: input.subscriptionId,
    status: input.status,
    plan: input.plan,
    periodEnd: input.periodEnd,
    cancelAtPeriodEnd: input.cancelAtPeriodEnd,
    stripePriceId: input.priceId,
    updatedAt: input.now,
  };
  if (existing) {
    await db.update(subscriptions).set(values).where(eq(subscriptions.id, existing.id));
    return;
  }
  await db.insert(subscriptions).values({
    id: createId(),
    workspaceId: input.workspaceId,
    createdAt: input.now,
    ...values,
  });
}

async function applyWorkspacePlan(
  db: AppDatabase,
  workspaceId: string,
  plan: PaidCheckoutPlanId | null,
  now: Date,
): Promise<void> {
  const [workspace] = await db.select({ id: workspaces.id }).from(workspaces).where(eq(workspaces.id, workspaceId)).limit(1);
  if (!workspace) return;
  await db
    .update(workspaces)
    .set({
      plan: plan ? workspacePlanValue(plan) : "free",
      updatedAt: now,
    })
    .where(eq(workspaces.id, workspaceId));
}

/**
 * Applies a verified Stripe event. Idempotent on event id. Never deletes memberships
 * when a plan downgrades or is canceled.
 */
export async function applyStripeEvent(
  db: AppDatabase,
  event: StripeLikeEvent,
  env: Record<string, string | undefined> = process.env,
  now = new Date(),
): Promise<ApplyStripeEventResult> {
  try {
    await db.insert(stripeProcessedEvents).values({
      eventId: event.id,
      type: event.type,
      workspaceId: null,
      createdAt: now,
    });
  } catch {
    return { applied: false, skipped: true, workspaceId: null };
  }

  try {
    return await applyRecordedStripeEvent(db, event, env, now);
  } catch (error) {
    await db.delete(stripeProcessedEvents).where(eq(stripeProcessedEvents.eventId, event.id));
    throw error;
  }
}

function sessionPaid(object: Record<string, unknown>): boolean {
  const payment = asString(object.payment_status);
  const status = asString(object.status);
  if (payment && payment !== "paid" && payment !== "no_payment_required") return false;
  if (status && status !== "complete") return false;
  return true;
}

/** Unlocks one template after a paid Checkout session. Safe to call from the webhook and from the return URL. */
export async function applyTemplateUnlockSession(
  db: AppDatabase,
  object: Record<string, unknown>,
  now = new Date(),
): Promise<ApplyStripeEventResult> {
  const meta = metadataOf(object);
  if (meta.kind !== TEMPLATE_UNLOCK_KIND) return { applied: false, skipped: true, workspaceId: meta.workspace_id ?? null };
  if (asString(object.mode) && asString(object.mode) !== "payment") {
    return { applied: false, skipped: true, workspaceId: meta.workspace_id ?? null };
  }
  if (!sessionPaid(object)) return { applied: false, skipped: true, workspaceId: meta.workspace_id ?? null };

  const workspaceId = await existingWorkspaceId(db, meta.workspace_id ?? asString(object.client_reference_id));
  const templateId = meta.template_id ?? null;
  const sessionId = asString(object.id);
  const currency = asString(object.currency);
  const amount = typeof object.amount_total === "number" ? object.amount_total : null;
  if (!workspaceId || !templateId || !sessionId) return { applied: false, skipped: true, workspaceId };
  if (currency && currency !== TEMPLATE_UNLOCK_CURRENCY) return { applied: false, skipped: true, workspaceId };
  if (amount != null && amount !== TEMPLATE_UNLOCK_AMOUNT_CENTS) return { applied: false, skipped: true, workspaceId };

  const [template] = await db.select({ id: templates.id }).from(templates).where(eq(templates.id, templateId)).limit(1);
  if (!template) return { applied: false, skipped: true, workspaceId };

  const result = await fulfillTemplateUnlock(db, {
    workspaceId,
    templateId,
    stripeSessionId: sessionId,
    amountCents: amount ?? TEMPLATE_UNLOCK_AMOUNT_CENTS,
    now,
  });
  if (result.inserted) {
    await writeAuditLog(db, {
      workspaceId,
      action: "billing.template_unlocked",
      entityType: "template",
      entityId: templateId,
      meta: { stripeSessionId: sessionId, amountCents: amount ?? TEMPLATE_UNLOCK_AMOUNT_CENTS },
    });
  }
  return { applied: result.inserted, skipped: !result.inserted, workspaceId };
}

async function applyRecordedStripeEvent(
  db: AppDatabase,
  event: StripeLikeEvent,
  env: Record<string, string | undefined>,
  now: Date,
): Promise<ApplyStripeEventResult> {
  const object = (event.data.object ?? {}) as Record<string, unknown>;
  let workspaceId: string | null = null;
  let applied = false;

  if (event.type === "checkout.session.completed") {
    const meta = metadataOf(object);
    if (meta.kind === TEMPLATE_UNLOCK_KIND) {
      const unlocked = await applyTemplateUnlockSession(db, object, now);
      workspaceId = unlocked.workspaceId;
      applied = unlocked.applied;
    } else if (meta.quote_id || asString(object.mode) === "payment") {
      // Quote payments on a connected account belong to the Connect webhook.
      return { applied: false, skipped: true, workspaceId: meta.workspace_id ?? null };
    } else {
      workspaceId = await findWorkspaceId(db, object);
      const metaPlan = meta.plan;
      const plan = isPaidCheckoutPlan(metaPlan) ? metaPlan : planFromStripeObject(object, env);
      const subscriptionId = asString(object.subscription);
      const customerId = asString(object.customer);
      if (workspaceId) {
        await upsertSubscription(db, {
          workspaceId,
          customerId,
          subscriptionId,
          status: "active",
          plan,
          periodEnd: null,
          cancelAtPeriodEnd: false,
          priceId: null,
          now,
        });
        await applyWorkspacePlan(db, workspaceId, plan, now);
        applied = true;
      }
    }
  } else if (event.type === "customer.subscription.created" || event.type === "customer.subscription.updated") {
    workspaceId = await findWorkspaceId(db, object);
    const status = subscriptionStatus(asString(object.status));
    const plan = planFromStripeObject(object, env);
    const canceled = status === "canceled" || status === "incomplete_expired";
    const items = (object.items as { data?: Array<{ price?: Record<string, unknown> }> } | undefined)?.data ?? [];
    if (workspaceId) {
      await upsertSubscription(db, {
        workspaceId,
        customerId: asString(object.customer),
        subscriptionId: asString(object.id),
        status,
        plan: canceled ? plan : plan,
        periodEnd: unixToDate(object.current_period_end),
        cancelAtPeriodEnd: Boolean(object.cancel_at_period_end),
        priceId: asString(items[0]?.price?.id),
        now,
      });
      await applyWorkspacePlan(db, workspaceId, canceled ? null : plan, now);
      applied = true;
    }
  } else if (event.type === "customer.subscription.deleted") {
    workspaceId = await findWorkspaceId(db, object);
    if (workspaceId) {
      await upsertSubscription(db, {
        workspaceId,
        customerId: asString(object.customer),
        subscriptionId: asString(object.id),
        status: "canceled",
        plan: planFromStripeObject(object, env),
        periodEnd: unixToDate(object.current_period_end),
        cancelAtPeriodEnd: false,
        priceId: null,
        now,
      });
      await applyWorkspacePlan(db, workspaceId, null, now);
      applied = true;
    }
  } else if (event.type === "invoice.payment_failed") {
    const subscriptionId = asString(object.subscription);
    const invoice = object;
    workspaceId = await findWorkspaceId(db, invoice);
    if (workspaceId) {
      const [existing] = await db.select().from(subscriptions).where(eq(subscriptions.workspaceId, workspaceId)).limit(1);
      const plan =
        existing?.plan && isPaidCheckoutPlan(existing.plan)
          ? existing.plan
          : paidPlanFromWorkspacePlan(
              (await db.select({ plan: workspaces.plan }).from(workspaces).where(eq(workspaces.id, workspaceId)).limit(1))[0]
                ?.plan ?? "free",
            );
      await upsertSubscription(db, {
        workspaceId,
        customerId: asString(object.customer) ?? existing?.stripeCustomerId ?? null,
        subscriptionId: subscriptionId ?? existing?.stripeSubscriptionId ?? null,
        status: "past_due",
        plan,
        periodEnd: existing?.periodEnd ?? null,
        cancelAtPeriodEnd: existing?.cancelAtPeriodEnd ?? false,
        priceId: existing?.stripePriceId ?? null,
        now,
      });
      applied = true;
    }
  }

  if (workspaceId) {
    await db
      .update(stripeProcessedEvents)
      .set({ workspaceId })
      .where(eq(stripeProcessedEvents.eventId, event.id));
    if (applied) {
      await writeAuditLog(db, {
        workspaceId,
        action: `billing.${event.type.replaceAll(".", "_")}`,
        entityType: "subscription",
        entityId: workspaceId,
      });
    }
  }

  return { applied, skipped: false, workspaceId };
}
