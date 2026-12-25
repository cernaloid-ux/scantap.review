"use client";

import {
  ExternalLink,
  Inbox,
  LayoutGrid,
  LogOut,
  PenTool,
  ChartColumn,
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
  activeNav?: "venues" | "leads" | "editor" | "security" | "analytics";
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
      id: "analytics" as const,
      href: `${basePath}/analytics`,
      label: "Статистика",
      icon: ChartColumn,
    },
    {
      id: "security" as const,
      href: `${basePath}/security`,
      label: "Безопасность",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="studio min-h-screen bg-dt-canvas text-paper flex flex-col">
      <header className="sticky top-0 z-30 bg-void/95 border-b border-graphite">
        <div className="max-w-[1248px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href={basePath} className="hover:opacity-85 transition-opacity">
              <BrandLogo variant="dark" size="sm" />
            </Link>

            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-[8px] text-[13px] font-medium transition-colors ${
                      active
                        ? "bg-carbon text-paper border border-graphite"
                        : "text-steel hover:text-paper"
                    }`}
                  >
                    <Icon
                      size={14}
                      className={active ? "text-periwinkle" : ""}
                    />
                    <span className="max-w-full break-words">{item.label}</span>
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
        <div className="lg:hidden grid grid-cols-5 border-t border-graphite">
          {navItems.map((item, idx) => {
            const Icon = item.icon;
            const active = activeNav === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 py-2 text-[10px] sm:text-xs min-w-0 font-medium ${
                  idx > 0 ? "border-l border-graphite" : ""
                } ${active ? "bg-carbon text-paper" : "text-steel"}`}
              >
                <Icon size={13} className={active ? "text-periwinkle" : ""} />
                <span className="max-w-full break-words">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </header>

      <main className="flex-1 max-w-[1248px] w-full mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  );
}
