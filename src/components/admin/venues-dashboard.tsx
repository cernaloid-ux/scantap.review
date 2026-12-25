"use client";

import {
  ArrowUpRight,
  Check,
  Copy,
  Globe,
  Pause,
  Play,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";
import { slugify } from "@/lib/validation";
import {
  DEFAULT_PLAQUE_DESIGN,
  PLAQUE_THEME_PRESETS,
  type PlaqueDesignConfig,
  type PlaqueThemePreset,
} from "@/types/plaque";

export interface VenueSummaryItem {
  id: string;
  name: string;
  slug: string;
  targetUrl: string;
  isActive: boolean;
  plaqueMode: "unique" | "shared";
  sharedQuantity: number;
  directScans: number;
  plaqueCount: number;
  uniquePlaqueCount: number;
  totalScans: number;
  lastScannedAt: string | Date | null;
}

interface VenuesDashboardProps {
  initialVenues: VenueSummaryItem[];
  publicBaseUrl: string;
  adminBasePath: string;
}

export function VenuesDashboard({
  initialVenues,
  publicBaseUrl,
  adminBasePath,
}: VenuesDashboardProps) {
  const router = useRouter();
  const [venuesList, setVenuesList] = useState<VenueSummaryItem[]>(initialVenues);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "paused">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Create form state
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [targetUrl, setTargetUrl] = useState("");
  const [plaqueMode, setPlaqueMode] = useState<"unique" | "shared">("unique");
  const [quantity, setQuantity] = useState(10);
  const [prefix, setPrefix] = useState("");
  const [themePreset, setThemePreset] = useState<PlaqueThemePreset>("light");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [urlCheckResult, setUrlCheckResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [checkingUrl, setCheckingUrl] = useState(false);

  const filteredVenues = useMemo(() => {
    const q = search.trim().toLowerCase();
    return venuesList.filter((v) => {
      if (statusFilter === "active" && !v.isActive) return false;
      if (statusFilter === "paused" && v.isActive) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.slug.toLowerCase().includes(q) ||
        v.targetUrl.toLowerCase().includes(q)
      );
    });
  }, [venuesList, search, statusFilter]);

  const stats = useMemo(() => {
    let totalPlaques = 0;
    let totalScans = 0;
    let activeCount = 0;
    for (const v of venuesList) {
      totalPlaques += v.plaqueCount;
      totalScans += v.totalScans;
      if (v.isActive) activeCount += 1;
    }
    return {
      totalVenues: venuesList.length,
      activeCount,
      totalPlaques,
      totalScans,
    };
  }, [venuesList]);

  function handleNameChange(val: string) {
    setName(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  }

  async function handleCheckUrl() {
    if (!targetUrl.trim()) return;
    setCheckingUrl(true);
    setUrlCheckResult(null);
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
      if (data.ok) {
        setUrlCheckResult({
          ok: true,
          message: `OK · HTTP ${data.status} (${data.latencyMs} мс)`,
        });
      } else {
        setUrlCheckResult({
          ok: false,
          message: data.error || `HTTP ${data.status || "ERR"}`,
        });
      }
    } catch {
      setUrlCheckResult({ ok: false, message: "Ошибка проверки ссылки." });
    } finally {
      setCheckingUrl(false);
    }
  }

  async function handleCreateVenue(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    setCreating(true);

    const designConfig: PlaqueDesignConfig = {
      ...DEFAULT_PLAQUE_DESIGN,
      themePreset,
      ...PLAQUE_THEME_PRESETS[themePreset],
    };

    try {
      const res = await fetch("/api/admin/venues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          targetUrl,
          plaqueMode,
          quantity,
          prefix,
          designConfig,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        venue?: VenueSummaryItem;
        error?: string;
      };
      if (!res.ok || !data.venue) {
        setCreateError(data.error || "Не удалось создать заведение.");
        setCreating(false);
        return;
      }

      router.push(`${adminBasePath}/venues/${data.venue.id}`);
      router.refresh();
    } catch {
      setCreateError("Сетевая ошибка при создании заведения.");
      setCreating(false);
    }
  }

  async function handleToggleActive(venue: VenueSummaryItem) {
    const nextActive = !venue.isActive;
    setVenuesList((prev) =>
      prev.map((v) => (v.id === venue.id ? { ...v, isActive: nextActive } : v))
    );

    const res = await fetch(`/api/admin/venues/${venue.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: nextActive }),
    });
    if (!res.ok) {
      // revert
      setVenuesList((prev) =>
        prev.map((v) =>
          v.id === venue.id ? { ...v, isActive: venue.isActive } : v
        )
      );
    }
  }

  async function handleDeleteVenue(venue: VenueSummaryItem) {
    if (
      !window.confirm(
        `Удалить заведение «${venue.name}» и все его таблички (${venue.plaqueCount} шт.)? Это действие необратимо.`
      )
    ) {
      return;
    }

    const res = await fetch(`/api/admin/venues/${venue.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setVenuesList((prev) => prev.filter((v) => v.id !== venue.id));
    }
  }

  async function copyUrl(id: string, fullUrl: string) {
    await navigator.clipboard.writeText(fullUrl);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  }

  return (
    <div className="space-y-8">
      {/* Header + CTA */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-graphite">
        <div>
          <span className="index-eyebrow mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-periwinkle inline-block" />
            ScanTap Studio
          </span>
          <h1 className="index-heading text-paper">Заведения и таблички</h1>
          <p className="text-[14px] text-steel mt-1">
            Здесь можно менять ссылки заведений или создавать партии без привязки к заведению.
          </p>
        </div>

        <Link href={`${adminBasePath}/batches`} className="dt-btn-secondary">История партий</Link>
        <Link href={`${adminBasePath}/editor`} className="dt-btn-primary shrink-0">
          <Plus size={14} /> Создать партию
        </Link>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="index-pill-btn-muted shrink-0"
        >
          {showCreate ? <X size={14} /> : <Plus size={14} />}
          <span>{showCreate ? "Закрыть форму" : "Новое заведение"}</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: "ВСЕГО ЗАВЕДЕНИЙ", value: stats.totalVenues },
          { label: "АКТИВНЫХ КАМПАНИЙ", value: stats.activeCount },
          { label: "ТАБЛИЧЕК В ПАРТИЯХ", value: stats.totalPlaques },
          { label: "ВСЕГО СКАНИРОВАНИЙ", value: stats.totalScans },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-carbon index-dashed-void p-4 sm:p-5"
          >
            <div className="font-mono text-[12px] uppercase tracking-[0.04em] text-steel mb-2">
              {stat.label}
            </div>
            <div className="text-[28px] font-medium tracking-[-0.02em] text-paper tabular-nums leading-none">
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Create Venue Form */}
      {showCreate ? (
        <form
          onSubmit={handleCreateVenue}
          className="bg-carbon index-dashed-void p-5 sm:p-7 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-void pb-3">
            <div className="font-mono text-[12px] uppercase tracking-[0.04em] text-periwinkle">
              СОЗДАНИЕ ЗАВЕДЕНИЯ И ПАРТИИ QR/NFC
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[12px] uppercase text-ash mb-1.5">
                Название заведения
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Например: Domino's Pizza"
                className="w-full bg-void border border-graphite px-3.5 py-2.5 text-[14px] text-paper placeholder:text-steel outline-none focus:border-paper"
              />
            </div>

            <div>
              <label className="block font-mono text-[12px] uppercase text-ash mb-1.5">
                URL-слаг ({publicBaseUrl}/{slug || "slug"})
              </label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value.toLowerCase());
                }}
                placeholder="dominos-pizza"
                className="w-full bg-void border border-graphite px-3.5 py-2.5 font-mono text-[13px] text-paper placeholder:text-steel outline-none focus:border-paper"
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[12px] uppercase text-ash mb-1.5">
              Целевая ссылка переадресации (Google Reviews, Яндекс Карты, 2GIS или сайт)
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                required
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://g.page/r/..."
                className="flex-1 bg-void border border-graphite px-3.5 py-2.5 text-[14px] text-paper placeholder:text-steel outline-none focus:border-paper"
              />
              <button
                type="button"
                onClick={handleCheckUrl}
                disabled={checkingUrl || !targetUrl.trim()}
                className="index-pill-btn-muted shrink-0"
              >
                <Globe size={14} />
                <span>{checkingUrl ? "Проверка..." : "Проверить ссылку"}</span>
              </button>
            </div>
            {urlCheckResult ? (
              <div className="mt-2 font-mono text-[12px] text-periwinkle">
                {urlCheckResult.message}
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-1">
            <div className="lg:col-span-2">
              <label className="block font-mono text-[12px] uppercase text-ash mb-1.5">
                Режим генерации табличек
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPlaqueMode("unique")}
                  className={`p-3 border text-left cursor-pointer ${
                    plaqueMode === "unique"
                      ? "border-paper bg-void"
                      : "border-graphite bg-void/40 hover:border-steel"
                  }`}
                >
                  <div className="text-[13px] font-medium text-paper">
                    Уникальные коды (трекинг)
                  </div>
                  <div className="font-mono text-[12px] text-steel mt-0.5">
                    /{slug || "slug"}/{prefix ? `${prefix}1` : "01"}, /{prefix ? `${prefix}2` : "02"} … /{prefix ? `${prefix}${quantity}` : String(quantity).padStart(2, "0")}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setPlaqueMode("shared")}
                  className={`p-3 border text-left cursor-pointer ${
                    plaqueMode === "shared"
                      ? "border-paper bg-void"
                      : "border-graphite bg-void/40 hover:border-steel"
                  }`}
                >
                  <div className="text-[13px] font-medium text-paper">
                    Одинаковые (1 общий URL)
                  </div>
                  <div className="font-mono text-[12px] text-steel mt-0.5">
                    Все {quantity} шт. → /{slug || "slug"}
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[12px] uppercase text-ash mb-1.5">
                Количество табличек (1–100)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(
                      Math.max(1, Math.min(100, Number(e.target.value) || 1))
                    )
                  }
                  className="w-24 bg-void border border-graphite px-3 py-2.5 font-mono text-[14px] text-paper outline-none focus:border-paper"
                />
                <div className="flex gap-1">
                  {[1, 5, 10, 20, 50].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setQuantity(preset)}
                      className={`px-2 py-2 border font-mono text-[12px] cursor-pointer ${
                        quantity === preset
                          ? "border-paper text-paper bg-void"
                          : "border-graphite text-steel hover:text-paper"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
              {plaqueMode === "unique" ? (
                <div className="mt-2.5">
                  <input
                    type="text"
                    value={prefix}
                    onChange={(e) => setPrefix(e.target.value.toLowerCase())}
                    placeholder="Префикс кодов (пусто → 01, 02; напр. t → t1, t2)"
                    className="w-full bg-void border border-graphite px-3 py-2 font-mono text-[12px] text-paper placeholder:text-steel outline-none focus:border-paper"
                  />
                </div>
              ) : null}
            </div>
          </div>

          <div>
            <label className="block font-mono text-[12px] uppercase text-ash mb-1.5">
              Стартовый стиль таблички
            </label>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "light", label: "Светлая (Белая)" },
                  { id: "dark", label: "Тёмная (Чёрная)" },
                  { id: "blueprint", label: "Blueprint (Индекс)" },
                ] as { id: PlaqueThemePreset; label: string }[]
              ).map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setThemePreset(theme.id)}
                  className={`px-3.5 py-2 border text-[12px] cursor-pointer ${
                    themePreset === theme.id
                      ? "border-paper bg-void text-paper"
                      : "border-graphite bg-void/40 text-steel"
                  }`}
                >
                  {theme.label}
                </button>
              ))}
            </div>
          </div>

          {createError ? (
            <div className="border border-paper/60 bg-void px-3.5 py-2.5 font-mono text-[12px] text-paper">
              {createError}
            </div>
          ) : null}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="index-pill-btn-muted"
            >
              Отмена
            </button>
            <button type="submit" disabled={creating} className="index-pill-btn">
              <Plus size={14} />
              <span>
                {creating ? "Создание партии..." : "Создать и открыть редактор"}
              </span>
            </button>
          </div>
        </form>
      ) : null}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-steel pointer-events-none"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск по названию, slug или URL..."
            className="w-full bg-carbon border border-graphite focus:border-paper outline-none pl-10 pr-4 py-2.5 text-[13px] text-paper placeholder:text-steel"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              { id: "all", label: "Все" },
              { id: "active", label: "Активные" },
              { id: "paused", label: "Пауза" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`px-3.5 py-2 border font-mono text-[12px] uppercase cursor-pointer ${
                statusFilter === f.id
                  ? "border-paper bg-carbon text-paper"
                  : "border-graphite text-steel hover:text-paper"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Venues List */}
      {filteredVenues.length === 0 ? (
        <div className="bg-carbon index-dashed-void p-10 text-center">
          <p className="text-[15px] text-ash mb-4">
            {venuesList.length === 0
              ? "Пока нет ни одного заведения. Создайте первую партию NFC/QR-табличек."
              : "По заданному фильтру ничего не найдено."}
          </p>
          {venuesList.length === 0 ? (
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="index-pill-btn"
            >
              <Plus size={14} />
              <span>Добавить заведение</span>
            </button>
          ) : null}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredVenues.map((venue) => {
            const shortUrl = `${publicBaseUrl}/${venue.slug}`;
            return (
              <div
                key={venue.id}
                className="bg-carbon index-dashed-void p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`${adminBasePath}/venues/${venue.id}`}
                      className="text-[18px] font-bold tracking-[-0.01em] text-paper hover:text-periwinkle transition-colors"
                    >
                      {venue.name}
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleToggleActive(venue)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-mono text-[12px] uppercase cursor-pointer ${
                        venue.isActive
                          ? "border-paper/60 text-paper"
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
                          <Play size={9} />
                          <span>Активно</span>
                        </>
                      ) : (
                        <>
                          <Pause size={9} />
                          <span>Пауза</span>
                        </>
                      )}
                    </button>

                    <span className="font-mono text-[12px] uppercase text-steel border border-graphite px-2 py-0.5">
                      {venue.plaqueCount} шт ·{" "}
                      {venue.plaqueMode === "unique" ? "Уникальные" : "1 общий URL"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]">
                    <div className="flex items-center gap-1.5 font-mono text-paper">
                      <span>{shortUrl.replace(/^https?:\/\//, "")}</span>
                      <button
                        type="button"
                        onClick={() => copyUrl(venue.id, shortUrl)}
                        className="text-steel hover:text-paper cursor-pointer"
                        title="Копировать базовый URL"
                      >
                        {copiedId === venue.id ? (
                          <Check size={13} className="text-periwinkle" />
                        ) : (
                          <Copy size={13} />
                        )}
                      </button>
                    </div>

                    <a
                      href={venue.targetUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-steel hover:text-paper truncate max-w-[340px] inline-flex items-center gap-1"
                    >
                      <span className="truncate">→ {venue.targetUrl}</span>
                      <ArrowUpRight size={12} className="shrink-0" />
                    </a>
                  </div>
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-4 pt-3 lg:pt-0 border-t lg:border-t-0 border-void">
                  <div className="text-left lg:text-right">
                    <div className="font-mono text-[12px] uppercase text-steel">
                      СКАНИРОВАНИЙ
                    </div>
                    <div className="text-[20px] font-bold text-paper tabular-nums leading-tight">
                      {venue.totalScans}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link className="dt-btn-secondary" href={`${adminBasePath}/batches?venue=${venue.id}`}>Партии</Link>
                    <Link
                      href={`${adminBasePath}/venues/${venue.id}`}
                      className="index-pill-btn text-[12px] py-1.5 px-4"
                    >
                      Открыть / Дизайн
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDeleteVenue(venue)}
                      className="p-2 border border-graphite text-steel hover:text-paper hover:border-paper cursor-pointer"
                      title="Удалить заведение"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
