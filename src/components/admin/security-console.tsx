"use client";

import {
  Check,
  Monitor,
  RefreshCw,
  ShieldAlert,
  ShieldOff,
  Trash2,
  Unlock,
} from "lucide-react";
import React, { useState } from "react";
import { useRouter } from "next/navigation";

export interface SecuritySessionItem {
  id: string;
  deviceLabel: string;
  ipMasked: string;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

export interface SecurityAuditItem {
  id: string;
  event: string;
  usernameAttempted: string | null;
  ipHash: string;
  userAgent: string;
  deviceId: string;
  createdAt: string;
}

export interface SecurityLockoutItem {
  key: string;
  failedAttempts: number;
  lockedUntil: string | null;
  lockoutLevel: number;
  lastAttemptAt: string;
}

interface SecurityConsoleProps {
  initialSessions: SecuritySessionItem[];
  initialLogs: SecurityAuditItem[];
  initialLockouts: SecurityLockoutItem[];
}

const EVENT_LABELS: Record<string, string> = {
  login_success: "УСПЕШНЫЙ ВХОД",
  login_failed: "ОШИБКА ВХОДА",
  lockout_triggered: "БЛОКИРОВКА (429)",
  logout: "ВЫХОД",
  sessions_revoked: "ОТЗЫВ СЕССИЙ",
};

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function SecurityConsole({
  initialSessions,
  initialLogs,
  initialLockouts,
}: SecurityConsoleProps) {
  const router = useRouter();
  const [sessions, setSessions] = useState(initialSessions);
  const [logs, setLogs] = useState(initialLogs);
  const [lockouts, setLockouts] = useState(initialLockouts);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function refreshAll() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/security", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          sessions: SecuritySessionItem[];
          logs: SecurityAuditItem[];
          lockouts: SecurityLockoutItem[];
        };
        setSessions(data.sessions);
        setLogs(data.logs);
        setLockouts(data.lockouts);
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleRevokeOthers() {
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/security/revoke-others", {
        method: "POST",
      });
      const data = (await res.json().catch(() => ({}))) as {
        revokedCount?: number;
      };
      if (res.ok) {
        setNotice(
          `Завершено других активных сессий: ${data.revokedCount ?? 0}`
        );
        await refreshAll();
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleRevokeSingle(sessionId: string) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/security/revoke-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });
      if (res.ok) {
        await refreshAll();
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleUnlock(key: string) {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/security/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      if (res.ok) {
        setNotice(`Блокировка для ключа ${key.slice(0, 16)}… снята.`);
        await refreshAll();
      }
    } finally {
      setBusy(false);
    }
  }

  const otherSessionsCount = sessions.filter((s) => !s.isCurrent).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-dashed border-graphite">
        <div>
          <span className="index-eyebrow mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-periwinkle inline-block" />
            SECURITY &amp; SESSION AUDIT
          </span>
          <h1 className="index-heading text-paper">Безопасность панели</h1>
          <p className="text-[14px] text-steel mt-1">
            Управление активными сессиями, снятие блокировок брутфорса и журнал
            попыток авторизации.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshAll}
          disabled={busy}
          className="index-pill-btn-muted shrink-0"
        >
          <RefreshCw size={14} className={busy ? "animate-spin" : ""} />
          <span>Обновить</span>
        </button>
      </div>

      {notice ? (
        <div className="border border-dashed border-periwinkle bg-carbon px-4 py-2.5 font-mono text-[12px] text-paper flex items-center gap-2">
          <Check size={14} className="text-periwinkle" />
          <span>{notice}</span>
        </div>
      ) : null}

      {/* Active Sessions */}
      <section className="bg-carbon index-dashed-void p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-dashed border-void pb-3">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.04em] text-periwinkle">
              АКТИВНЫЕ СЕССИИ ({sessions.length})
            </div>
            <p className="text-[12px] text-steel mt-0.5">
              Все сессии проверяются в PostgreSQL и могут быть отозваны
              мгновенно.
            </p>
          </div>

          <button
            type="button"
            disabled={busy || otherSessionsCount === 0}
            onClick={handleRevokeOthers}
            className="index-pill-btn text-[12px] py-1.5 px-4 shrink-0"
          >
            <ShieldOff size={13} />
            <span>
              Завершить все остальные сессии ({otherSessionsCount})
            </span>
          </button>
        </div>

        <div className="space-y-2">
          {sessions.map((s) => (
            <div
              key={s.id}
              className="bg-void border border-dashed border-graphite p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <Monitor size={16} className="text-periwinkle mt-0.5 shrink-0" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[14px] font-medium text-paper">
                      {s.deviceLabel}
                    </span>
                    {s.isCurrent ? (
                      <span className="font-mono text-[10px] uppercase px-2 py-0.5 border border-dashed border-periwinkle text-periwinkle">
                        ТЕКУЩАЯ СЕССИЯ
                      </span>
                    ) : null}
                  </div>
                  <div className="font-mono text-[11px] text-steel mt-0.5">
                    IP: {s.ipMasked} · Вход: {fmtDate(s.createdAt)} · Истекает:{" "}
                    {fmtDate(s.expiresAt)}
                  </div>
                </div>
              </div>

              {!s.isCurrent ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleRevokeSingle(s.id)}
                  className="index-pill-btn-muted text-[11px] py-1 px-3 self-start sm:self-center"
                >
                  <Trash2 size={12} />
                  <span>Завершить</span>
                </button>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {/* Active Brute-Force Lockouts */}
      <section className="bg-carbon index-dashed-void p-5 sm:p-6 space-y-4">
        <div className="border-b border-dashed border-void pb-3">
          <div className="font-mono text-[11px] uppercase tracking-[0.04em] text-periwinkle">
            СЧЁТЧИКИ И БЛОКИРОВКИ БРУТФОРСА ({lockouts.length})
          </div>
          <p className="text-[12px] text-steel mt-0.5">
            3 ошибки → 15 мин, 6 ошибок → 2 часа, 9+ ошибок → 24 часа.
          </p>
        </div>

        {lockouts.length === 0 ? (
          <div className="bg-void border border-dashed border-graphite p-4 font-mono text-[12px] text-steel">
            Активных блокировок и счётчиков неудачных попыток нет.
          </div>
        ) : (
          <div className="space-y-2">
            {lockouts.map((l) => {
              const isLockedNow =
                l.lockedUntil && new Date(l.lockedUntil) > new Date();
              return (
                <div
                  key={l.key}
                  className="bg-void border border-dashed border-graphite p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <ShieldAlert
                      size={16}
                      className="text-periwinkle mt-0.5 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-mono text-[12px] text-paper truncate max-w-[420px]">
                        {l.key}
                      </div>
                      <div className="font-mono text-[11px] text-steel mt-0.5">
                        Попыток: {l.failedAttempts} · Уровень:{" "}
                        {l.lockoutLevel} ·{" "}
                        {isLockedNow
                          ? `Заблокирован до ${fmtDate(l.lockedUntil)}`
                          : `Последняя попытка: ${fmtDate(l.lastAttemptAt)}`}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleUnlock(l.key)}
                    className="index-pill-btn text-[11px] py-1 px-3.5 shrink-0 self-start sm:self-center"
                  >
                    <Unlock size={12} />
                    <span>Разблокировать</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent 50 Audit Log Events */}
      <section className="bg-carbon index-dashed-void p-5 sm:p-6 space-y-4">
        <div className="border-b border-dashed border-void pb-3">
          <div className="font-mono text-[11px] uppercase tracking-[0.04em] text-periwinkle">
            ЖУРНАЛ ПОПЫТОК ВХОДА (ПОСЛЕДНИЕ {logs.length})
          </div>
        </div>

        {logs.length === 0 ? (
          <div className="bg-void border border-dashed border-graphite p-4 font-mono text-[12px] text-steel">
            Записей в журнале пока нет.
          </div>
        ) : (
          <div className="overflow-x-auto border border-dashed border-graphite bg-void">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-dashed border-graphite font-mono text-[10px] uppercase text-steel">
                  <th className="py-2.5 px-3">Время</th>
                  <th className="py-2.5 px-3">Событие</th>
                  <th className="py-2.5 px-3">Логин</th>
                  <th className="py-2.5 px-3">IP / Device Hash</th>
                  <th className="py-2.5 px-3">User-Agent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashed divide-graphite/60 font-mono text-[11px]">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-carbon/50">
                    <td className="py-2 px-3 text-ash whitespace-nowrap">
                      {fmtDate(log.createdAt)}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <span
                        className={
                          log.event === "login_success"
                            ? "text-periwinkle"
                            : log.event === "lockout_triggered" ||
                                log.event === "login_failed"
                              ? "text-paper"
                              : "text-steel"
                        }
                      >
                        {EVENT_LABELS[log.event] || log.event}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-paper">
                      {log.usernameAttempted || "—"}
                    </td>
                    <td className="py-2 px-3 text-steel whitespace-nowrap">
                      {log.ipHash.slice(0, 10)}… / {log.deviceId.slice(0, 8)}…
                    </td>
                    <td className="py-2 px-3 text-steel max-w-[260px] truncate">
                      {log.userAgent}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
