import { notFound } from "next/navigation";
import React from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { isAdminSecretPath, requireAdminPageSession } from "@/lib/auth";

export async function ProtectedAdminLayout({
  secretSegment,
  activeNav,
  children,
}: {
  secretSegment: string;
  activeNav: "venues" | "leads" | "editor" | "security" | "analytics";
  children: React.ReactNode;
}) {
  if (!isAdminSecretPath(secretSegment)) {
    notFound();
  }

  await requireAdminPageSession(secretSegment);

  return (
    <AdminShell basePath={`/${secretSegment}`} activeNav={activeNav}>
      {children}
    </AdminShell>
  );
}
