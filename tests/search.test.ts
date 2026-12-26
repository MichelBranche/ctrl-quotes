import { beforeEach, describe, expect, it } from "vitest";
import type { AppDatabase } from "@/db/client";
import { createCatalogItem } from "@/server/catalog";
import { createClient } from "@/server/clients";
import { createQuote } from "@/server/quotes";
import { searchWorkspace } from "@/server/search";
import { createTestDb } from "./helpers/db";
import { ownerWithWorkspace } from "./helpers/actors";

function must<T>(result: { ok: true; value: T } | { ok: false; message: string }): T {
  if (!result.ok) throw new Error(result.message);
  return result.value;
}

describe("ricerca workspace", () => {
  let db: AppDatabase;
  let alpha: { userId: string; workspaceId: string };
  let beta: { userId: string; workspaceId: string };

  beforeEach(async () => {
    db = await createTestDb();
    alpha = await ownerWithWorkspace(db, "alpha@example.com", "Studio Alfa");
    beta = await ownerWithWorkspace(db, "beta@example.com", "Studio Beta");
    const clientA = must(await createClient(db, alpha, { kind: "azienda", name: "Atelier Forma", email: "forma@example.com" }));
    must(await createCatalogItem(db, alpha, { type: "servizio", name: "Identità visiva", description: "Logo e palette", unitPriceCents: 80000, taxRateBp: 2200 }));
    must(await createQuote(db, alpha, { clientId: clientA.id, title: "Restyling sito" }));
    const clientB = must(await createClient(db, beta, { kind: "azienda", name: "Atelier Forma", email: "beta@example.com" }));
    must(await createQuote(db, beta, { clientId: clientB.id, title: "Restyling sito" }));
  });

  it("trova preventivi, clienti e catalogo solo nel workspace attivo", async () => {
    const found = must(await searchWorkspace(db, alpha, "forma"));
    expect(found.quotes.map((row) => row.title)).toEqual(["Restyling sito"]);
    expect(found.clients.map((row) => row.email)).toEqual(["forma@example.com"]);
    expect(found.catalog).toEqual([]);

    const catalog = must(await searchWorkspace(db, alpha, "palette"));
    expect(catalog.catalog.map((row) => row.name)).toEqual(["Identità visiva"]);

    const other = must(await searchWorkspace(db, beta, "forma"));
    expect(other.clients.map((row) => row.email)).toEqual(["beta@example.com"]);
    expect(other.quotes).toHaveLength(1);
  });

  it("restituisce elenchi vuoti se la query è vuota", async () => {
    const empty = must(await searchWorkspace(db, alpha, "   "));
    expect(empty).toEqual({ quotes: [], clients: [], catalog: [] });
  });
});
