"use client";

import { ArrowRight, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { BrandLogo } from "@/components/brand-logo";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";

  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Не удалось войти.");
        setSubmitting(false);
        return;
      }

      const safeNext = nextPath.startsWith("/admin") ? nextPath : "/admin";
      router.push(safeNext);
      router.refresh();
    } catch {
      setError("Сетевая ошибка при проверке пароля.");
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-[440px] bg-carbon index-dashed-void p-8 sm:p-10">
      <div className="flex items-center justify-between mb-8">
        <Link href="/" className="hover:opacity-80 transition-opacity">
          <BrandLogo variant="dark" size="md" />
        </Link>
        <span className="index-eyebrow">
          <span className="w-1.5 h-1.5 rounded-full bg-periwinkle inline-block" />
          ADMIN ACCESS
        </span>
      </div>

      <h1 className="index-heading text-paper mb-2">Вход в панель</h1>
      <p className="text-[14px] leading-[1.6] text-steel mb-8">
        Управление динамическими QR/NFC-ссылками, партиями табличек и
        векторным препрессом.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="admin-password"
            className="block font-mono text-[11px] uppercase tracking-[0.04em] text-ash mb-2"
          >
            ADMIN_PASSWORD
          </label>
          <div className="relative">
            <Lock
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-periwinkle pointer-events-none"
            />
            <input
              id="admin-password"
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль администратора"
              className="w-full bg-void border border-dashed border-graphite focus:border-paper outline-none pl-10 pr-4 py-3 text-[14px] text-paper placeholder:text-steel transition-colors"
            />
          </div>
        </div>

        {error ? (
          <div className="border border-dashed border-paper/60 bg-void px-3.5 py-2.5 font-mono text-[12px] text-paper">
            {error}
          </div>
        ) : null}

        <div className="flex items-center justify-between pt-2">
          <Link
            href="/"
            className="text-[13px] text-steel hover:text-paper transition-colors"
          >
            ← На сайт
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="index-pill-btn"
          >
            <span>{submitting ? "Проверка..." : "Войти"}</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </form>
    </div>
  );
}
