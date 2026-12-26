"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { Toaster } from "sonner";
import { THEME_KEY, asThemePref, isAppPath, resolvedTheme, type ThemePref } from "@/lib/theme";
import { cn } from "@/lib/cn";

const listeners = new Set<() => void>();

function readPref(): ThemePref {
  return asThemePref(window.localStorage.getItem(THEME_KEY));
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", listener);
  };
}

function applyTheme(pref: ThemePref) {
  if (!isAppPath(window.location.pathname)) {
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.style.colorScheme = "";
    return;
  }
  const dark = resolvedTheme(pref, window.matchMedia("(prefers-color-scheme: dark)").matches) === "dark";
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

export function useThemePref(): [ThemePref, (value: ThemePref) => void] {
  const pref = useSyncExternalStore(subscribe, readPref, () => "system" as const);
  const set = (value: ThemePref) => {
    window.localStorage.setItem(THEME_KEY, value);
    applyTheme(value);
    listeners.forEach((listener) => listener());
  };
  return [pref, set];
}

/** Keeps the /app chrome in sync with the saved preference and clears it when leaving the app. */
export function ThemeSync() {
  const [pref] = useThemePref();
  useEffect(() => {
    applyTheme(pref);
    return () => {
      document.documentElement.removeAttribute("data-theme");
      document.documentElement.style.colorScheme = "";
    };
  }, [pref]);
  return null;
}

const options: Array<{ value: ThemePref; label: string; icon: typeof Sun }> = [
  { value: "light", label: "Chiaro", icon: Sun },
  { value: "dark", label: "Scuro", icon: Moon },
  { value: "system", label: "Sistema", icon: Monitor },
];

export function ThemeToggle() {
  const [pref, setPref] = useThemePref();
  return (
    <div className="theme-toggle" role="group" aria-label="Tema dell'interfaccia">
      <p className="menu-label">Aspetto</p>
      <div className="theme-toggle-row">
        {options.map((option) => {
          const Icon = option.icon;
          return (
            <button
              key={option.value}
              type="button"
              className={cn(pref === option.value && "is-on")}
              aria-pressed={pref === option.value}
              onClick={() => setPref(option.value)}
            >
              <Icon size={14} aria-hidden="true" />
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function subscribeDocumentTheme(listener: () => void) {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function readDocumentTheme(): "light" | "dark" {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export function AppToaster() {
  const theme = useSyncExternalStore(subscribeDocumentTheme, readDocumentTheme, () => "light" as const);
  return <Toaster position="top-right" theme={theme} />;
}
