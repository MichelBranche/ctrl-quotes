import { eq } from "drizzle-orm";
import type { AppDatabase } from "@/db/client";
import { workspaces } from "@/db/schema";

/** Paid Pro row: unlocks the five original templates for tests that are not about entitlements. */
export async function grantProPlan(db: AppDatabase, workspaceId: string) {
  await db.update(workspaces).set({ plan: "pro" }).where(eq(workspaces.id, workspaceId));
}
