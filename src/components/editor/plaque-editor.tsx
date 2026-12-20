"use client";

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Check,
  Download,
  Eye,
  FileCode2,
  FileText,
  FolderArchive,
  Grid3X3,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Maximize2,
  Palette,
  QrCode,
  RotateCcw,
  Ruler,
  Save,
  Scissors,
  SlidersHorizontal,
  Trash2,
  Type,
  Upload,
  X,
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import {
  buildBatchZipBlob,
  buildImpositionPdfBytes,
  buildPlaquePdfBytes,
  buildPlaqueSvgString,
  computeImpositionGrid,
  renderPlaquePngBlob,
  SHEET_DIMENSIONS_MM,
  type SheetPreset,
} from "@/lib/prepress/export";
import { loadPrepressFonts, type PrepressFontSet } from "@/lib/prepress/fonts";
import {
  buildStandaloneQrPngDataUrl,
  buildStandaloneQrSvg,
} from "@/lib/prepress/qr";
import { parseAndSanitizeSvgLogo } from "@/lib/prepress/svg-sanitize";
import { formatPlaqueCode } from "@/lib/validation";
import {
  DEFAULT_ELEMENT_OFFSETS_Y,
  PLAQUE_FORMAT_PRESETS,
  PLAQUE_TEMPLATES,
  PLAQUE_THEME_PRESETS,
  mergePlaqueDesign,
  type BrandCornerPosition,
  type PlaqueAlignment,
  type PlaqueDesignConfig,
  type PlaqueElementAlignments,
  type PlaqueElementOffsetsY,
  type PlaqueLayoutPreset,
  type PlaqueTemplatePreset,
  type PlaqueThemePreset,
} from "@/types/plaque";
import { PlaquePreview } from "./plaque-preview";

export interface EditorPlaqueItem {
  code: string;
  url: string;
}

interface PlaqueEditorProps {
  batch?: { id: string; templateId: string; batchDate: string };
  excluded?: string[];
  venueId?: string;
  venueName?: string;
  venueSlug?: string;
  initialDesign?: PlaqueDesignConfig;
  plaques?: EditorPlaqueItem[];
  defaultUrl?: string;
  plaqueMode?: "unique" | "shared";
  sharedQuantity?: number;
  onSaved?: (design: PlaqueDesignConfig) => void;
}

type EditorTab =
  | "templates"
  | "format"
  | "colors"
  | "text"
  | "logo"
  | "layout"
  | "export";

const TABS: { id: EditorTab; label: string; icon: React.ReactNode }[] = [
  { id: "templates", label: "Шаблон", icon: <LayoutTemplate size={14} /> },
  { id: "format", label: "Формат", icon: <Ruler size={14} /> },
  { id: "colors", label: "Цвета", icon: <Palette size={14} /> },
  { id: "text", label: "Текст", icon: <Type size={14} /> },
  { id: "logo", label: "Лого", icon: <Upload size={14} /> },
  { id: "layout", label: "Макет", icon: <SlidersHorizontal size={14} /> },
  { id: "export", label: "Экспорт", icon: <Download size={14} /> },
];

function isDarkHex(hex: string): boolean {
  const normalized = hex.replace("#", "").trim();
  if (!/^[0-9a-f]{6}$/i.test(normalized)) return false;
  const r = parseInt(normalized.slice(0, 2), 16);
  const g = parseInt(normalized.slice(2, 4), 16);
  const b = parseInt(normalized.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b < 128;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  try {
    a.click();
  } finally {
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

function ColorInputField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 border border-graphite bg-void px-3 py-2">
      <span className="text-[12px] text-ash">{label}</span>
      <span className="flex items-center gap-2">
        <input
          type="color"
          value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#000000"}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="w-6 h-6 bg-transparent border border-graphite cursor-pointer p-0"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={7}
          className="w-[74px] bg-carbon border border-graphite px-2 py-1 font-mono text-[12px] text-paper uppercase outline-none focus:border-paper"
        />
      </span>
    </label>
  );
}

function ToggleRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="w-full flex items-center justify-between gap-3 border border-graphite bg-void px-3 py-2.5 text-left hover:border-steel transition-colors cursor-pointer"
    >
      <div>
        <div className="text-[13px] text-paper">{label}</div>
        {hint ? <div className="text-[12px] text-steel">{hint}</div> : null}
      </div>
      <span
        className={`w-9 h-5 rounded-full border flex items-center px-0.5 shrink-0 transition-colors ${
          checked
            ? "border-paper bg-paper justify-end"
            : "border-graphite bg-carbon justify-start"
        }`}
      >
        <span
          className={`w-3.5 h-3.5 rounded-full ${
            checked ? "bg-void" : "bg-steel"
          }`}
        />
      </span>
    </button>
  );
}

function AlignmentPicker({
  value,
  onChange,
}: {
  value: PlaqueAlignment;
  onChange: (next: PlaqueAlignment) => void;
}) {
  const options: { id: PlaqueAlignment; label: string; icon: React.ReactNode }[] = [
    { id: "left", label: "Слева", icon: <AlignLeft size={13} /> },
    { id: "center", label: "Центр", icon: <AlignCenter size={13} /> },
    { id: "right", label: "Справа", icon: <AlignRight size={13} /> },
  ];
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => onChange(opt.id)}
          className={`flex items-center justify-center gap-1 py-1.5 border text-[12px] cursor-pointer ${
            value === opt.id
              ? "border-paper bg-carbon text-paper"
              : "border-graphite bg-void text-ash hover:border-steel"
          }`}
        >
          {opt.icon}
          <span>{opt.label}</span>
        </button>
      ))}
    </div>
  );
}

function RangeSliderRow({
  label,
  displayValue,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  displayValue: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (next: number) => void;
}) {
  return (
    <div>
      <label className="flex justify-between font-mono text-[12px] uppercase text-steel mb-1">
        <span>{label}</span>
        <span className="text-ash">{displayValue}</span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-periwinkle"
      />
    </div>
  );
}

function ElementLayoutCard({
  title,
  enabled,
  onToggle,
  alignment,
  onAlignChange,
  sizeLabel,
  sizeDisplay,
  sizeValue,
  sizeMin,
  sizeMax,
  sizeStep,
  onSizeChange,
  offsetX,
  onMoveX,
  offsetY,
  onOffsetChange,
  extra,
}: {
  title: string;
  enabled?: boolean;
  onToggle?: (next: boolean) => void;
  alignment?: PlaqueAlignment;
  onAlignChange?: (next: PlaqueAlignment) => void;
  sizeLabel: string;
  sizeDisplay: string;
  sizeValue: number;
  sizeMin: number;
  sizeMax: number;
  sizeStep: number;
  onSizeChange: (next: number) => void;
  offsetX?: number;
  onMoveX?: (next: number) => void;
  offsetY: number;
  onOffsetChange: (next: number) => void;
  extra?: React.ReactNode;
}) {
  return (
    <div className="border border-graphite bg-void p-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[12px] uppercase tracking-[0.04em] text-paper">
          {title}
        </span>
        {typeof enabled === "boolean" && onToggle ? (
          <button
            type="button"
            onClick={() => onToggle(!enabled)}
            className={`px-2 py-0.5 font-mono text-[12px] uppercase border cursor-pointer ${
              enabled
                ? "border-periwinkle text-periwinkle"
                : "border-graphite text-steel"
            }`}
          >
            {enabled ? "ВКЛ" : "ВЫКЛ"}
          </button>
        ) : null}
      </div>

      {extra}

      {alignment && onAlignChange ? (
        <AlignmentPicker value={alignment} onChange={onAlignChange} />
      ) : null}

      <RangeSliderRow
        label={sizeLabel}
        displayValue={sizeDisplay}
        min={sizeMin}
        max={sizeMax}
        step={sizeStep}
        value={sizeValue}
        onChange={onSizeChange}
      />

      {onMoveX && (
        <RangeSliderRow
          label="Сдвиг по X (мм)"
          displayValue={`${(offsetX ?? 0).toFixed(1)} мм`}
          min={-20}
          max={20}
          step={0.5}
          value={offsetX ?? 0}
          onChange={onMoveX}
        />
      )}
      <RangeSliderRow
        label="Сдвиг по Y (мм)"
        displayValue={`${offsetY > 0 ? "+" : ""}${offsetY.toFixed(1)} мм`}
        min={-20}
        max={20}
        step={0.5}
        value={offsetY}
        onChange={onOffsetChange}
      />
    </div>
  );
}

export function PlaqueEditor({
  batch,
  excluded,
  venueId,
  venueName,
  venueSlug,
  initialDesign,
  plaques = [],
  defaultUrl = "https://scantap.review/demo",
  plaqueMode = "unique",
  sharedQuantity = 1,
  onSaved,
}: PlaqueEditorProps) {
  const [design, setDesign] = useState<PlaqueDesignConfig>(() =>
    mergePlaqueDesign(initialDesign)
  );
  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    JSON.stringify(mergePlaqueDesign(initialDesign))
  );
  const [fonts, setFonts] = useState<PrepressFontSet | null>(null);
  const advanced = React.useRef<HTMLDetailsElement>(null);
  const [activeTab, setActiveTab] = useState<EditorTab>(batch ? "export" : "templates");
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(batch?.templateId ?? null);

  const [showCenterGrid, setShowCenterGrid] = useState(!batch);
  const [showPrintOverlay, setShowPrintOverlay] = useState(false);
  const [showRuler, setShowRuler] = useState(!batch);
  const [isFullscreenPreview, setIsFullscreenPreview] = useState(false);
  const [zoom, setZoom] = useState(1);

  const [selectedCode, setSelectedCode] = useState<string>(
    plaques[0]?.code ?? "01"
  );
  const [standaloneUrl, setStandaloneUrl] = useState(defaultUrl);
  const [standaloneQty, setStandaloneQty] = useState(10);

  const [sheetPreset, setSheetPreset] = useState<SheetPreset>("SRA3");
  const [cellGapMm, setCellGapMm] = useState(2);

  const [exporting, setExporting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    loadPrepressFonts()
      .then((loaded) => {
        if (mounted) setFonts(loaded);
      })
      .catch((err) => {
        console.error("Failed loading prepress fonts:", err);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const currentSnapshot = useMemo(() => JSON.stringify(design), [design]);
  const hasUnsavedChanges = Boolean(venueId || batch) && currentSnapshot !== savedSnapshot;

  const effectiveItems: EditorPlaqueItem[] = useMemo(() => {
    if (batch || (venueId && plaques.length > 0)) {
      return plaques;
    }
    if (venueId && plaqueMode === "shared") {
      const count = Math.max(1, Math.min(100, sharedQuantity));
      return Array.from({ length: count }, (_, idx) => ({
        code: formatPlaqueCode(idx + 1),
        url: defaultUrl,
      }));
    }
    if (venueId) {
      return [{ code: "01", url: defaultUrl }];
    }
    return Array.from({ length: Math.max(1, standaloneQty) }, (_, idx) => ({
      code: formatPlaqueCode(idx + 1),
      url: standaloneUrl || "https://scantap.review",
    }));
  }, [
    batch,
    venueId,
    plaques,
    plaqueMode,
    sharedQuantity,
    defaultUrl,
    standaloneQty,
    standaloneUrl,
  ]);

  const activePreviewItem = useMemo(() => {
    return (
      effectiveItems.find((item) => item.code === selectedCode) ??
      effectiveItems[0] ?? { code: "01", url: defaultUrl }
    );
  }, [effectiveItems, selectedCode, defaultUrl]);

  const printItems = excluded ? effectiveItems.filter(it => !excluded.includes(it.code)) : effectiveItems;
  const impositionInfo = useMemo(() => {
    const pageW = design.widthMm + design.bleedMm * 2;
    const pageH = design.heightMm + design.bleedMm * 2;
    const grid = computeImpositionGrid(pageW, pageH, sheetPreset, 5, cellGapMm);
    const totalSheets = grid.perSheet ? Math.ceil(printItems.length / grid.perSheet) : 0;
    return { ...grid, totalSheets };
  }, [
    design.widthMm,
    design.heightMm,
    design.bleedMm,
    sheetPreset,
    cellGapMm,
    printItems.length,
  ]);

  function updateDesign<K extends keyof PlaqueDesignConfig>(
    key: K,
    value: PlaqueDesignConfig[K]
  ) {
    setDesign((prev) => ({ ...prev, [key]: value }));
  }

  function updateElementAlignment<K extends keyof PlaqueElementAlignments>(
    key: K,
    value: PlaqueAlignment
  ) {
    setDesign((prev) => ({
      ...prev,
      elementAlignments: { ...prev.elementAlignments, [key]: value },
    }));
  }

  function updateElementOffset<K extends keyof PlaqueElementOffsetsY>(
    key: K,
    value: number
  ) {
    setDesign((prev) => ({
      ...prev,
      elementOffsetsY: { ...prev.elementOffsetsY, [key]: value },
    }));
  }

  function moveElement(key: keyof PlaqueElementOffsetsY, x: number, y: number) {
    setDesign(prev => ({
      ...prev,
      elementOffsetsX: { ...prev.elementOffsetsX, [key]: x },
      elementOffsetsY: { ...prev.elementOffsetsY, [key]: y },
    }));
  }

  function toggleQuietZoneBg(enabled: boolean) {
    setDesign((prev) => {
      let nextQrColor = prev.qrColor;
      if (enabled && !isDarkHex(prev.qrQuietZoneColor) && !isDarkHex(prev.qrColor)) {
        nextQrColor = "#000000";
      } else if (
        !enabled &&
        isDarkHex(prev.backgroundColor) &&
        isDarkHex(prev.qrColor)
      ) {
        nextQrColor = "#FFFFFF";
      }
      return {
        ...prev,
        qrQuietZoneBg: enabled,
        qrColor: nextQrColor,
      };
    });
  }

  function applyThemePreset(preset: PlaqueThemePreset) {
    if (!batch) setActiveTemplateId(null);
    setDesign((prev) => ({
      ...prev,
      themePreset: preset,
      ...PLAQUE_THEME_PRESETS[preset],
    }));
  }

  function applyTemplatePreset(template: PlaqueTemplatePreset) {
    setActiveTemplateId(template.id);
    setDesign((prev) => ({
      ...prev,
      ...template.patch,
      elementAlignments: {},
      elementOffsetsY: { ...DEFAULT_ELEMENT_OFFSETS_Y },
      elementOffsetsX: {},
      badgeScale: 1,
      headlineScale: 1,
      subtitleScale: 1,
      brandScale: 1,
    }));
  }

  function resetLayoutReflow() {
    setDesign((prev) => ({
      ...prev,
      alignment: "center",
      elementAlignments: {},
      elementOffsetsY: { ...DEFAULT_ELEMENT_OFFSETS_Y },
      elementOffsetsX: {},
      badgeScale: 1,
      headlineScale: 1,
      subtitleScale: 1,
      brandScale: 1,
    }));
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    setLogoError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setLogoError("Файл слишком большой (максимум 2 МБ).");
      return;
    }

    const isSvg =
      file.type === "image/svg+xml" ||
      file.name.toLowerCase().endsWith(".svg");
    const isPng =
      file.type === "image/png" || file.name.toLowerCase().endsWith(".png");

    if (!isSvg && !isPng) {
      setLogoError("Поддерживаются только SVG и PNG файлы.");
      return;
    }

    try {
      if (isSvg) {
        const text = await file.text();
        const parsed = parseAndSanitizeSvgLogo(text);
        setDesign((prev) => ({
          ...prev,
          layoutPreset: "branded",
          logo: {
            format: "svg",
            data: text,
            aspectRatio: parsed.aspectRatio || 1,
            fileName: file.name,
          },
        }));
      } else {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error("Ошибка чтения PNG"));
          reader.readAsDataURL(file);
        });

        const ratio = await new Promise<number>((resolve) => {
          const img = new Image();
          img.onload = () =>
            resolve(
              img.naturalHeight > 0
                ? img.naturalWidth / img.naturalHeight
                : 1
            );
          img.onerror = () => resolve(1);
          img.src = dataUrl;
        });

        setDesign((prev) => ({
          ...prev,
          layoutPreset: "branded",
          logo: {
            format: "png",
            data: dataUrl,
            aspectRatio: ratio,
            fileName: file.name,
          },
        }));
      }
    } catch {
      setLogoError("Не удалось обработать файл логотипа.");
    } finally {
      e.target.value = "";
    }
  }

  async function handleSaveDesign() {
    if (!venueId && !batch) return;
    setSaving(true);
    setSaveFailed(false);
    setSaveMessage(null);
    try {
      const res = await fetch(batch ? "/api/admin/batches" : `/api/admin/venues/${venueId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(batch ? { designConfig: design, id: batch.id, templateId: activeTemplateId } : { designConfig: design }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error || "Не удалось сохранить макет.");
      }
      setSavedSnapshot(currentSnapshot);
      setSaveMessage(batch ? "Макет партии сохранён" : "Макет сохранён в карточке заведения");
      onSaved?.(design);
      setTimeout(() => setSaveMessage(null), 3500);
    } catch (err) {
      setSaveFailed(true);
      setSaveMessage(
        err instanceof Error ? err.message : "Ошибка сохранения макета."
      );
    } finally {
      setSaving(false);
    }
  }

  async function ensureFonts(): Promise<PrepressFontSet> {
    if (fonts) return fonts;
    const loaded = await loadPrepressFonts();
    setFonts(loaded);
    return loaded;
  }

  const filePrefix = batch ? `scantap-${batch.id.slice(0,8)}` : venueSlug || "scantap-plaque";

  async function handleDownloadSinglePdf() {
    setExportStatus("Генерация PDF 1.4 в кривых...");
    try {
      const loaded = await ensureFonts();
      const bytes = await buildPlaquePdfBytes(design, loaded, {
        url: activePreviewItem.url,
        plaqueNumber: activePreviewItem.code,
      });
      triggerDownload(
        new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" }),
        `${filePrefix}-${activePreviewItem.code}.pdf`
      );
      setExportStatus("PDF 1.4 скачан.");
    } catch (err) {
      setExportStatus(
        err instanceof Error ? err.message : "Ошибка генерации PDF."
      );
    }
  }

  async function handleDownloadSingleSvg() {
    setExportStatus("Конвертация текста в SVG <path>...");
    try {
      const loaded = await ensureFonts();
      const svg = buildPlaqueSvgString(design, loaded, {
        url: activePreviewItem.url,
        plaqueNumber: activePreviewItem.code,
      });
      triggerDownload(
        new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
        `${filePrefix}-${activePreviewItem.code}.svg`
      );
      setExportStatus("SVG 1.1 (текст в кривых) скачан.");
    } catch (err) {
      setExportStatus(
        err instanceof Error ? err.message : "Ошибка генерации SVG."
      );
    }
  }

  async function handleDownloadPng300Dpi() {
    setExportStatus("Рендеринг PNG 300 DPI для согласования...");
    try {
      const loaded = await ensureFonts();
      const blob = await renderPlaquePngBlob(design, loaded, {
        url: activePreviewItem.url,
        plaqueNumber: activePreviewItem.code,
        dpi: 300,
      });
      triggerDownload(
        blob,
        `${filePrefix}-${activePreviewItem.code}-300dpi.png`
      );
      setExportStatus("PNG 300 DPI скачан.");
    } catch (err) {
      setExportStatus(
        err instanceof Error ? err.message : "Ошибка рендера PNG."
      );
    }
  }

  function handleDownloadQrOnlySvg() {
    const svg = buildStandaloneQrSvg(
      activePreviewItem.url,
      design.qrColor,
      50,
      4
    );
    triggerDownload(
      new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
      `${filePrefix}-${activePreviewItem.code}-qr.svg`
    );
    setExportStatus("Векторный QR SVG скачан.");
  }

  async function handleDownloadQrOnlyPng() {
    const dataUrl = await buildStandaloneQrPngDataUrl(
      activePreviewItem.url,
      design.qrColor,
      design.qrQuietZoneBg ? design.qrQuietZoneColor : design.backgroundColor,
      1200
    );
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    triggerDownload(blob, `${filePrefix}-${activePreviewItem.code}-qr.png`);
    setExportStatus("QR PNG (1200 px) скачан.");
  }

  async function handleDownloadBatchZip(format: "pdf" | "svg") {
    setExportStatus(
      `Сборка ZIP (${printItems.length} файлов ${format.toUpperCase()})...`
    );
    try {
      const loaded = await ensureFonts();
      const blob = await buildBatchZipBlob(
        design,
        loaded,
        printItems.map((it) => ({
          url: it.url,
          plaqueNumber: it.code,
        })),
        format,
        filePrefix,
        (done, total) => {
          setExportStatus(
            `Генерация ${format.toUpperCase()}: ${done} / ${total}...`
          );
        }
      );
      triggerDownload(
        blob,
        `${filePrefix}-batch-${printItems.length}-${format}.zip`
      );
      setExportStatus(
        `ZIP-архив (${printItems.length} ${format.toUpperCase()}) скачан.`
      );
    } catch (err) {
      setExportStatus(
        err instanceof Error ? err.message : "Ошибка пакетного экспорта."
      );
    }
  }

  async function handleDownloadImpositionPdf() {
    setExporting(true);
    setExportStatus(
      `Раскладка ${printItems.length} табличек на лист ${sheetPreset}...`
    );
    try {
      const loaded = await ensureFonts();
      const bytes = await buildImpositionPdfBytes(
        design,
        loaded,
        printItems.map((it) => ({
          url: it.url,
          plaqueNumber: it.code,
        })),
        sheetPreset,
        cellGapMm
      );
      triggerDownload(
        new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" }),
        `${filePrefix}-sheet-${sheetPreset}-${printItems.length}pcs.pdf`
      );
      setExportStatus(
        `Печатный лист ${sheetPreset} (${impositionInfo.totalSheets} стр.) скачан.`
      );
    } catch (err) {
      setExportStatus(
        `Ошибка PDF. ${err instanceof Error ? err.message : ""} Повторите скачивание, QR сохранены.`
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="dt-card overflow-clip">
      {batch && (
        <div className="p-4 space-y-3">
          <div className="flex flex-wrap gap-4 items-center">
            <button className="dt-btn-primary disabled:opacity-50" onClick={handleDownloadImpositionPdf}
              disabled={exporting || !impositionInfo.totalSheets}>
              <Download size={16}/> {exporting ? "Подготовка…" : "Скачать PDF партии"}
            </button>
            <a href="#assignments" className="text-periwinkle text-sm">Назначить ссылку ↓</a>
            <span className="text-sm">
              {SHEET_DIMENSIONS_MM[sheetPreset].label} · {printItems.length} шт. · {impositionInfo.totalSheets} стр.
            </span>
          </div>
          <p className="text-sm text-ash">PDF 1.4 · Текст и QR в векторе. Логотип PNG останется растровым.</p>
          {!impositionInfo.perSheet && <p role="alert">Макет с вылетами не помещается. Увеличьте лист в дополнительных настройках.</p>}
          {!printItems.length && <p role="alert">Выберите таблички в списке ниже.</p>}
          {exportStatus && <p role={exportStatus.startsWith("Ошибка")?"alert":"status"} className="text-sm">{exportStatus}</p>}
        </div>
      )}
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-void bg-void/60">
        <div className="flex flex-wrap items-center gap-3">
          <span className="index-eyebrow">
            <span className="w-1.5 h-1.5 rounded-full bg-periwinkle inline-block" />
            {batch ? `Партия ${batch.batchDate} · ${batch.id.slice(0, 8)}` : "PDF 1.4 · ТЕКСТ И QR В ВЕКТОРЕ"}
          </span>
          {venueName ? (
            <span className="text-[13px] font-medium text-paper">
              {venueName}
            </span>
          ) : null}
          {venueId || batch ? (
            <span
              className={`border px-2 py-0.5 font-mono text-[12px] uppercase tracking-[0.04em] ${
                hasUnsavedChanges
                  ? "border-periwinkle text-periwinkle"
                  : "border-graphite text-ash"
              }`}
            >
              {hasUnsavedChanges ? "Есть несохранённые изменения" : "Сохранено"}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {effectiveItems.length > 1 ? (
            <select
              value={activePreviewItem.code}
              onChange={(e) => setSelectedCode(e.target.value)}
              aria-label="Выбор номера таблички для превью"
              className="bg-void border border-graphite px-2.5 py-1.5 font-mono text-[12px] text-paper outline-none focus:border-paper"
            >
              {effectiveItems.map((item) => (
                <option key={item.code} value={item.code}>
                  Табличка #{item.code}
                </option>
              ))}
            </select>
          ) : null}

          {venueId || batch ? (
            <button
              type="button"
              onClick={handleSaveDesign}
              disabled={saving}
              className={`index-pill-btn text-[12px] py-1.5 px-4 ${
                hasUnsavedChanges ? "border-paper" : "opacity-90"
              }`}
            >
              <Save size={13} />
              <span>{saving ? "Сохранение..." : "Сохранить макет"}</span>
            </button>
          ) : null}
        </div>
      </div>

      {saveMessage ? (
        <div role={saveFailed?"alert":"status"} className="px-4 py-2 border-b border-void bg-void text-sm text-periwinkle flex items-center gap-2">
          {!saveFailed && <Check size={13} />}
          <span>{saveMessage}</span>
        </div>
      ) : null}

      {/* Mobile Sticky Compact Preview */}
      <div className="lg:hidden sticky top-28 lg:top-16 z-20 bg-void/95 border-b border-graphite p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="font-mono text-[12px] uppercase tracking-[0.04em] text-steel">
            Макет · {design.widthMm}×{design.heightMm} MM
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowCenterGrid((v) => !v)}
              className={`px-2 py-0.5 font-mono text-[12px] border cursor-pointer ${
                showCenterGrid
                  ? "border-periwinkle text-paper"
                  : "border-graphite text-steel"
              }`}
            >
              ОСИ
            </button>
            <button
              type="button"
              onClick={() => setShowPrintOverlay((v) => !v)}
              className={`px-2 py-0.5 font-mono text-[12px] border cursor-pointer ${
                showPrintOverlay
                  ? "border-periwinkle text-paper"
                  : "border-graphite text-steel"
              }`}
            >
              РЕЗ
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreenPreview(true)}
              className="inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[12px] border border-paper text-paper cursor-pointer"
              title="Развернуть для теста сканирования"
            >
              <Maximize2 size={11} />
              <span>QR</span>
            </button>
          </div>
        </div>
        <div className="flex justify-center py-1">
          <PlaquePreview
            design={design}
            fonts={fonts}
            url={activePreviewItem.url}
            plaqueNumber={activePreviewItem.code}
            onMove={moveElement}
            showGuides={showCenterGrid}
            showGrid={false}
            showPrintOverlay={showPrintOverlay}
            compact
          />
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Control Column */}
        <div className="lg:col-span-5 xl:col-span-5 border-b lg:border-b-0 lg:border-r border-void bg-carbon flex flex-col">
          {batch && <div className="p-5 space-y-4 text-sm">
            <label>Шаблон
              <select className="w-full bg-void border border-graphite p-2 mt-2" value={activeTemplateId ?? ""}
                onChange={e => applyTemplatePreset(PLAQUE_TEMPLATES[e.target.selectedIndex])}>
                {PLAQUE_TEMPLATES.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </label>
            <div className="flex flex-wrap gap-2 mt-4">
              {([["text","Текст"],["logo","Логотип"],["layout","QR"]] as const).map(([tab,label])=>
                <button key={tab} type="button" className="dt-btn-secondary" onClick={()=>{
                  setActiveTab(tab);
                  if(advanced.current) advanced.current.open=true;
                  requestAnimationFrame(()=>{
                    const section=advanced.current;
                    const anchor=tab==="layout"?section?.querySelector("#qr-settings"):section;
                    anchor?.scrollIntoView({block:"nearest"});
                  });
                }}>{label}</button>)}
            </div>
            <p className="text-steel mt-4">Перетащите логотип, текст или QR прямо на макете.</p>
            <button className="text-periwinkle cursor-pointer" onClick={() => setDesign(prev => ({
              ...prev, elementOffsetsX: {}, elementOffsetsY: { ...DEFAULT_ELEMENT_OFFSETS_Y }
            }))}>Сбросить положение</button>
          </div>}
          <details ref={advanced} className="scroll-mt-32" open={batch ? undefined : true}>
          <summary className={batch ? "cursor-pointer p-4 border-t border-graphite text-sm" : "hidden"}>Дополнительные настройки</summary>
          {/* Secondary controls */}
          <div className="flex flex-wrap border-b border-void bg-void/50">
            {TABS.filter(tab => !batch || tab.id !== "templates").map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 shrink-0 whitespace-nowrap text-[12px] font-medium transition-colors cursor-pointer border-b-2 ${
                    active
                      ? "border-periwinkle text-paper bg-carbon"
                      : "border-transparent text-steel hover:text-paper"
                  }`}
                >
                  <span className={active ? "text-periwinkle" : ""}>
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Panel Content */}
          <div className="p-4 sm:p-5 space-y-5 overflow-y-auto lg:max-h-[700px]">
            {activeTab === "templates" ? (
              <div className="space-y-3">
                <div className="font-mono text-[12px] uppercase tracking-[0.04em] text-steel">
                  СТАРТОВЫЕ ШАБЛОНЫ ДИЗАЙНА
                </div>
                <div className="space-y-2.5">
                  {PLAQUE_TEMPLATES.map((tpl) => {
                    const isSelected = activeTemplateId === tpl.id;
                    const bg = tpl.patch.backgroundColor ?? "#FFFFFF";
                    const qr = tpl.patch.qrColor ?? "#000000";
                    const acc = tpl.patch.accentColor ?? "#7089BA";
                    const quiet = Boolean(tpl.patch.qrQuietZoneBg);
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => applyTemplatePreset(tpl)}
                        className={`w-full text-left border p-3 transition-colors cursor-pointer ${
                          isSelected
                            ? "border-paper bg-void"
                            : "border-graphite bg-void/60 hover:border-steel"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="text-[13px] font-medium text-paper">
                              {tpl.name}
                            </div>
                            <div className="text-[12px] text-steel mt-0.5 leading-[1.4]">
                              {tpl.subtitle}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0 pt-0.5">
                            <span
                              className="w-4 h-4 rounded-full border border-graphite"
                              style={{ backgroundColor: bg }}
                              title="Фон"
                            />
                            <span
                              className="w-4 h-4 rounded-full border border-graphite"
                              style={{ backgroundColor: quiet ? "#FFFFFF" : qr }}
                              title="QR"
                            />
                            <span
                              className="w-4 h-4 rounded-full border border-graphite"
                              style={{ backgroundColor: acc }}
                              title="Акцент"
                            />
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {activeTab === "format" ? (
              <div className="space-y-4">
                <div>
                  <div className="font-mono text-[12px] uppercase tracking-[0.04em] text-steel mb-2">
                    Пресеты размера (мм)
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {PLAQUE_FORMAT_PRESETS.map((preset) => {
                      const active =
                        design.widthMm === preset.widthMm &&
                        design.heightMm === preset.heightMm &&
                        Math.abs(design.cornerRadiusMm - preset.cornerRadiusMm) < 1;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            setDesign((prev) => ({
                              ...prev,
                              widthMm: preset.widthMm,
                              heightMm: preset.heightMm,
                              cornerRadiusMm: preset.cornerRadiusMm,
                              qrSizeMm: Math.min(
                                prev.qrSizeMm,
                                Math.round(
                                  Math.min(preset.widthMm, preset.heightMm) * 0.56
                                )
                              ),
                            }))
                          }
                          className={`px-3 py-2 text-left border text-[12px] transition-colors cursor-pointer ${
                            active
                              ? "border-paper bg-void text-paper"
                              : "border-graphite bg-void/40 text-ash hover:border-steel"
                          }`}
                        >
                          <div className="font-medium">{preset.label}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[12px] uppercase text-steel mb-1">
                      Ширина (мм)
                    </label>
                    <input
                      type="number"
                      min={40}
                      max={400}
                      value={design.widthMm}
                      onChange={(e) =>
                        updateDesign(
                          "widthMm",
                          Math.max(40, Math.min(400, Number(e.target.value) || 40))
                        )
                      }
                      className="w-full bg-void border border-graphite px-3 py-2 font-mono text-[13px] text-paper outline-none focus:border-paper"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[12px] uppercase text-steel mb-1">
                      Высота (мм)
                    </label>
                    <input
                      type="number"
                      min={40}
                      max={400}
                      value={design.heightMm}
                      onChange={(e) =>
                        updateDesign(
                          "heightMm",
                          Math.max(40, Math.min(400, Number(e.target.value) || 40))
                        )
                      }
                      className="w-full bg-void border border-graphite px-3 py-2 font-mono text-[13px] text-paper outline-none focus:border-paper"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <RangeSliderRow
                    label="Скругление углов"
                    displayValue={`${design.cornerRadiusMm} мм`}
                    min={0}
                    max={Math.floor(Math.min(design.widthMm, design.heightMm) / 2)}
                    step={0.5}
                    value={design.cornerRadiusMm}
                    onChange={(v) => updateDesign("cornerRadiusMm", v)}
                  />
                  <RangeSliderRow
                    label="Вылеты (Bleed)"
                    displayValue={`${design.bleedMm} мм`}
                    min={0}
                    max={5}
                    step={0.5}
                    value={design.bleedMm}
                    onChange={(v) => updateDesign("bleedMm", v)}
                  />
                </div>

                <div className="space-y-2">
                  <ToggleRow
                    label="Линия реза (CutContour)"
                    hint="Векторный контур обреза #FF00FF для плоттера / CorelDRAW"
                    checked={design.showCutContour}
                    onChange={(v) => updateDesign("showCutContour", v)}
                  />
                  <ToggleRow
                    label="Метки реза (Crop Marks)"
                    hint="Угловые метки в области вылетов (при Bleed > 0)"
                    checked={design.showCropMarks}
                    onChange={(v) => updateDesign("showCropMarks", v)}
                  />
                </div>

                <div>
                  <div className="font-mono text-[12px] uppercase tracking-[0.04em] text-steel mb-2">
                    Общая компоновка и выравнивание
                  </div>
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    {(
                      [
                        { id: "classic", label: "Классика" },
                        { id: "compact", label: "Компакт" },
                        { id: "branded", label: "С лого" },
                      ] as { id: PlaqueLayoutPreset; label: string }[]
                    ).map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => updateDesign("layoutPreset", preset.id)}
                        className={`px-2 py-2 border text-[12px] cursor-pointer ${
                          design.layoutPreset === preset.id
                            ? "border-paper bg-void text-paper"
                            : "border-graphite bg-void/40 text-ash"
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                  <AlignmentPicker
                    value={design.alignment}
                    onChange={(next) => updateDesign("alignment", next)}
                  />
                </div>

                <div className="space-y-2.5 pt-1">
                  <RangeSliderRow
                    label="Размер QR-кода"
                    displayValue={`${design.qrSizeMm} мм`}
                    min={16}
                    max={85}
                    step={1}
                    value={design.qrSizeMm}
                    onChange={(v) => updateDesign("qrSizeMm", v)}
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block font-mono text-[12px] uppercase text-steel mb-1">
                        Отступ верх
                      </label>
                      <input
                        type="number"
                        min={4}
                        max={40}
                        value={design.paddingTopMm}
                        onChange={(e) =>
                          updateDesign(
                            "paddingTopMm",
                            Math.max(4, Math.min(40, Number(e.target.value) || 4))
                          )
                        }
                        className="w-full bg-void border border-graphite px-2 py-1.5 font-mono text-[12px] text-paper outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[12px] uppercase text-steel mb-1">
                        Отступ низ
                      </label>
                      <input
                        type="number"
                        min={4}
                        max={40}
                        value={design.paddingBottomMm}
                        onChange={(e) =>
                          updateDesign(
                            "paddingBottomMm",
                            Math.max(4, Math.min(40, Number(e.target.value) || 4))
                          )
                        }
                        className="w-full bg-void border border-graphite px-2 py-1.5 font-mono text-[12px] text-paper outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[12px] uppercase text-steel mb-1">
                        Интервал
                      </label>
                      <input
                        type="number"
                        min={2}
                        max={16}
                        value={design.blockGapMm}
                        onChange={(e) =>
                          updateDesign(
                            "blockGapMm",
                            Math.max(2, Math.min(16, Number(e.target.value) || 2))
                          )
                        }
                        className="w-full bg-void border border-graphite px-2 py-1.5 font-mono text-[12px] text-paper outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {activeTab === "colors" ? (
              <div className="space-y-4">
                <div>
                  <div className="font-mono text-[12px] uppercase tracking-[0.04em] text-steel mb-2">
                    Быстрые темы
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "light", label: "Светлая", swatch: "#FFFFFF" },
                        { id: "dark", label: "Тёмная", swatch: "#0A0A0A" },
                        { id: "blueprint", label: "Blueprint", swatch: "#1C1C1C" },
                      ] as { id: PlaqueThemePreset; label: string; swatch: string }[]
                    ).map((theme) => (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => applyThemePreset(theme.id)}
                        className={`flex items-center gap-2 px-3 py-2 border text-[12px] cursor-pointer ${
                          design.themePreset === theme.id
                            ? "border-paper bg-void text-paper"
                            : "border-graphite bg-void/40 text-ash"
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-steel shrink-0"
                          style={{ backgroundColor: theme.swatch }}
                        />
                        <span>{theme.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <ToggleRow
                    label="Светлая подложка (Quiet Zone) под QR-код"
                    hint="Рекомендуется для тёмных табличек — гарантирует мгновенное сканирование камерой в полумраке"
                    checked={design.qrQuietZoneBg}
                    onChange={toggleQuietZoneBg}
                  />
                  {design.qrQuietZoneBg ? (
                    <ColorInputField
                      label="Цвет подложки Quiet Zone"
                      value={design.qrQuietZoneColor}
                      onChange={(v) => updateDesign("qrQuietZoneColor", v)}
                    />
                  ) : null}
                  <ToggleRow
                    label="Пунктирная рамка (Blueprint)"
                    hint="Тонкий технический контур по периметру макета"
                    checked={design.showBlueprintBorder}
                    onChange={(v) => updateDesign("showBlueprintBorder", v)}
                  />
                </div>

                <div className="space-y-2">
                  <div className="font-mono text-[12px] uppercase tracking-[0.04em] text-steel">
                    Точная настройка HEX
                  </div>
                  <ColorInputField
                    label="Фон таблички"
                    value={design.backgroundColor}
                    onChange={(v) => updateDesign("backgroundColor", v)}
                  />
                  <ColorInputField
                    label="Основной заголовок"
                    value={design.textColor}
                    onChange={(v) => updateDesign("textColor", v)}
                  />
                  <ColorInputField
                    label="Подзаголовок и метки"
                    value={design.subtitleColor}
                    onChange={(v) => updateDesign("subtitleColor", v)}
                  />
                  <ColorInputField
                    label="QR-код"
                    value={design.qrColor}
                    onChange={(v) => updateDesign("qrColor", v)}
                  />
                  <ColorInputField
                    label="Звёзды / Акценты"
                    value={design.accentColor}
                    onChange={(v) => updateDesign("accentColor", v)}
                  />
                  <ColorInputField
                    label="Иконка и рамка NFC"
                    value={design.nfcColor}
                    onChange={(v) => updateDesign("nfcColor", v)}
                  />
                </div>
              </div>
            ) : null}

            {activeTab === "text" ? (
              <div className="space-y-4">
                <div>
                  <label className="block font-mono text-[12px] uppercase text-steel mb-1">
                    Заголовок (поддерживает RU / EN)
                  </label>
                  <textarea
                    rows={2}
                    value={design.headline}
                    onChange={(e) => updateDesign("headline", e.target.value)}
                    placeholder="Review us on Google / Оцените нас в Google"
                    className="w-full bg-void border border-graphite px-3 py-2 text-[13px] text-paper outline-none focus:border-paper"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[12px] uppercase text-steel mb-1">
                    Подзаголовок / Инструкция
                  </label>
                  <textarea
                    rows={2}
                    value={design.subtitle}
                    onChange={(e) => updateDesign("subtitle", e.target.value)}
                    placeholder="Tap your phone or scan QR code"
                    className="w-full bg-void border border-graphite px-3 py-2 text-[13px] text-paper outline-none focus:border-paper"
                  />
                </div>

                <RangeSliderRow
                  label="Общий масштаб шрифтов"
                  displayValue={`${Math.round(design.fontScale * 100)}%`}
                  min={0.75}
                  max={1.35}
                  step={0.05}
                  value={design.fontScale}
                  onChange={(v) => updateDesign("fontScale", v)}
                />

                <div className="space-y-2">
                  <div className="font-mono text-[12px] uppercase text-steel">
                    Элементы таблички
                  </div>
                  <ToggleRow
                    label="Иконка Google G"
                    checked={design.showGoogleIcon}
                    onChange={(v) =>
                      setDesign((prev) => ({
                        ...prev,
                        showGoogleIcon: v,
                        showTripAdvisorIcon: v ? false : prev.showTripAdvisorIcon,
                      }))
                    }
                  />
                  <ToggleRow
                    label="Иконка TripAdvisor (сова)"
                    hint="Векторная сова + 5 кружков рейтинга для TripAdvisor"
                    checked={Boolean(design.showTripAdvisorIcon)}
                    onChange={(v) =>
                      setDesign((prev) => ({
                        ...prev,
                        showTripAdvisorIcon: v,
                        showGoogleIcon: v ? false : prev.showGoogleIcon,
                      }))
                    }
                  />
                  <ToggleRow
                    label={
                      design.showTripAdvisorIcon
                        ? "5 кружков рейтинга TripAdvisor"
                        : "5 звёзд рейтинга"
                    }
                    checked={design.showStars}
                    onChange={(v) => updateDesign("showStars", v)}
                  />
                  <ToggleRow
                    label="Иконка NFC (волны + подпись)"
                    checked={design.showNfcIcon}
                    onChange={(v) => updateDesign("showNfcIcon", v)}
                  />
                  <ToggleRow
                    label="Номер таблички (#01, #02...)"
                    checked={design.showPlaqueNumber}
                    onChange={(v) => updateDesign("showPlaqueNumber", v)}
                  />
                </div>

                <div className="border-t border-void pt-4 space-y-2">
                  <label className="block font-mono text-[12px] uppercase text-steel">
                    Брендинг в углу
                  </label>
                  <input
                    type="text"
                    value={design.brandText}
                    onChange={(e) => updateDesign("brandText", e.target.value)}
                    className="w-full bg-void border border-graphite px-3 py-2 font-mono text-[12px] text-paper outline-none focus:border-paper"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "bottom-left", label: "Слева" },
                        { id: "bottom-right", label: "Справа" },
                        { id: "hidden", label: "Скрыть" },
                      ] as { id: BrandCornerPosition; label: string }[]
                    ).map((pos) => (
                      <button
                        key={pos.id}
                        type="button"
                        onClick={() => updateDesign("brandPosition", pos.id)}
                        className={`py-1.5 border text-[12px] cursor-pointer ${
                          design.brandPosition === pos.id
                            ? "border-paper bg-void text-paper"
                            : "border-graphite bg-void/40 text-ash"
                        }`}
                      >
                        {pos.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}

            {activeTab === "logo" ? (
              <div className="space-y-4">
                <div className="border border-graphite bg-void p-4">
                  <div className="font-mono text-[12px] uppercase tracking-[0.04em] text-periwinkle mb-1">
                    Автокомпоновка
                  </div>
                  <p className="text-[12px] leading-[1.5] text-ash mb-4">
                    Загрузите логотип заведения (векторный SVG или прозрачный
                    PNG 300 DPI). Макет автоматически перераспределит отступы,
                    чтобы элементы не наезжали друг на друга.
                  </p>

                  <label className="index-pill-btn w-full justify-center">
                    <Upload size={14} />
                    <span>
                      {design.logo ? "Заменить логотип" : "Загрузить SVG / PNG"}
                    </span>
                    <input
                      type="file"
                      accept=".svg,image/svg+xml,image/png"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>

                  {logoError ? (
                    <div className="mt-3 font-mono text-[12px] text-paper border border-paper/50 p-2">
                      {logoError}
                    </div>
                  ) : null}

                  {design.logo ? (
                    <div className="mt-4 flex items-center justify-between border-t border-graphite pt-3">
                      <div>
                        <div className="font-mono text-[12px] text-paper truncate max-w-[200px]">
                          {design.logo.fileName || "logo-asset"}
                        </div>
                        <div className="font-mono text-[12px] text-steel uppercase">
                          {design.logo.format.toUpperCase()} · RATIO{" "}
                          {design.logo.aspectRatio.toFixed(2)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateDesign("logo", null)}
                        className="p-2 border border-graphite text-ash hover:text-paper hover:border-paper cursor-pointer"
                        title="Удалить логотип"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ) : null}
                </div>

                <RangeSliderRow
                  label="Высота логотипа"
                  displayValue={`${design.logoSizeMm} мм`}
                  min={8}
                  max={40}
                  step={1}
                  value={design.logoSizeMm}
                  onChange={(v) => updateDesign("logoSizeMm", v)}
                />
              </div>
            ) : null}

            {activeTab === "layout" ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[12px] uppercase tracking-[0.04em] text-steel">
                    ТОНКАЯ НАСТРОЙКА ЭЛЕМЕНТОВ
                  </span>
                  <button
                    type="button"
                    onClick={resetLayoutReflow}
                    className="inline-flex items-center gap-1.5 border border-periwinkle px-2.5 py-1 font-mono text-[12px] uppercase text-periwinkle hover:text-paper cursor-pointer"
                  >
                    <RotateCcw size={11} />
                    <span>Автоцентровка</span>
                  </button>
                </div>

                <ElementLayoutCard
                  title="Логотип заведения"
                  alignment={design.elementAlignments.logo ?? design.alignment}
                  onAlignChange={(v) => updateElementAlignment("logo", v)}
                  sizeLabel="Высота логотипа"
                  sizeDisplay={`${design.logoSizeMm} мм`}
                  sizeValue={design.logoSizeMm}
                  sizeMin={8}
                  sizeMax={40}
                  sizeStep={1}
                  onSizeChange={(v) => updateDesign("logoSizeMm", v)}
                  offsetX={design.elementOffsetsX?.logoMm}
                  onMoveX={(x) => moveElement("logoMm", x, design.elementOffsetsY.logoMm)}
                  offsetY={design.elementOffsetsY.logoMm}
                  onOffsetChange={(v) => updateElementOffset("logoMm", v)}
                  extra={
                    !design.logo ? (
                      <div className="font-mono text-[12px] text-steel">
                        Логотип не загружен — перейдите во вкладку «Лого».
                      </div>
                    ) : null
                  }
                />

                <ElementLayoutCard
                  title="Иконка Google / TripAdvisor + Рейтинг"
                  enabled={
                    design.showGoogleIcon ||
                    Boolean(design.showTripAdvisorIcon) ||
                    design.showStars
                  }
                  onToggle={(next) =>
                    setDesign((prev) => ({
                      ...prev,
                      showGoogleIcon: next && !prev.showTripAdvisorIcon,
                      showStars: next,
                    }))
                  }
                  alignment={design.elementAlignments.badge ?? design.alignment}
                  onAlignChange={(v) => updateElementAlignment("badge", v)}
                  sizeLabel="Масштаб бейджа"
                  sizeDisplay={`${Math.round(design.badgeScale * 100)}%`}
                  sizeValue={design.badgeScale}
                  sizeMin={0.6}
                  sizeMax={1.5}
                  sizeStep={0.05}
                  onSizeChange={(v) => updateDesign("badgeScale", v)}
                  offsetY={design.elementOffsetsY.badgeMm}
                  onOffsetChange={(v) => updateElementOffset("badgeMm", v)}
                  extra={
                    <div className="grid grid-cols-3 gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setDesign((prev) => ({
                            ...prev,
                            showGoogleIcon: !prev.showGoogleIcon,
                            showTripAdvisorIcon: !prev.showGoogleIcon
                              ? false
                              : prev.showTripAdvisorIcon,
                          }))
                        }
                        className={`py-1 border font-mono text-[12px] cursor-pointer ${
                          design.showGoogleIcon
                            ? "border-paper text-paper"
                            : "border-graphite text-steel"
                        }`}
                      >
                        Google: {design.showGoogleIcon ? "ВКЛ" : "ВЫКЛ"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDesign((prev) => ({
                            ...prev,
                            showTripAdvisorIcon: !prev.showTripAdvisorIcon,
                            showGoogleIcon: !prev.showTripAdvisorIcon
                              ? false
                              : prev.showGoogleIcon,
                          }))
                        }
                        className={`py-1 border font-mono text-[12px] cursor-pointer ${
                          design.showTripAdvisorIcon
                            ? "border-paper text-paper"
                            : "border-graphite text-steel"
                        }`}
                      >
                        TripAdv: {design.showTripAdvisorIcon ? "ВКЛ" : "ВЫКЛ"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateDesign("showStars", !design.showStars)
                        }
                        className={`py-1 border font-mono text-[12px] cursor-pointer ${
                          design.showStars
                            ? "border-paper text-paper"
                            : "border-graphite text-steel"
                        }`}
                      >
                        {design.showTripAdvisorIcon ? "Круги" : "Звёзды"}:{" "}
                        {design.showStars ? "ВКЛ" : "ВЫКЛ"}
                      </button>
                    </div>
                  }
                />

                <ElementLayoutCard
                  title="Заголовок"
                  alignment={design.elementAlignments.headline ?? design.alignment}
                  onAlignChange={(v) => updateElementAlignment("headline", v)}
                  sizeLabel="Масштаб заголовка"
                  sizeDisplay={`${Math.round(design.headlineScale * 100)}%`}
                  sizeValue={design.headlineScale}
                  sizeMin={0.6}
                  sizeMax={1.5}
                  sizeStep={0.05}
                  onSizeChange={(v) => updateDesign("headlineScale", v)}
                  offsetX={design.elementOffsetsX?.headlineMm}
                  onMoveX={(x) => moveElement("headlineMm", x, design.elementOffsetsY.headlineMm)}
                  offsetY={design.elementOffsetsY.headlineMm}
                  onOffsetChange={(v) => updateElementOffset("headlineMm", v)}
                />

                <div id="qr-settings" className="scroll-mt-80"/>
                <ElementLayoutCard
                  title="QR и значок NFC"
                  enabled={design.showNfcIcon}
                  onToggle={(next) => updateDesign("showNfcIcon", next)}
                  alignment={design.elementAlignments.qr ?? design.alignment}
                  onAlignChange={(v) => updateElementAlignment("qr", v)}
                  sizeLabel="Размер QR (мм)"
                  sizeDisplay={`${design.qrSizeMm} мм`}
                  sizeValue={design.qrSizeMm}
                  sizeMin={20}
                  sizeMax={85}
                  sizeStep={1}
                  onSizeChange={(v) => updateDesign("qrSizeMm", v)}
                  offsetX={design.elementOffsetsX?.qrMm}
                  onMoveX={(x) => moveElement("qrMm", x, design.elementOffsetsY.qrMm)}
                  offsetY={design.elementOffsetsY.qrMm}
                  onOffsetChange={(v) => updateElementOffset("qrMm", v)}
                />

                <ElementLayoutCard
                  title="Подзаголовок"
                  alignment={design.elementAlignments.subtitle ?? design.alignment}
                  onAlignChange={(v) => updateElementAlignment("subtitle", v)}
                  sizeLabel="Масштаб подзаголовка"
                  sizeDisplay={`${Math.round(design.subtitleScale * 100)}%`}
                  sizeValue={design.subtitleScale}
                  sizeMin={0.6}
                  sizeMax={1.5}
                  sizeStep={0.05}
                  onSizeChange={(v) => updateDesign("subtitleScale", v)}
                  offsetX={design.elementOffsetsX?.subtitleMm}
                  onMoveX={(x) => moveElement("subtitleMm", x, design.elementOffsetsY.subtitleMm)}
                  offsetY={design.elementOffsetsY.subtitleMm}
                  onOffsetChange={(v) => updateElementOffset("subtitleMm", v)}
                />

                <ElementLayoutCard
                  title="Брендинг в углу"
                  enabled={design.brandPosition !== "hidden"}
                  onToggle={(next) =>
                    updateDesign("brandPosition", next ? "bottom-right" : "hidden")
                  }
                  sizeLabel="Масштаб текста бренда"
                  sizeDisplay={`${Math.round(design.brandScale * 100)}%`}
                  sizeValue={design.brandScale}
                  sizeMin={0.6}
                  sizeMax={1.5}
                  sizeStep={0.05}
                  onSizeChange={(v) => updateDesign("brandScale", v)}
                  offsetY={design.elementOffsetsY.brandMm}
                  onOffsetChange={(v) => updateElementOffset("brandMm", v)}
                />
              </div>
            ) : null}

            {activeTab === "export" ? (
              <div className="space-y-4">
                {!venueId && !batch ? (
                  <div className="border border-graphite bg-void p-3 space-y-2.5">
                    <div className="font-mono text-[12px] uppercase text-periwinkle">
                      ПЕСОЧНИЦА БЕЗ ПРИВЯЗКИ К ЗАВЕДЕНИЮ
                    </div>
                    <div>
                      <label className="block font-mono text-[12px] text-steel mb-1">
                        URL для QR-кода
                      </label>
                      <input
                        type="url"
                        value={standaloneUrl}
                        onChange={(e) => setStandaloneUrl(e.target.value)}
                        className="w-full bg-carbon border border-graphite px-2.5 py-1.5 font-mono text-[12px] text-paper outline-none focus:border-paper"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[12px] text-steel mb-1">
                        Кол-во табличек в пакете
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={standaloneQty}
                        onChange={(e) =>
                          setStandaloneQty(
                            Math.max(1, Math.min(100, Number(e.target.value) || 1))
                          )
                        }
                        className="w-full bg-carbon border border-graphite px-2.5 py-1.5 font-mono text-[12px] text-paper outline-none"
                      />
                    </div>
                  </div>
                ) : null}

                {/* Single Plaque Export */}
                <div className="border border-graphite bg-void p-3.5 space-y-2.5">
                  <div className="font-mono text-[12px] uppercase tracking-[0.04em] text-steel">
                    ТЕКУЩАЯ ТАБЛИЧКА (#{activePreviewItem.code})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadSinglePdf}
                      className="index-pill-btn text-[12px] py-2 justify-center"
                    >
                      <FileText size={14} />
                      <span>PDF 1.4</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadSingleSvg}
                      className="index-pill-btn-muted text-[12px] py-2 justify-center"
                    >
                      <FileCode2 size={14} />
                      <span>SVG 1.1 (Кривые)</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleDownloadPng300Dpi}
                    className="index-pill-btn-muted w-full text-[12px] py-2 justify-center"
                  >
                    <ImageIcon size={14} />
                    <span>Превью PNG (300 DPI для мессенджеров)</span>
                  </button>
                </div>

                {/* Standalone QR Export */}
                <div className="border border-graphite bg-void p-3.5 space-y-2.5">
                  <div className="font-mono text-[12px] uppercase tracking-[0.04em] text-steel">
                    ТОЛЬКО QR-КОД (#{activePreviewItem.code})
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadQrOnlySvg}
                      className="index-pill-btn-muted text-[12px] py-2 justify-center"
                    >
                      <QrCode size={14} />
                      <span>QR .SVG</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadQrOnlyPng}
                      className="index-pill-btn-muted text-[12px] py-2 justify-center"
                    >
                      <ImageIcon size={14} />
                      <span>QR .PNG</span>
                    </button>
                  </div>
                </div>

                {/* Batch ZIP & Sheet Imposition */}
                <div className="border border-graphite bg-void p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[12px] uppercase tracking-[0.04em] text-periwinkle">
                      ПАКЕТНАЯ ПЕЧАТЬ ({printItems.length} ШТ.)
                    </span>
                    <span className="font-mono text-[12px] text-steel">
                      {impositionInfo.cols}×{impositionInfo.rows} / ЛИСТ (
                      {impositionInfo.totalSheets} СТР.)
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-mono text-[12px] text-steel mb-1">
                        Лист раскладки
                      </label>
                      <select
                        value={sheetPreset}
                        onChange={(e) =>
                          setSheetPreset(e.target.value as SheetPreset)
                        }
                        className="w-full bg-carbon border border-graphite px-2.5 py-1.5 font-mono text-[12px] text-paper outline-none"
                      >
                        {(Object.keys(SHEET_DIMENSIONS_MM) as SheetPreset[]).map(
                          (k) => (
                            <option key={k} value={k}>
                              {SHEET_DIMENSIONS_MM[k].label}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[12px] text-steel mb-1">
                        Зазор между макетами (мм)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={cellGapMm}
                        onChange={(e) =>
                          setCellGapMm(
                            Math.max(0, Math.min(20, Number(e.target.value) || 0))
                          )
                        }
                        className="w-full bg-carbon border border-graphite px-2.5 py-1.5 font-mono text-[12px] text-paper outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={exporting || !impositionInfo.totalSheets}
                    onClick={handleDownloadImpositionPdf}
                    className="index-pill-btn w-full text-[12px] py-2 justify-center"
                  >
                    <Layers size={14} />
                    <span>
                      Раскладка на {sheetPreset} (1 PDF,{" "}
                      {impositionInfo.perSheet} шт/лист
                      {impositionInfo.rotated90Cw ? ", автоповорот 90°" : ""})
                    </span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={!printItems.length}
                      onClick={() => handleDownloadBatchZip("pdf")}
                      className="index-pill-btn-muted text-[12px] py-2 justify-center"
                    >
                      <FolderArchive size={14} />
                      <span>ZIP (PDF 1.4)</span>
                    </button>
                    <button
                      type="button"
                      disabled={!printItems.length}
                      onClick={() => handleDownloadBatchZip("svg")}
                      className="index-pill-btn-muted text-[12px] py-2 justify-center"
                    >
                      <FolderArchive size={14} />
                      <span>ZIP (SVG 1.1)</span>
                    </button>
                  </div>
                </div>

                {!batch && exportStatus ? (
                  <div className="border border-periwinkle bg-void px-3 py-2 font-mono text-[12px] text-paper">
                    {exportStatus}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
          </details>
        </div>

        {/* Right Live Blueprint Canvas (Desktop) */}
        <div className="hidden lg:flex lg:col-span-7 xl:col-span-7 flex-col bg-void relative">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-graphite">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCenterGrid((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-mono text-[12px] uppercase cursor-pointer ${
                  showCenterGrid
                    ? "border-periwinkle text-paper"
                    : "border-graphite text-steel"
                }`}
              >
                <Grid3X3 size={12} />
                <span>Сетка и центр</span>
              </button>
              <button
                type="button"
                onClick={() => setShowPrintOverlay((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-mono text-[12px] uppercase cursor-pointer ${
                  showPrintOverlay
                    ? "border-periwinkle text-paper"
                    : "border-graphite text-steel"
                }`}
              >
                <Scissors size={12} />
                <span>Вылеты и рез</span>
              </button>
              <button
                type="button"
                onClick={() => setShowRuler((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-mono text-[12px] uppercase cursor-pointer ${
                  showRuler
                    ? "border-periwinkle text-paper"
                    : "border-graphite text-steel"
                }`}
              >
                <Ruler size={12} />
                <span>Линейка мм</span>
              </button>
              <button
                type="button"
                onClick={() => setIsFullscreenPreview(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-graphite text-ash hover:border-paper hover:text-paper font-mono text-[12px] uppercase cursor-pointer"
                title="Развернуть для проверки QR"
              >
                <Eye size={12} />
                <span>Тест QR</span>
              </button>
            </div>

            <div className="flex items-center gap-2 font-mono text-[12px] text-steel">
              <span>Масштаб</span>
              <input
                type="range"
                min={0.7}
                max={1.35}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-20 accent-periwinkle"
              />
              <span className="w-10 text-right text-paper">
                {Math.round(zoom * 100)}%
              </span>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center p-6 min-h-[410px] overflow-auto">
            <PlaquePreview
              design={design}
              fonts={fonts}
              url={activePreviewItem.url}
              plaqueNumber={activePreviewItem.code}
              onMove={moveElement}
              showGuides={showCenterGrid}
              showGrid={showCenterGrid}
              showPrintOverlay={showPrintOverlay}
              showRuler={showRuler}
              zoom={zoom}
            />
          </div>

          <div className="px-4 py-2 border-t border-graphite flex items-center justify-between font-mono text-[12px] text-steel">
            <span className="truncate max-w-[420px]">
              Адрес QR · {activePreviewItem.url}
            </span>
            {!batch && <span>Текст в кривых</span>}
          </div>
        </div>
      </div>

      {/* Fullscreen QR Scan Verification Modal */}
      {isFullscreenPreview ? (
        <div
          className="fixed inset-0 z-50 bg-void/95 flex flex-col items-center justify-between p-4 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Полноэкранный предпросмотр таблички"
        >
          <div className="w-full max-w-[720px] flex items-center justify-between gap-3 border-b border-graphite pb-3">
            <div className="min-w-0">
              <div className="font-mono text-[12px] uppercase tracking-[0.04em] text-periwinkle">
                ПРОВЕРКА СКАНИРОВАНИЯ QR · #{activePreviewItem.code}
              </div>
              <div className="font-mono text-[12px] text-ash truncate">
                {activePreviewItem.url}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsFullscreenPreview(false)}
              className="index-pill-btn text-[12px] py-1.5 px-3 shrink-0"
            >
              <X size={14} />
              <span>Закрыть</span>
            </button>
          </div>

          <div className="my-4 flex items-center justify-center">
            <PlaquePreview
              design={design}
              fonts={fonts}
              url={activePreviewItem.url}
              plaqueNumber={activePreviewItem.code}
              showGuides={false}
              showGrid={false}
              showPrintOverlay={false}
              showRuler={false}
              fullscreen
            />
          </div>

          <div className="font-mono text-[12px] text-steel text-center">
            Наведите камеру второго смартфона на экран — направляющие и сетка
            скрыты для чистого скана.
          </div>
        </div>
      ) : null}
    </div>
  );
}
