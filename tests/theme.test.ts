import { describe, expect, it } from "vitest";
import { asThemePref, isAppPath, resolvedTheme } from "@/lib/theme";

describe("tema /app", () => {
  it("accetta solo Chiaro, Scuro e Sistema", () => {
    expect(asThemePref("dark")).toBe("dark");
    expect(asThemePref("light")).toBe("light");
    expect(asThemePref("system")).toBe("system");
    expect(asThemePref("nope")).toBe("system");
    expect(asThemePref(null)).toBe("system");
  });

  it("applica il tema solo alle route /app", () => {
    expect(isAppPath("/app")).toBe(true);
    expect(isAppPath("/app/overview")).toBe(true);
    expect(isAppPath("/login")).toBe(false);
    expect(isAppPath("/q/token")).toBe(false);
    expect(isAppPath("/")).toBe(false);
  });

  it("Sistema segue la preferenza del dispositivo", () => {
    expect(resolvedTheme("system", true)).toBe("dark");
    expect(resolvedTheme("system", false)).toBe("light");
    expect(resolvedTheme("dark", false)).toBe("dark");
    expect(resolvedTheme("light", true)).toBe("light");
  });
});
