"use client";

import {
  ExternalLink,
  Inbox,
  LayoutGrid,
  LogOut,
  PenTool,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";
import { BrandLogo } from "@/components/brand-logo";

export function AdminShell({
  children,
  basePath,
  activeNav = "venues",
}: {
  children: React.ReactNode;
  basePath: string;
  activeNav?: "venues" | "leads" | "editor" | "security";
}) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push(`${basePath}/login`);
    router.refresh();
  }

  const navItems = [
    {
      id: "venues" as const,
      href: basePath,
      label: "Заведения",
      icon: LayoutGrid,
    },
    {
      id: "leads" as const,
      href: `${basePath}/leads`,
      label: "Заявки",
      icon: Inbox,
    },
    {
      id: "editor" as const,
      href: `${basePath}/editor`,
      label: "Конструктор",
      icon: PenTool,
    },
    {
      id: "security" as const,
      href: `${basePath}/security`,
      label: "Безопасность",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="min-h-screen bg-void text-paper flex flex-col">
      <header className="sticky top-0 z-30 bg-void/95 border-b border-dashed border-graphite">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href={basePath} className="hover:opacity-85 transition-opacity">
              <BrandLogo variant="dark" size="sm" />
            </Link>

            <nav className="hidden sm:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[6px] text-[13px] font-medium transition-colors ${
                      active
                        ? "bg-carbon text-paper border border-dashed border-graphite"
                        : "text-steel hover:text-paper"
                    }`}
                  >
                    <Icon
                      size={14}
                      className={active ? "text-periwinkle" : ""}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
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
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[11px] font-medium ${
                  idx > 0 ? "border-l border-dashed border-graphite" : ""
                } ${active ? "bg-carbon text-paper" : "text-steel"}`}
              >
                <Icon size={13} className={active ? "text-periwinkle" : ""} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
