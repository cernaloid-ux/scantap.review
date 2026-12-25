"use client";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Pause,
  Play,
  Plus,
  Radio,
  Save,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";
import {
  VenueAnalytics,
  type DailyScanPoint,
  type DeviceBreakdownPoint,
} from "@/components/admin/venue-analytics";
import { PlaqueEditor } from "@/components/editor/plaque-editor";
import { formatPlaqueCode } from "@/lib/validation";
import type { PlaqueDesignConfig } from "@/types/plaque";

export interface VenuePlaqueRow {
  id: string;
  code: string;
  targetUrlOverride: string | null;
  scanCount: number;
  lastScannedAt: string | Date | null;
}

export interface VenueDetailData {
  id: string;
  name: string;
  slug: string;
  targetUrl: string;
  isActive: boolean;
  plaqueMode: "unique" | "shared";
  sharedQuantity: number;
  directScans: number;
  designConfig: PlaqueDesignConfig;
}

interface VenueDetailClientProps {
  initialVenue: VenueDetailData;
  initialPlaques: VenuePlaqueRow[];
  analytics: {
    dailyScans: DailyScanPoint[];
    deviceBreakdown: DeviceBreakdownPoint[];
  };
  publicBaseUrl: string;
  adminBasePath: string;
}

function downloadTextFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function VenueDetailClient({
  initialVenue,
  initialPlaques,
  analytics,
  publicBaseUrl,
  adminBasePath,
}: VenueDetailClientProps) {
  const router = useRouter();
  const [venue, setVenue] = useState<VenueDetailData>(initialVenue);
  const [plaquesList, setPlaquesList] = useState<VenuePlaqueRow[]>(initialPlaques);

  const [name, setName] = useState(initialVenue.name);
  const [slug, setSlug] = useState(initialVenue.slug);
  const [targetUrl, setTargetUrl] = useState(initialVenue.targetUrl);
  const [plaqueMode, setPlaqueMode] = useState<"unique" | "shared">(
    initialVenue.plaqueMode
  );
  const [sharedQuantity, setSharedQuantity] = useState(
    initialVenue.sharedQuantity
  );

  const [savingVenue, setSavingVenue] = useState(false);
  const [venueMessage, setVenueMessage] = useState<string | null>(null);
  const [venueError, setVenueError] = useState<string | null>(null);

  const [checkingUrl, setCheckingUrl] = useState(false);
  const [urlCheckMsg, setUrlCheckMsg] = useState<string | null>(null);

  const [addCount, setAddCount] = useState(5);
  const [batchPrefix, setBatchPrefix] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [addingPlaques, setAddingPlaques] = useState(false);
  const [plaqueError, setPlaqueError] = useState<string | null>(null);

  const [nfcQueueMode, setNfcQueueMode] = useState(false);
  const [nfcQueueIdx, setNfcQueueIdx] = useState(0);

  const [overrideDrafts, setOverrideDrafts] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        initialPlaques.map((p) => [p.id, p.targetUrlOverride ?? ""])
      )
  );
  const [savingOverrideId, setSavingOverrideId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const totalScans = useMemo(() => {
    return (
      venue.directScans +
      plaquesList.reduce((acc, p) => acc + p.scanCount, 0)
    );
  }, [venue.directScans, plaquesList]);

  const nfcLinksList = useMemo(() => {
    if (plaqueMode === "shared") {
      const count = Math.max(1, sharedQuantity);
      return Array.from({ length: count }, (_, idx) => ({
        code: formatPlaqueCode(idx + 1),
        url: `${publicBaseUrl}/${venue.slug}`,
      }));
    }
    return plaquesList.map((p) => ({
      code: p.code,
      url: `${publicBaseUrl}/${venue.slug}/${p.code}`,
    }));
  }, [plaqueMode, sharedQuantity, plaquesList, publicBaseUrl, venue.slug]);

  async function copyText(key: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  }

  async function handleSaveVenue(e: React.FormEvent) {
    e.preventDefault();
    setSavingVenue(true);
    setVenueError(null);
    setVenueMessage(null);
    try {
      const res = await fetch(`/api/admin/venues/${venue.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          targetUrl,
          plaqueMode,
          sharedQuantity,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        venue?: VenueDetailData;
        error?: string;
      };
      if (!res.ok || !data.venue) {
        setVenueError(data.error || "Ошибка сохранения.");
        setSavingVenue(false);
        return;
      }
      setVenue(data.venue);
      setVenueMessage(
        "Настройки сохранены. Все активные QR и NFC-таблички уже перенаправляют на обновлённый URL."
      );
      router.refresh();
    } catch {
      setVenueError("Сетевая ошибка.");
    } finally {
      setSavingVenue(false);
    }
  }

  async function handleToggleActive() {
    const next = !venue.isActive;
    setVenue((v) => ({ ...v, isActive: next }));
    const res = await fetch(`/api/admin/venues/${venue.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: next }),
    });
    if (!res.ok) {
      setVenue((v) => ({ ...v, isActive: !next }));
    }
  }

  async function handleCheckUrl() {
    if (!targetUrl.trim()) return;
    setCheckingUrl(true);
    setUrlCheckMsg(null);
    try {
      const res = await fetch("/api/admin/check-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrl }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        status?: number;
        latencyMs?: number;
        error?: string;
      };
      setUrlCheckMsg(
        data.ok
          ? `OK · HTTP ${data.status} (${data.latencyMs} мс)`
          : data.error || `HTTP ${data.status || "ERR"}`
      );
    } catch {
      setUrlCheckMsg("Не удалось проверить URL.");
    } finally {
      setCheckingUrl(false);
    }
  }

  async function handleAddBatchPlaques(count: number) {
    setAddingPlaques(true);
    setPlaqueError(null);
    try {
      const res = await fetch(`/api/admin/venues/${venue.id}/plaques`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count, prefix: batchPrefix }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        plaques?: VenuePlaqueRow[];
        error?: string;
      };
      if (!res.ok || !data.plaques) {
        setPlaqueError(data.error || "Не удалось добавить таблички.");
        return;
      }
      setPlaquesList((prev) => [...prev, ...data.plaques!]);
      setPlaqueMode("unique");
      setVenue((v) => ({ ...v, plaqueMode: "unique" }));
      setOverrideDrafts((prev) => ({
        ...prev,
        ...Object.fromEntries(data.plaques!.map((p) => [p.id, ""])),
      }));
    } finally {
      setAddingPlaques(false);
    }
  }

  async function handleAddCustomPlaque(e: React.FormEvent) {
    e.preventDefault();
    if (!customCode.trim()) return;
    setAddingPlaques(true);
    setPlaqueError(null);
    try {
      const res = await fetch(`/api/admin/venues/${venue.id}/plaques`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: customCode }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        plaques?: VenuePlaqueRow[];
        error?: string;
      };
      if (!res.ok || !data.plaques) {
        setPlaqueError(data.error || "Не удалось добавить код.");
        return;
      }
      setPlaquesList((prev) => [...prev, ...data.plaques!]);
      setPlaqueMode("unique");
      setVenue((v) => ({ ...v, plaqueMode: "unique" }));
      setCustomCode("");
    } finally {
      setAddingPlaques(false);
    }
  }

  async function handleSaveOverride(plaqueId: string) {
    setSavingOverrideId(plaqueId);
    setPlaqueError(null);
    const val = (overrideDrafts[plaqueId] ?? "").trim();
    try {
      const res = await fetch(`/api/admin/plaques/${plaqueId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUrlOverride: val || null }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        plaque?: VenuePlaqueRow;
        error?: string;
      };
      if (!res.ok || !data.plaque) {
        setPlaqueError(data.error || "Ошибка обновления URL таблички.");
        return;
      }
      setPlaquesList((prev) =>
        prev.map((p) => (p.id === plaqueId ? data.plaque! : p))
      );
    } finally {
      setSavingOverrideId(null);
    }
  }

  async function handleDeletePlaque(plaqueId: string) {
    const res = await fetch(`/api/admin/plaques/${plaqueId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setPlaquesList((prev) => prev.filter((p) => p.id !== plaqueId));
    }
  }

  function exportNfcTxt() {
    const lines = nfcLinksList.map((item) =>
      plaqueMode === "shared"
        ? item.url
        : `${item.code}\t${item.url}`
    );
    downloadTextFile(
      lines.join("\n"),
      `${venue.slug}-nfc-links.txt`,
      "text/plain;charset=utf-8"
    );
  }

  function exportNfcCsv() {
    const header = "code,nfc_url,target_url\n";
    const rows = nfcLinksList.map((item) => {
      const plaqueObj = plaquesList.find((p) => p.code === item.code);
      const effectiveTarget =
        plaqueObj?.targetUrlOverride || venue.targetUrl;
      return `"${item.code}","${item.url}","${effectiveTarget.replace(/"/g, '""')}"`;
    });
    downloadTextFile(
      header + rows.join("\n"),
      `${venue.slug}-nfc-links.csv`,
      "text/csv;charset=utf-8"
    );
  }

  return (
    <div className="space-y-8">
      {/* Breadcrumb & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-graphite">
        <div>
          <Link
            href={adminBasePath}
            className="inline-flex items-center gap-1.5 font-mono text-[12px] uppercase text-steel hover:text-paper mb-2"
          >
            <ArrowLeft size={13} />
            <span>Ко всем заведениям</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="index-heading text-paper">{venue.name}</h1>
            <button
              type="button"
              onClick={handleToggleActive}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-mono text-[12px] uppercase cursor-pointer ${
                venue.isActive
                  ? "border-paper text-paper"
                  : "border-graphite text-steel"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  venue.isActive ? "bg-periwinkle" : "bg-graphite"
                }`}
              />
              {venue.isActive ? (
                <>
                  <Play size={10} />
                  <span>Активно</span>
                </>
              ) : (
                <>
                  <Pause size={10} />
                  <span>Пауза</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-carbon index-dashed-void px-4 py-2 text-right">
            <div className="font-mono text-[12px] text-steel">ВСЕГО СКАНОВ</div>
            <div className="text-[22px] font-medium text-paper tabular-nums leading-tight">
              {totalScans}
            </div>
          </div>
          <a
            href={`/${venue.slug}`}
            target="_blank"
            rel="noreferrer"
            className="index-pill-btn-muted text-[12px]"
          >
            <span>Тест /{venue.slug}</span>
            <ArrowUpRight size={13} />
          </a>
        </div>
      </div>

      <nav aria-label="Быстрый переход" className="flex flex-wrap gap-2">
        <Link className="dt-btn-primary" href={`${adminBasePath}/batches?venue=${venue.id}`}>Партии</Link>
        <a className="dt-btn-secondary" href="#venue-settings">Назначение</a>
        <a className="dt-btn-secondary" href="#venue-print">Макет и печать</a>
        <a className="dt-btn-secondary" href="#venue-qr">QR и NFC</a>
        <a className="dt-btn-secondary" href="#venue-stats">Аналитика</a>
      </nav>
      <form
        id="venue-settings" onSubmit={handleSaveVenue}
        className="bg-carbon index-dashed-void p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-void pb-3">
          <span className="font-mono text-[12px] uppercase tracking-[0.04em] text-periwinkle">
            Назначение ссылки заведения
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[12px] uppercase text-ash mb-1">
              Название заведения
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-void border border-graphite px-3 py-2 text-[13px] text-paper outline-none focus:border-paper"
            />
          </div>
          <div>
            <label className="block font-mono text-[12px] uppercase text-ash mb-1">
              Slug ({publicBaseUrl}/{slug})
            </label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              className="w-full bg-void border border-graphite px-3 py-2 font-mono text-[13px] text-paper outline-none focus:border-paper"
            />
          </div>
        </div>

        <div>
          <label className="block font-mono text-[12px] uppercase text-ash mb-1">
            Основная целевая ссылка (Google Reviews / сайт)
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              required
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              className="flex-1 bg-void border border-graphite px-3 py-2 text-[13px] text-paper outline-none focus:border-paper"
            />
            <button
              type="button"
              onClick={handleCheckUrl}
              disabled={checkingUrl}
              className="index-pill-btn-muted text-[12px] shrink-0"
            >
              <Globe size={13} />
              <span>{checkingUrl ? "Проверка..." : "Проверить ссылку"}</span>
            </button>
            <a
              href={targetUrl || "#"}
              target="_blank"
              rel="noreferrer"
              className="index-pill-btn-muted text-[12px] shrink-0"
            >
              <ExternalLink size={13} />
              <span>Открыть тест-ссылку</span>
            </a>
          </div>
          {urlCheckMsg ? (
            <div className="mt-1.5 font-mono text-[12px] text-periwinkle">
              {urlCheckMsg}
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div>
            <label className="block font-mono text-[12px] uppercase text-ash mb-1">
              Режим QR/NFC для печати
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPlaqueMode("unique")}
                className={`py-2 px-3 border text-[12px] cursor-pointer ${
                  plaqueMode === "unique"
                    ? "border-paper bg-void text-paper"
                    : "border-graphite bg-void/40 text-steel"
                }`}
              >
                Уникальные коды
              </button>
              <button
                type="button"
                onClick={() => setPlaqueMode("shared")}
                className={`py-2 px-3 border text-[12px] cursor-pointer ${
                  plaqueMode === "shared"
                    ? "border-paper bg-void text-paper"
                    : "border-graphite bg-void/40 text-steel"
                }`}
              >
                1 общий URL
              </button>
            </div>
          </div>

          {plaqueMode === "shared" ? (
            <div>
              <label className="block font-mono text-[12px] uppercase text-ash mb-1">
                Тираж одинаковых табличек (для листа и ZIP)
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={sharedQuantity}
                onChange={(e) =>
                  setSharedQuantity(
                    Math.max(1, Math.min(100, Number(e.target.value) || 1))
                  )
                }
                className="w-full bg-void border border-graphite px-3 py-2 font-mono text-[13px] text-paper outline-none focus:border-paper"
              />
            </div>
          ) : (
            <div className="flex items-end">
              <div className="font-mono text-[12px] text-steel pb-2">
                Прямых переходов на /{venue.slug}:{" "}
                <span className="text-paper">{venue.directScans}</span>
              </div>
            </div>
          )}
        </div>

        {venueError ? (
          <div className="border border-paper/60 bg-void px-3 py-2 font-mono text-[12px] text-paper">
            {venueError}
          </div>
        ) : null}
        {venueMessage ? (
          <div className="border border-periwinkle bg-void px-3 py-2 font-mono text-[12px] text-periwinkle">
            {venueMessage}
          </div>
        ) : null}

        <div className="flex justify-end">
          <button type="submit" disabled={savingVenue} className="index-pill-btn">
            <Save size={14} />
            <span>{savingVenue ? "Сохранение..." : "Сохранить настройки"}</span>
          </button>
        </div>
      </form>

      {/* Scan Telemetry & Analytics */}
      <section id="venue-stats"><VenueAnalytics
        dailyScans={analytics.dailyScans}
        deviceBreakdown={analytics.deviceBreakdown}
        topPlaques={[...plaquesList]
          .sort((a, b) => b.scanCount - a.scanCount)
          .map((p) => ({ code: p.code, scanCount: p.scanCount }))}
        directScans={venue.directScans}
        totalScans={totalScans}
      /></section>

      {/* NFC Links & Individual Plaque Tracking */}
      <section id="venue-qr" className="bg-carbon index-dashed-void p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-void pb-4">
          <div>
            <div className="font-mono text-[12px] uppercase tracking-[0.04em] text-periwinkle">
              ССЫЛКИ ДЛЯ NFC-ЧИПОВ И ИНДИВИДУАЛЬНЫЙ ТРЕКИНГ
            </div>
            <p className="text-[13px] text-steel mt-0.5">
              Записывайте на NTAG213/215 через NFC Tools или скачайте готовым
              списком.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setNfcQueueIdx(0);
                setNfcQueueMode((v) => !v);
              }}
              className={`text-[12px] py-1.5 px-3.5 ${
                nfcQueueMode ? "index-pill-btn" : "index-pill-btn-muted"
              }`}
            >
              <Radio size={13} className={nfcQueueMode ? "" : "text-periwinkle"} />
              <span>Копировать по очереди</span>
            </button>
            <button
              type="button"
              onClick={exportNfcTxt}
              className="index-pill-btn-muted text-[12px] py-1.5 px-3.5"
            >
              <Download size={13} />
              <span>NFC ссылки (.TXT)</span>
            </button>
            <button
              type="button"
              onClick={exportNfcCsv}
              className="index-pill-btn-muted text-[12px] py-1.5 px-3.5"
            >
              <Download size={13} />
              <span>Экспорт (.CSV)</span>
            </button>
          </div>
        </div>

        {/* Sequential Mobile NFC Stepper */}
        {nfcQueueMode && nfcLinksList.length > 0 ? (() => {
          const safeIdx = Math.min(nfcQueueIdx, nfcLinksList.length - 1);
          const current = nfcLinksList[safeIdx];
          const nextItem = nfcLinksList[safeIdx + 1];
          return (
            <div className="bg-void border border-periwinkle p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[12px] uppercase text-periwinkle">
                  ПООЧЕРЁДНАЯ ПРОШИВКА NFC · {safeIdx + 1} ИЗ{" "}
                  {nfcLinksList.length}
                </span>
                <span className="font-mono text-[12px] text-steel">
                  #{current.code}
                </span>
              </div>

              <div className="bg-carbon border border-graphite p-4 text-center space-y-2">
                <div className="text-[28px] font-medium tracking-[-0.02em] text-paper">
                  Табличка #{current.code}
                </div>
                <div className="font-mono text-[13px] text-periwinkle break-all">
                  {current.url}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => copyText(`q-${current.code}`, current.url)}
                  className="index-pill-btn justify-center py-3"
                >
                  {copiedKey === `q-${current.code}` ? (
                    <Check size={15} />
                  ) : (
                    <Copy size={15} />
                  )}
                  <span>
                    {copiedKey === `q-${current.code}`
                      ? "Скопировано!"
                      : "Скопировать ссылку"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    await copyText(`q-${current.code}`, current.url);
                    if (safeIdx + 1 < nfcLinksList.length) {
                      setNfcQueueIdx(safeIdx + 1);
                    }
                  }}
                  className="index-pill-btn-muted justify-center py-3"
                >
                  <span>
                    {nextItem
                      ? `Скопировать и далее → #${nextItem.code}`
                      : "Последняя табличка"}
                  </span>
                  <ArrowRight size={14} />
                </button>
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={safeIdx === 0}
                  onClick={() => setNfcQueueIdx((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1 font-mono text-[12px] text-steel hover:text-paper disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft size={14} />
                  <span>Предыдущая</span>
                </button>
                <button
                  type="button"
                  disabled={safeIdx >= nfcLinksList.length - 1}
                  onClick={() =>
                    setNfcQueueIdx((i) =>
                      Math.min(nfcLinksList.length - 1, i + 1)
                    )
                  }
                  className="inline-flex items-center gap-1 font-mono text-[12px] text-steel hover:text-paper disabled:opacity-40 cursor-pointer"
                >
                  <span>Следующая</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          );
        })() : null}

        {/* Add Plaques Controls */}
        <div className="flex flex-col lg:flex-row gap-3 justify-between bg-void border border-graphite p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[12px] text-steel">
              Партия:
            </span>
            <input
              type="number"
              min={1}
              max={100}
              value={addCount}
              onChange={(e) =>
                setAddCount(
                  Math.max(1, Math.min(100, Number(e.target.value) || 1))
                )
              }
              className="w-16 bg-carbon border border-graphite px-2 py-1.5 font-mono text-[12px] text-paper outline-none"
            />
            <input
              type="text"
              value={batchPrefix}
              onChange={(e) => setBatchPrefix(e.target.value.toLowerCase())}
              placeholder="Префикс (напр. t → t1)"
              className="w-40 bg-carbon border border-graphite px-2.5 py-1.5 font-mono text-[12px] text-paper placeholder:text-steel outline-none focus:border-paper"
            />
            <button
              type="button"
              disabled={addingPlaques}
              onClick={() => handleAddBatchPlaques(addCount)}
              className="index-pill-btn text-[12px] py-1.5 px-3.5"
            >
              <Plus size={13} />
              <span>+{addCount} шт.</span>
            </button>
          </div>

          <form
            onSubmit={handleAddCustomPlaque}
            className="flex flex-wrap items-center gap-2"
          >
            <input
              type="text"
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value.toLowerCase())}
              placeholder="Свой код (напр. table-5)"
              className="bg-carbon border border-graphite px-3 py-1.5 font-mono text-[12px] text-paper placeholder:text-steel outline-none focus:border-paper"
            />
            <button
              type="submit"
              disabled={addingPlaques || !customCode.trim()}
              className="index-pill-btn-muted text-[12px] py-1.5 px-3.5"
            >
              Добавить код
            </button>
          </form>
        </div>

        {plaqueError ? (
          <div className="border border-paper/60 bg-void px-3 py-2 font-mono text-[12px] text-paper">
            {plaqueError}
          </div>
        ) : null}

        {plaqueMode === "shared" ? (
          <div className="bg-void border border-graphite p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <div className="font-mono text-[12px] uppercase text-steel mb-1">
                ОБЩИЙ URL ДЛЯ ВСЕХ {sharedQuantity} ТАБЛИЧЕК
              </div>
              <div className="font-mono text-[14px] text-paper">
                {publicBaseUrl}/{venue.slug}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                copyText("shared", `${publicBaseUrl}/${venue.slug}`)
              }
              className="index-pill-btn text-[12px] py-1.5 px-4"
            >
              {copiedKey === "shared" ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedKey === "shared" ? "Скопировано" : "Копировать URL"}</span>
            </button>
          </div>
        ) : null}

        {plaquesList.length > 0 ? (
          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {plaquesList.map((plaque) => {
              const shortUrl = `${publicBaseUrl}/${venue.slug}/${plaque.code}`;
              const draft = overrideDrafts[plaque.id] ?? "";
              const changed = draft.trim() !== (plaque.targetUrlOverride ?? "");

              return (
                <div
                  key={plaque.id}
                  className="bg-void border border-graphite p-3 flex flex-col lg:flex-row lg:items-center gap-3"
                >
                  <div className="flex items-center gap-3 min-w-[240px]">
                    <span className="font-mono text-[12px] font-medium px-2 py-1 border border-graphite text-periwinkle">
                      #{plaque.code}
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-[12px] text-paper truncate">
                        {shortUrl.replace(/^https?:\/\//, "")}
                      </div>
                      <div className="font-mono text-[12px] text-steel">
                        Сканов: {plaque.scanCount}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(plaque.id, shortUrl)}
                      className="p-1.5 text-steel hover:text-paper cursor-pointer"
                      title="Копировать URL для NFC"
                    >
                      {copiedKey === plaque.id ? (
                        <Check size={14} className="text-periwinkle" />
                      ) : (
                        <Copy size={14} />
                      )}
                    </button>
                  </div>

                  <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="url"
                      value={draft}
                      onChange={(e) =>
                        setOverrideDrafts((prev) => ({
                          ...prev,
                          [plaque.id]: e.target.value,
                        }))
                      }
                      placeholder={`По умолчанию → ${venue.targetUrl}`}
                      className="flex-1 bg-carbon border border-graphite px-2.5 py-1.5 text-[12px] text-paper placeholder:text-steel outline-none focus:border-paper"
                    />
                    <div className="flex items-center gap-1.5 shrink-0">
                      {changed ? (
                        <button
                          type="button"
                          disabled={savingOverrideId === plaque.id}
                          onClick={() => handleSaveOverride(plaque.id)}
                          className="index-pill-btn text-[12px] py-1 px-3"
                        >
                          {savingOverrideId === plaque.id ? "..." : "Сохранить"}
                        </button>
                      ) : null}
                      <a
                        href={`/${venue.slug}/${plaque.code}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 border border-graphite text-steel hover:text-paper"
                        title="Проверить редирект"
                      >
                        <ArrowUpRight size={13} />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDeletePlaque(plaque.id)}
                        className="p-1.5 border border-graphite text-steel hover:text-paper cursor-pointer"
                        title="Удалить табличку"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-[13px] text-steel border border-graphite bg-void p-4">
            Индивидуальных кодов пока нет — используется общий адрес{" "}
            <span className="font-mono text-paper">/{venue.slug}</span>.
          </div>
        )}
      </section>

      {/* Embedded Plaque Prepress Visual Editor */}
      <section id="venue-print" className="space-y-3">
        <div>
          <span className="index-eyebrow mb-2">
            <span className="w-1.5 h-1.5 rounded-full bg-periwinkle inline-block" />
            МАКЕТ И ПЕЧАТЬ
          </span>
          <h2 className="index-subheading text-paper">
            Редактор табличек и экспорт PDF
          </h2>
        </div>

        <PlaqueEditor
          venueId={venue.id}
          venueName={venue.name}
          venueSlug={venue.slug}
          initialDesign={venue.designConfig}
          plaques={nfcLinksList}
          defaultUrl={`${publicBaseUrl}/${venue.slug}`}
          plaqueMode={plaqueMode}
          sharedQuantity={sharedQuantity}
          onSaved={(updatedDesign) =>
            setVenue((v) => ({ ...v, designConfig: updatedDesign }))
          }
        />
      </section>
    </div>
  );
}
