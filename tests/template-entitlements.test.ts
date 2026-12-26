import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import type { AppDatabase } from "@/db/client";
import { quotes, workspaceTemplateUnlocks, workspaces } from "@/db/schema";
import { planIncludesTemplate, templateEntitled } from "@/domain/template-entitlements";
import { templateKeys } from "@/domain/templates";
import { createClient } from "@/server/clients";
import { createQuote, getQuoteEditor, saveDraft } from "@/server/quotes";
import { applyStripeEvent } from "@/server/stripe/webhook";
import { assertTemplateUsable, fulfillTemplateUnlock, loadTemplateAccess } from "@/server/template-access";
import { listTemplates, setDefaultTemplate } from "@/server/templates";
import { getWorkspaceForUser } from "@/server/workspaces";
import { ownerWithWorkspace } from "./helpers/actors";
import { createTestDb } from "./helpers/db";

function must<T>(result: { ok: true; value: T } | { ok: false; message: string }): T {
  if (!result.ok) throw new Error(result.message);
  return result.value;
}

describe("template inclusi nel piano", () => {
  it("Starter ha solo Swiss Minimal e Studio Editorial", () => {
    expect(templateKeys.filter((key) => planIncludesTemplate("starter", key))).toEqual(["minimal", "studio"]);
  });

  it("Pro ha i cinque template originali", () => {
    expect(templateKeys.filter((key) => planIncludesTemplate("pro", key))).toEqual(["minimal", "studio", "editorial", "corporate", "bold"]);
  });

  it("Business include ogni template del registro, anche una chiave aggiunta dopo", () => {
    for (const key of templateKeys) expect(planIncludesTemplate("business", key)).toBe(true);
    expect(planIncludesTemplate("business", "future-atelier")).toBe(true);
    expect(planIncludesTemplate("pro", "future-atelier")).toBe(false);
    expect(planIncludesTemplate("starter", "future-atelier")).toBe(false);
  });

  it("un acquisto sblocca un template fuori piano", () => {
    expect(templateEntitled({ plan: "starter", key: "bold", unlockedKeys: [] })).toBe(false);
    expect(templateEntitled({ plan: "starter", key: "bold", unlockedKeys: ["bold"] })).toBe(true);
    expect(templateEntitled({ plan: "starter", key: "minimal", unlockedKeys: [] })).toBe(true);
  });
});

describe("sblocco template e controlli sul server", () => {
  let db: AppDatabase;
  let owner: { userId: string; workspaceId: string };
  let clientId: string;

  beforeEach(async () => {
    db = await createTestDb();
    owner = await ownerWithWorkspace(db, "lock@example.com", "Studio Lock");
    clientId = must(await createClient(db, owner, { kind: "privato", name: "Cliente Lock" })).id;
  });

  it("elenca tutti i template e segna quelli bloccati sul piano di prova", async () => {
    const list = must(await listTemplates(db, owner));
    expect(list).toHaveLength(templateKeys.length);
    expect(list.filter((row) => !row.locked).map((row) => row.key)).toEqual(["minimal", "studio"]);
    expect(list.find((row) => row.key === "editorial")?.locked).toBe(true);
    expect(list.find((row) => row.key === "vulcano")?.includedLabel).toBe("Incluso nel Piano Business");
  });

  it("salva lo sblocco una sola volta e lo rende utilizzabile", async () => {
    const first = await fulfillTemplateUnlock(db, {
      workspaceId: owner.workspaceId,
      templateId: "tpl_bold",
      stripeSessionId: "cs_test_1",
      amountCents: 200,
    });
    const second = await fulfillTemplateUnlock(db, {
      workspaceId: owner.workspaceId,
      templateId: "tpl_bold",
      stripeSessionId: "cs_test_2",
      amountCents: 200,
    });
    expect(first.inserted).toBe(true);
    expect(second.inserted).toBe(false);
    expect(await db.select().from(workspaceTemplateUnlocks)).toHaveLength(1);

    const workspace = await getWorkspaceForUser(db, owner.userId, owner.workspaceId);
    const access = await loadTemplateAccess(db, workspace!);
    expect(access.unlockedKeys.has("bold")).toBe(true);
    expect((await assertTemplateUsable(db, workspace!, "tpl_bold")).ok).toBe(true);
    expect((await setDefaultTemplate(db, owner, "tpl_bold")).ok).toBe(true);
  });

  it("il webhook di checkout sblocca il template e ignora un secondo evento uguale", async () => {
    const session = {
      id: "cs_unlock_1",
      object: "checkout.session",
      mode: "payment",
      status: "complete",
      payment_status: "paid",
      currency: "eur",
      amount_total: 200,
      client_reference_id: owner.workspaceId,
      metadata: {
        app: "ctrl-quotes",
        kind: "template_unlock",
        workspace_id: owner.workspaceId,
        template_id: "tpl_neon",
        template_key: "neon",
      },
    };
    const first = await applyStripeEvent(db, { id: "evt_unlock_1", type: "checkout.session.completed", data: { object: session } });
    const again = await applyStripeEvent(db, { id: "evt_unlock_1", type: "checkout.session.completed", data: { object: session } });
    const replay = await applyStripeEvent(db, { id: "evt_unlock_2", type: "checkout.session.completed", data: { object: session } });
    expect(first.applied).toBe(true);
    expect(again.skipped).toBe(true);
    expect(replay.applied).toBe(false);
    expect(await db.select().from(workspaceTemplateUnlocks)).toHaveLength(1);
    const list = must(await listTemplates(db, owner));
    expect(list.find((row) => row.key === "neon")?.locked).toBe(false);
  });

  it("blocca creazione, salvataggio e uso di un template non incluso, e lascia stare un preventivo già salvato", async () => {
    const blocked = await createQuote(db, owner, { clientId, title: "Bozza bloccata", templateId: "tpl_bold" });
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.message).toMatch(/2 €/);

    const created = must(await createQuote(db, owner, { clientId, title: "Bozza starter", templateId: "tpl_minimal" }));
    const editor = must(await getQuoteEditor(db, owner, created.id));
    const denied = await saveDraft(db, owner, created.id, {
      revision: editor.revision,
      title: editor.quote.title,
      clientId,
      templateId: "tpl_bold",
      validUntil: editor.quote.validUntil,
      document: editor.document,
    });
    expect(denied.ok).toBe(false);

    const workspace = await getWorkspaceForUser(db, owner.userId, owner.workspaceId);
    expect((await assertTemplateUsable(db, workspace!, "tpl_bold")).ok).toBe(false);
    expect((await assertTemplateUsable(db, workspace!, "tpl_minimal")).ok).toBe(true);

    await db.update(quotes).set({ templateId: "tpl_bold" }).where(eq(quotes.id, created.id));
    const kept = must(await getQuoteEditor(db, owner, created.id));
    const saved = await saveDraft(db, owner, created.id, {
      revision: kept.revision,
      title: "Preventivo già salvato",
      clientId,
      templateId: "tpl_bold",
      validUntil: kept.quote.validUntil,
      document: kept.document,
    });
    expect(saved.ok).toBe(true);
    expect((await assertTemplateUsable(db, workspace!, "tpl_bold", "tpl_bold")).ok).toBe(true);
  });

  it("Business usa anche un template della collezione senza acquisto", async () => {
    await db.update(workspaces).set({ plan: "studio" }).where(eq(workspaces.id, owner.workspaceId));
    const created = await createQuote(db, owner, { clientId, title: "Collezione", templateId: "tpl_vulcano" });
    expect(created.ok).toBe(true);
    const list = must(await listTemplates(db, owner));
    expect(list.every((row) => !row.locked)).toBe(true);
  });
});
