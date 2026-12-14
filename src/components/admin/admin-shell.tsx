"use client";

import { ExternalLink, LayoutGrid, LogOut, PenTool } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import { BrandLogo } from "@/components/brand-logo";

export function AdminShell({
  children,
  activeNav = "venues",
}: {
  children: React.ReactNode;
  activeNav?: "venues" | "editor";
}) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const isEditor = activeNav === "editor";

  return (
    <div className="min-h-screen bg-void text-paper flex flex-col">
      <header className="sticky top-0 z-30 bg-void/95 border-b border-dashed border-graphite">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="hover:opacity-85 transition-opacity">
              <BrandLogo variant="dark" size="sm" />
            </Link>

            <nav className="hidden sm:flex items-center gap-1">
              <Link
                href="/admin"
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[6px] text-[13px] font-medium transition-colors ${
                  !isEditor
                    ? "bg-carbon text-paper border border-dashed border-graphite"
                    : "text-steel hover:text-paper"
                }`}
              >
                <LayoutGrid size={14} className={!isEditor ? "text-periwinkle" : ""} />
                <span>Заведения</span>
              </Link>
              <Link
                href="/admin/editor"
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[6px] text-[13px] font-medium transition-colors ${
                  isEditor
                    ? "bg-carbon text-paper border border-dashed border-graphite"
                    : "text-steel hover:text-paper"
                }`}
              >
                <PenTool size={14} className={isEditor ? "text-periwinkle" : ""} />
                <span>Конструктор</span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden md:inline-flex items-center gap-1.5 text-[13px] text-steel hover:text-paper transition-colors"
            >
              <span>Сайт</span>
              <ExternalLink size={12} />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="index-pill-btn-muted text-[12px] py-1.5 px-3.5"
            >
              <LogOut size={13} />
              <span>Выйти</span>
            </button>
          </div>
        </div>

        {/* Mobile sub-nav */}
        <div className="sm:hidden flex border-t border-dashed border-graphite">
          <Link
            href="/admin"
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[12px] font-medium ${
              !isEditor ? "bg-carbon text-paper" : "text-steel"
            }`}
          >
            <LayoutGrid size={13} className={!isEditor ? "text-periwinkle" : ""} />
            <span>Заведения</span>
          </Link>
          <Link
            href="/admin/editor"
            className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[12px] font-medium border-l border-dashed border-graphite ${
              isEditor ? "bg-carbon text-paper" : "text-steel"
            }`}
          >
            <PenTool size={13} className={isEditor ? "text-periwinkle" : ""} />
            <span>Конструктор</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
