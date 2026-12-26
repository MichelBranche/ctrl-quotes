"use client";

import { useSyncExternalStore } from "react";
import { AlignJustify, Rows3 } from "lucide-react";
import { cn } from "@/lib/cn";

const DENSITY_KEY = "cq-table-density";
const listeners = new Set<() => void>();

export type TableDensity = "normal" | "compact";

function readDensity(): TableDensity {
  return window.localStorage.getItem(DENSITY_KEY) === "compact" ? "compact" : "normal";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Table density remembered in this browser. Server render is always Normale. */
export function useTableDensity(): [TableDensity, (value: TableDensity) => void] {
  const density = useSyncExternalStore(subscribe, readDensity, () => "normal" as const);
  const set = (value: TableDensity) => {
    window.localStorage.setItem(DENSITY_KEY, value);
    listeners.forEach((listener) => listener());
  };
  return [density, set];
}

export function DensityToggle() {
  const [density, setDensity] = useTableDensity();
  return (
    <div className="density-toggle" role="group" aria-label="Densità tabella">
      <span className="density-toggle-label">Densità tabella</span>
      <button type="button" className={cn(density === "normal" && "is-on")} aria-pressed={density === "normal"} onClick={() => setDensity("normal")}>
        <Rows3 size={14} aria-hidden="true" />
        Normale
      </button>
      <button type="button" className={cn(density === "compact" && "is-on")} aria-pressed={density === "compact"} onClick={() => setDensity("compact")}>
        <AlignJustify size={14} aria-hidden="true" />
        Compatta
      </button>
    </div>
  );
}
