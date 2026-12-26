import { and, desc, eq, isNull, ne, or, sql } from "drizzle-orm";
import type { AppDatabase } from "@/db/client";
import { catalogItems, clients, quotes } from "@/db/schema";
import { likePattern } from "@/domain/clients";
import { asQuoteStatus, type QuoteStatus } from "@/domain/quote-status";
import { authorize, ok, type Actor, type Result } from "@/server/access";

export type SearchQuoteHit = {
  id: string;
  number: string | null;
  title: string;
  clientName: string | null;
  status: QuoteStatus;
};

export type SearchClientHit = {
  id: string;
  name: string;
  email: string | null;
  kind: "azienda" | "privato";
};

export type SearchCatalogHit = {
  id: string;
  name: string;
  description: string | null;
  type: string;
};

export type WorkspaceSearch = {
  quotes: SearchQuoteHit[];
  clients: SearchClientHit[];
  catalog: SearchCatalogHit[];
};

const LIMIT = 6;

function asKind(value: string): "azienda" | "privato" {
  return value === "privato" ? "privato" : "azienda";
}

/** Tenant-scoped lookup for the command palette. Empty queries return no hits. */
export async function searchWorkspace(db: AppDatabase, actor: Actor, raw: string): Promise<Result<WorkspaceSearch>> {
  const quotesAccess = await authorize(db, actor, "quotes.read");
  if (!quotesAccess.ok) return quotesAccess;
  const clientsAccess = await authorize(db, actor, "clients.read");
  if (!clientsAccess.ok) return clientsAccess;
  const catalogAccess = await authorize(db, actor, "catalog.read");
  if (!catalogAccess.ok) return catalogAccess;

  const query = raw.trim().slice(0, 100);
  if (!query) return ok({ quotes: [], clients: [], catalog: [] });
  const pattern = likePattern(query);

  const [quoteRows, clientRows, catalogRows] = await Promise.all([
    db
      .select({
        id: quotes.id,
        number: quotes.number,
        title: quotes.title,
        clientName: clients.name,
        status: quotes.status,
      })
      .from(quotes)
      .leftJoin(clients, and(eq(clients.workspaceId, quotes.workspaceId), eq(clients.id, quotes.clientId)))
      .where(
        and(
          eq(quotes.workspaceId, actor.workspaceId),
          isNull(quotes.deletedAt),
          or(
            sql`${quotes.title} like ${pattern} escape '\\'`,
            sql`coalesce(${quotes.number}, '') like ${pattern} escape '\\'`,
            sql`coalesce(${clients.name}, '') like ${pattern} escape '\\'`,
          ),
        ),
      )
      .orderBy(desc(quotes.updatedAt), desc(quotes.id))
      .limit(LIMIT),
    db
      .select({ id: clients.id, name: clients.name, email: clients.email, kind: clients.kind })
      .from(clients)
      .where(
        and(
          eq(clients.workspaceId, actor.workspaceId),
          isNull(clients.deletedAt),
          ne(clients.status, "archived"),
          or(
            sql`${clients.name} like ${pattern} escape '\\'`,
            sql`coalesce(${clients.email}, '') like ${pattern} escape '\\'`,
            sql`coalesce(${clients.sector}, '') like ${pattern} escape '\\'`,
          ),
        ),
      )
      .orderBy(sql`lower(${clients.name})`)
      .limit(LIMIT),
    db
      .select({
        id: catalogItems.id,
        name: catalogItems.name,
        description: catalogItems.description,
        type: catalogItems.type,
      })
      .from(catalogItems)
      .where(
        and(
          eq(catalogItems.workspaceId, actor.workspaceId),
          isNull(catalogItems.deletedAt),
          or(
            sql`${catalogItems.name} like ${pattern} escape '\\'`,
            sql`coalesce(${catalogItems.description}, '') like ${pattern} escape '\\'`,
          ),
        ),
      )
      .orderBy(sql`lower(${catalogItems.name})`)
      .limit(LIMIT),
  ]);

  return ok({
    quotes: quoteRows.map((row) => ({ ...row, status: asQuoteStatus(row.status) })),
    clients: clientRows.map((row) => ({ ...row, kind: asKind(row.kind) })),
    catalog: catalogRows,
  });
}
