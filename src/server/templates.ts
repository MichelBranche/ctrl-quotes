import { and, asc, eq } from "drizzle-orm";
import type { AppDatabase } from "@/db/client";
import { templateFavorites, templates } from "@/db/schema";
import { templateIdFor, templateInfo, templateOrder, type TemplateKey } from "@/domain/templates";
import { authorize, notFound, ok, type Actor, type Result } from "@/server/access";
import { writeAuditLog } from "@/server/audit";
import { getWorkspaceConfig, upsertSettings } from "@/server/settings";
import { assertTemplateUsable, loadTemplateAccess, templateRowAccess } from "@/server/template-access";
import { getWorkspaceForUser } from "@/server/workspaces";

export type { TemplateKey };

export type TemplateRow = {
  id: string;
  key: TemplateKey;
  name: string;
  description: string;
  isFavorite: boolean;
  isDefault: boolean;
  locked: boolean;
  includedInPlan: boolean;
  unlocked: boolean;
  includedLabel: string | null;
};

const order: TemplateKey[] = templateOrder;

function asKey(value: string): TemplateKey | null {
  return (order as string[]).includes(value) ? (value as TemplateKey) : null;
}

export async function listTemplates(db: AppDatabase, actor: Actor): Promise<Result<TemplateRow[]>> {
  const config = await getWorkspaceConfig(db, actor);
  if (!config.ok) return config;
  const workspace = await getWorkspaceForUser(db, actor.userId, actor.workspaceId);
  if (!workspace) return notFound("Workspace non trovato.");
  const access = await loadTemplateAccess(db, workspace);
  const [rows, favorites] = await Promise.all([
    db.select().from(templates).orderBy(asc(templates.createdAt)),
    db
      .select({ templateId: templateFavorites.templateId })
      .from(templateFavorites)
      .where(eq(templateFavorites.workspaceId, actor.workspaceId)),
  ]);
  const favoriteIds = new Set(favorites.map((row) => row.templateId));
  const defaultId = config.value.settings.defaultTemplateId ?? templateIdFor("minimal");
  return ok(
    rows
      .flatMap((row) => {
        const key = asKey(row.key);
        if (!key) return [];
        return [
          {
            id: row.id,
            key,
            // Names and descriptions live in code, so the redesign needs no data migration.
            name: templateInfo[key].name,
            description: templateInfo[key].description,
            isFavorite: favoriteIds.has(row.id),
            isDefault: row.id === defaultId,
            ...templateRowAccess(access, key),
          },
        ];
      })
      .sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key)),
  );
}

async function templateExists(db: AppDatabase, templateId: string) {
  const rows = await db.select({ id: templates.id }).from(templates).where(eq(templates.id, templateId));
  return rows.length > 0;
}

export async function toggleFavorite(
  db: AppDatabase,
  actor: Actor,
  templateId: string,
): Promise<Result<{ favorite: boolean }>> {
  const access = await authorize(db, actor, "templates.favorite");
  if (!access.ok) return access;
  if (!(await templateExists(db, templateId))) return notFound("Template non trovato.");
  const removed = await db
    .delete(templateFavorites)
    .where(and(eq(templateFavorites.workspaceId, actor.workspaceId), eq(templateFavorites.templateId, templateId)))
    .returning({ id: templateFavorites.templateId });
  if (removed.length > 0) return ok({ favorite: false });
  await db
    .insert(templateFavorites)
    .values({ workspaceId: actor.workspaceId, templateId, createdAt: new Date() })
    .onConflictDoNothing();
  return ok({ favorite: true });
}

export async function setDefaultTemplate(db: AppDatabase, actor: Actor, templateId: string): Promise<Result<null>> {
  const access = await authorize(db, actor, "templates.default");
  if (!access.ok) return access;
  if (!(await templateExists(db, templateId))) return notFound("Template non trovato.");
  const usable = await assertTemplateUsable(db, access.value, templateId);
  if (!usable.ok) return usable;
  await upsertSettings(db, actor.workspaceId, { defaultTemplateId: templateId });
  await writeAuditLog(db, {
    workspaceId: actor.workspaceId,
    actorUserId: actor.userId,
    action: "template.default_set",
    entityType: "template",
    entityId: templateId,
  });
  return ok(null);
}
