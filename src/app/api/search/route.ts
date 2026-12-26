import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ensureMigrated, getDb } from "@/db/client";
import { getAuth } from "@/server/auth";
import { searchWorkspace } from "@/server/search";
import { listWorkspaces } from "@/server/workspaces";

/** Session user and the workspace picked in the switcher. Every domain call re-checks membership. */
async function actorFor(request: Request) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session) return null;
  const db = getDb();
  const workspaces = await listWorkspaces(db, session.user.id);
  const requested = (await cookies()).get("cq_workspace")?.value;
  const workspace = workspaces.find((item) => item.id === requested) ?? workspaces[0];
  if (!workspace) return null;
  return { db, actor: { userId: session.user.id, workspaceId: workspace.id } };
}

/** Command palette search: quotes, clients and catalog of the active workspace only. */
export async function GET(request: Request): Promise<Response> {
  await ensureMigrated();
  const auth = await actorFor(request);
  if (!auth) return NextResponse.json({ error: "Non autenticato" }, { status: 401 });
  const q = new URL(request.url).searchParams.get("q") ?? "";
  if (q.length > 100) return NextResponse.json({ error: "Ricerca troppo lunga." }, { status: 400 });
  const result = await searchWorkspace(auth.db, auth.actor, q);
  if (!result.ok) {
    const status = result.error === "forbidden" ? 403 : result.error === "not_found" ? 404 : 400;
    return NextResponse.json({ error: result.message }, { status });
  }
  return NextResponse.json(result.value, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
