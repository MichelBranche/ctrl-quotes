export const THEME_KEY = "cq-theme";

export const themePrefs = ["light", "dark", "system"] as const;
export type ThemePref = (typeof themePrefs)[number];

export function asThemePref(value: string | null): ThemePref {
  return value === "light" || value === "dark" || value === "system" ? value : "system";
}

export function isAppPath(pathname: string): boolean {
  return pathname === "/app" || pathname.startsWith("/app/");
}

export function resolvedTheme(pref: ThemePref, systemDark: boolean): "light" | "dark" {
  if (pref === "dark") return "dark";
  if (pref === "light") return "light";
  return systemDark ? "dark" : "light";
}

/** Inline boot script: apply the saved /app theme before paint, never on public pages. */
export const themeBootScript = `(function(){try{var p=location.pathname;if(p!=="/app"&&p.indexOf("/app/")!==0)return;var pref=localStorage.getItem("${THEME_KEY}")||"system";var dark=pref==="dark"||(pref!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.setAttribute("data-theme",dark?"dark":"light");document.documentElement.style.colorScheme=dark?"dark":"light";}catch(e){}})();`;
