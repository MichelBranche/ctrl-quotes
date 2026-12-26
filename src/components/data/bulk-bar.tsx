"use client";

import type { ReactNode } from "react";

export function BulkBar({
  count,
  singular,
  plural,
  onClear,
  children,
}: {
  count: number;
  singular: string;
  plural: string;
  onClear: () => void;
  children: ReactNode;
}) {
  if (count === 0) return null;
  return (
    <div className="bulk-bar" role="region" aria-label="Azioni sulla selezione">
      <span>
        <strong>{count}</strong> {count === 1 ? singular : plural}
      </span>
      <div className="bulk-bar-actions">{children}</div>
      <button type="button" className="btn btn-ghost" onClick={onClear}>
        Annulla
      </button>
    </div>
  );
}

export function SelectBox({
  checked,
  label,
  onChange,
  indeterminate = false,
}: {
  checked: boolean;
  label: string;
  onChange: () => void;
  indeterminate?: boolean;
}) {
  return (
    <input
      type="checkbox"
      className="row-check"
      aria-label={label}
      checked={checked}
      ref={(node) => {
        if (node) node.indeterminate = indeterminate && !checked;
      }}
      onChange={onChange}
      onClick={(event) => event.stopPropagation()}
    />
  );
}
