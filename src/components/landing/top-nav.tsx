"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { BrandLogo } from "@/components/brand-logo";

export function TopNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-150 ${
        scrolled
          ? "bg-void border-b border-carbon"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="hover:opacity-85 transition-opacity">
          <BrandLogo variant="dark" size="md" />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-[14px] font-medium text-paper">
          <a
            href="#how-it-works"
            className="hover:text-ash transition-colors"
          >
            How it works
          </a>
          <a href="#features" className="hover:text-ash transition-colors">
            Features
          </a>
          <a href="#specs" className="hover:text-ash transition-colors">
            Specs
          </a>
        </nav>

        <div className="flex items-center gap-4">
          <Link
            href="/admin"
            className="text-[14px] font-medium text-paper hover:text-ash transition-colors px-2 py-1 rounded-[6px]"
          >
            Admin
          </Link>
          <Link href="/admin" className="index-pill-btn">
            Order Plaques
          </Link>
        </div>
      </div>
    </header>
  );
}
