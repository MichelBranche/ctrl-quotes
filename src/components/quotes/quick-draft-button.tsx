"use client";

import { useRouter } from "next/navigation";
import { Zap } from "lucide-react";
import { useAction } from "@/components/data/use-action";
import { Button } from "@/components/ui/button";
import { createQuickDraftAction } from "@/server/actions/quotes";
import { cn } from "@/lib/cn";

export function QuickDraftButton({
  clientId,
  className,
  variant = "secondary",
}: {
  clientId?: string | null;
  className?: string;
  variant?: "primary" | "secondary" | "ghost";
}) {
  const router = useRouter();
  const { run, pending } = useAction();

  return (
    <Button
      variant={variant}
      className={cn(className)}
      loading={pending}
      onClick={() =>
        run(
          () => createQuickDraftAction(clientId ? { clientId } : {}),
          (value) => router.push(`/app/quotes/${value.id}`),
        )
      }
    >
      <Zap size={16} aria-hidden="true" /> Bozza veloce
    </Button>
  );
}
