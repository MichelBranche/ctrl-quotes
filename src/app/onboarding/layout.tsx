import type { ReactNode } from "react";
import { Suspense } from "react";
import "@/styles/auth.css";
import "@/styles/onboarding-setup.css";

export default function OnboardingLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="auth-screen" aria-busy="true" />}>
      {children}
    </Suspense>
  );
}
