"use client";

import { ArrowRight, Clock, Lock, User } from "lucide-react";
import React, { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";

function formatCountdown(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const mm = String(mins).padStart(2, "0");
  const ss = String(secs).padStart(2, "0");
  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${mm}:${ss}`;
  }
  return `${mm}:${ss}`;
}

export function LoginForm({
  adminBasePath,
  requireUsername = true,
}: {
  adminBasePath: string;
  requireUsername?: boolean;
}) {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [lockSeconds, setLockSeconds] = useState<number>(0);

  // Issue signed device cookie on load & check existing lockout countdown
  useEffect(() => {
    let active = true;
    fetch("/api/auth/challenge", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (data: { locked?: boolean; retryAfterSeconds?: number } | null) => {
          if (!active || !data) return;
          if (data.locked && data.retryAfterSeconds && data.retryAfterSeconds > 0) {
            setLockSeconds(data.retryAfterSeconds);
            setError("Превышено число попыток входа. Попробуйте позже.");
          }
        }
      )
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  // Tick lockout countdown every second
  useEffect(() => {
    if (lockSeconds <= 0) return;
    const timer = setInterval(() => {
      setLockSeconds((prev) => {
        if (prev <= 1) {
          setError(null);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [lockSeconds]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lockSeconds > 0) return;

    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, rememberMe }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        retryAfterSeconds?: number;
      };

      if (res.status === 429) {
        const retryHeader = Number(res.headers.get("Retry-After") || "0");
        const seconds = data.retryAfterSeconds || retryHeader || 3600;
        setLockSeconds(seconds);
        setError(data.error || "Слишком много неудачных попыток входа");
        setSubmitting(false);
        return;
      }

      if (!res.ok) {
        setError(data.error || "Неверные учётные данные");
        setSubmitting(false);
        return;
      }

      router.push(adminBasePath);
      router.refresh();
    } catch {
      setError("Сетевая ошибка при проверке учётных данных.");
      setSubmitting(false);
    }
  }

  const isLocked = lockSeconds > 0;

  return (
    <div className="w-full max-w-[440px] bg-carbon index-dashed-void outline outline-1 outline-dashed outline-graphite p-8 sm:p-10">
      <div className="flex items-center justify-between mb-8">
        <BrandLogo variant="dark" size="md" />
        <span className="index-eyebrow">
          <span className="w-1.5 h-1.5 rounded-full bg-periwinkle inline-block" />
          RESTRICTED STUDIO
        </span>
      </div>

      <h1 className="index-heading text-paper mb-2">Вход в панель</h1>
      <p className="text-[14px] leading-[1.6] text-steel mb-7">
        {requireUsername
          ? "Доступ защищён проверкой логина, пароля и ограничением попыток (3 ошибки → блок 1 час)."
          : "Введите код-пароль доступа. После 3 неверных попыток устройство блокируется на 1 час."}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {requireUsername && (
          <div>
            <label
              htmlFor="admin-username"
              className="block font-mono text-[10px] uppercase tracking-[0.04em] text-ash mb-1.5"
            >
              Никнейм (логин)
            </label>
            <div className="relative">
              <User
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-periwinkle pointer-events-none"
              />
              <input
                id="admin-username"
                name="username"
                type="text"
                autoComplete="username"
                required
                autoFocus
                disabled={isLocked}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Введите логин"
                className="w-full bg-void border border-dashed border-graphite focus:border-paper outline-none pl-10 pr-4 py-2.5 text-[14px] text-paper placeholder:text-steel disabled:opacity-50 transition-colors"
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="admin-password"
            className="block font-mono text-[10px] uppercase tracking-[0.04em] text-ash mb-1.5"
          >
            {requireUsername ? "Пароль" : "Код-пароль"}
          </label>
          <div className="relative">
            <Lock
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-periwinkle pointer-events-none"
            />
            <input
              id="admin-password"
              name="password"
              type="password"
              inputMode={requireUsername ? undefined : "numeric"}
              autoComplete="current-password"
              required
              autoFocus={!requireUsername}
              disabled={isLocked}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                requireUsername ? "Введите пароль" : "Введите код-пароль"
              }
              className="w-full bg-void border border-dashed border-graphite focus:border-paper outline-none pl-10 pr-4 py-2.5 text-[14px] text-paper placeholder:text-steel disabled:opacity-50 transition-colors"
            />
          </div>
        </div>

        <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            disabled={isLocked}
            className="w-4 h-4 accent-periwinkle bg-void border border-graphite"
          />
          <span className="text-[12px] text-ash">
            Запомнить устройство (7 дней вместо 12 часов)
          </span>
        </label>

        {isLocked ? (
          <div className="border border-dashed border-paper bg-void px-3.5 py-3 space-y-1">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase text-periwinkle">
              <Clock size={13} />
              <span>Блокировка входа (HTTP 429)</span>
            </div>
            <div className="font-mono text-[13px] text-paper tabular-nums">
              Повторная попытка через {formatCountdown(lockSeconds)}
            </div>
          </div>
        ) : error ? (
          <div className="border border-dashed border-paper/60 bg-void px-3.5 py-2.5 font-mono text-[12px] text-paper">
            {error}
          </div>
        ) : null}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={submitting || isLocked}
            className="index-pill-btn w-full justify-center"
          >
            <span>
              {isLocked
                ? `Заблокировано (${formatCountdown(lockSeconds)})`
                : submitting
                  ? "Проверка..."
                  : "Войти"}
            </span>
            <ArrowRight size={14} />
          </button>
        </div>
      </form>
    </div>
  );
}
