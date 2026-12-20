"use client";

import { CasesPixelSection } from "@/components/home/cases-pixel-grid";
import { PublicShell } from "@/components/site/public-shell";

export default function CasesPage() {
  return (
    <PublicShell>
      <CasesPixelSection page />
    </PublicShell>
  );
}
