"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { useAction } from "@/components/data/use-action";
import { Button } from "@/components/ui/button";
import { BILLING_PATH } from "@/domain/plans";
import { startTemplateUnlockAction } from "@/server/actions/billing";
import type { TemplateRow } from "@/server/templates";

export function TemplateLockBadge({ template }: { template: Pick<TemplateRow, "locked" | "unlocked" | "includedInPlan"> }) {
  if (!template.locked) {
    if (template.unlocked && !template.includedInPlan) return <span className="template-lock-badge is-open">Sbloccato</span>;
    return null;
  }
  return (
    <span className="template-lock-badge">
      <Lock size={12} aria-hidden="true" /> Sblocca · 2 €
    </span>
  );
}

export function TemplateUnlockActions({
  template,
  canPurchase,
}: {
  template: TemplateRow;
  canPurchase: boolean;
}) {
  const { pending, run } = useAction();
  if (!template.locked) return null;
  return (
    <div className="template-unlock">
      <p className="muted small">
        Puoi vedere l&apos;anteprima. Per usarlo nei preventivi, sbloccalo una volta per questo workspace.
        {template.includedLabel ? ` ${template.includedLabel}.` : ""}
      </p>
      {canPurchase ? (
        <Button
          loading={pending}
          disabled={pending}
          onClick={() =>
            run(() => startTemplateUnlockAction(template.id), (value) => {
              window.location.href = value.url;
            })
          }
        >
          Sblocca questo template · 2 €
        </Button>
      ) : (
        <p className="field-hint">Solo il proprietario del workspace può sbloccare un template.</p>
      )}
      <Link className="link-btn" href={BILLING_PATH}>
        Oppure passa a un piano che lo include
      </Link>
    </div>
  );
}
