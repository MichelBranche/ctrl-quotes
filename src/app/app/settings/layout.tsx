"use client";

import "@/styles/settings-home.css";
import "@/styles/settings-pages.css";
import "@/styles/quote-doc.css";
import "@/styles/payments.css";

/**
 * Impostazioni: card home plus full-width sub-pages that build up and tear down (section-transition.tsx).
 * No side menu: every page links back to the home. The transition provider lives in the app shell.
 */
export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
