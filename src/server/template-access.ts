import "server-only";
import { and, eq } from "drizzle-orm";
import type { AppDatabase } from "@/db/client";
import { templates, workspaceTemplateUnlocks } from "@/db/schema";
import { createId } from "@/domain/ids";
import {
  TEMPLATE_LOCKED_MESSAGE,
  TEMPLATE_UNLOCK_AMOUNT_CENTS,
  planIncludesTemplate,
  templateEntitled,
  templateIncludedLabel,
} from "@/domain/template-entitlements";
import type { TemplateKey } from "@/domain/templates";

import { invalid, type Result } from "@/server/access";
import { loadWorkspaceEntitlement } from "@/server/entitlement";
import type { WorkspaceSummary } from "@/server/workspaces";

export type TemplateAccess = {
  planId: Awaited<ReturnType<typeof loadWorkspaceEntitlement>>["planId"];
  unlockedKeys: Set<string>;
};

export async function loadTemplateAccess(db: AppDatabase, workspace: WorkspaceSummary): Promise<TemplateAccess> {
  const [entitlement, unlocks] = await Promise.all([
    loadWorkspaceEntitlement(db, workspace),
    db
      .select({ key: templates.key })
      .from(workspaceTemplateUnlocks)
      .innerJoin(templates, eq(templates.id, workspaceTemplateUnlocks.templateId))
      .where(eq(workspaceTemplateUnlocks.workspaceId, workspace.id)),
  ]);
  return { planId: entitlement.planId, unlockedKeys: new Set(unlocks.map((row) => row.key)) };
}

export function templateRowAccess(access: TemplateAccess, key: TemplateKey) {
  const includedInPlan = planIncludesTemplate(access.planId, key);
  const unlocked = access.unlockedKeys.has(key);
  const locked = !templateEntitled({ plan: access.planId, key, unlockedKeys: access.unlockedKeys });
  return {
    locked,
    includedInPlan,
    unlocked,
    includedLabel: locked ? templateIncludedLabel(key) : null,
  };
}

export async function templateKeyFromId(db: AppDatabase, templateId: string): Promise<string | null> {
  const [row] = await db.select({ key: templates.key }).from(templates).where(eq(templates.id, templateId)).limit(1);
  return row?.key ?? null;
}

/**
 * A template may be used when the active plan includes it or the workspace bought the unlock.
 * `grandfatherTemplateId` keeps a quote that already stores that template usable after a plan change.
 */
export async function assertTemplateUsable(
  db: AppDatabase,
  workspace: WorkspaceSummary,
  templateId: string,
  grandfatherTemplateId?: string | null,
): Promise<Result<null>> {
  if (grandfatherTemplateId && grandfatherTemplateId === templateId) return { ok: true, value: null };
  const key = await templateKeyFromId(db, templateId);
  if (!key) return invalid("Template non trovato.");
  const access = await loadTemplateAccess(db, workspace);
  if (templateEntitled({ plan: access.planId, key, unlockedKeys: access.unlockedKeys })) return { ok: true, value: null };
  return invalid(TEMPLATE_LOCKED_MESSAGE);
}

export async function workspaceHasTemplateUnlock(db: AppDatabase, workspaceId: string, templateId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: workspaceTemplateUnlocks.id })
    .from(workspaceTemplateUnlocks)
    .where(and(eq(workspaceTemplateUnlocks.workspaceId, workspaceId), eq(workspaceTemplateUnlocks.templateId, templateId)))
    .limit(1);
  return Boolean(row);
}

/** Idempotent: a second fulfillment for the same workspace and template leaves the first row. */
export async function fulfillTemplateUnlock(
  db: AppDatabase,
  input: {
    workspaceId: string;
    templateId: string;
    stripeSessionId: string;
    amountCents?: number;
    now?: Date;
  },
): Promise<{ inserted: boolean }> {
  const now = input.now ?? new Date();
  const inserted = await db
    .insert(workspaceTemplateUnlocks)
    .values({
      id: createId(),
      workspaceId: input.workspaceId,
      templateId: input.templateId,
      stripeSessionId: input.stripeSessionId,
      amountCents: input.amountCents ?? TEMPLATE_UNLOCK_AMOUNT_CENTS,
      unlockedAt: now,
    })
    .onConflictDoNothing()
    .returning({ id: workspaceTemplateUnlocks.id });
  return { inserted: inserted.length > 0 };
}
