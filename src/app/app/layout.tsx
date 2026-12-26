import { Suspense } from "react";
import { connection } from "next/server";
import { AppShell } from "@/components/shell/app-shell";
import { ShellFallback } from "@/components/ui/page-skeletons";
import { loadShell } from "@/server/session";
import "@/styles/shell.css";
import "@/styles/command-palette.css";
import "@/styles/overview.css";
import "@/styles/theme-dark.css";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <AuthedShell>{children}</AuthedShell>
    </Suspense>
  );
}

async function AuthedShell({ children }: { children: React.ReactNode }) {
  await connection();
  const data = await loadShell();
  return <AppShell data={data}>{children}</AppShell>;
}
