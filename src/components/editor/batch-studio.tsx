"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { loadPrepressFonts, type PrepressFontSet } from "@/lib/prepress/fonts";
import {
  mergePlaqueDesign,
  PLAQUE_TEMPLATES,
  type PlaqueDesignConfig,
} from "@/types/plaque";
import { PlaqueEditor, type EditorPlaqueItem } from "./plaque-editor";
import { PlaquePreview } from "./plaque-preview";

interface Batch {
  id: string;
  batchDate: string;
  quantity: number;
  templateId: string;
}

interface BatchItem extends EditorPlaqueItem {
  id: string;
  targetUrl: string | null;
}

const field =
  "block mt-1 bg-void border border-graphite rounded-md px-3 py-2 w-full text-paper text-sm";
const action =
  "inline-flex items-center min-h-9 sm:min-h-7 text-periwinkle hover:text-paper cursor-pointer disabled:opacity-50 disabled:cursor-default";

async function write(url: string, body: object, method = "PATCH") {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result)
    throw new Error(
      response.status === 401
        ? "Войдите в Studio заново."
        : result?.error || "Ошибка сохранения. Повторите попытку.",
    );
  return result;
}

function Assignment({
  item,
  checked,
  toggle,
  onSaved,
}: {
  item: BatchItem;
  checked: boolean;
  toggle: () => void;
  onSaved: (url: string | null) => void;
}) {
  const target = item.targetUrl;
  const [draft, setDraft] = useState(target ?? "");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function save(value: string | null) {
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const { plaque } = await write(`/api/admin/plaques/${item.id}`, {
        targetUrlOverride: value,
      });
      onSaved(plaque.targetUrlOverride);
      setEditing(false);
      setMessage("Сохранено");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Адрес не изменён");
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(item.url);
      setMessage("Ссылка скопирована");
    } catch {
      setMessage(item.url);
    }
  }

  return (
    <div className="grid gap-3 sm:grid-cols-[12rem_minmax(0,1fr)] py-3 border-t border-graphite text-sm">
      <label className="flex gap-2 items-baseline">
        <input type="checkbox" checked={checked} onChange={toggle} />
        <span className="font-mono">#{item.code}</span>
        <span className={target ? "text-periwinkle" : "text-steel"}>
          {target ? "назначена" : "не назначена"}
        </span>
      </label>
      <div className="min-w-0 space-y-1">
        <p className="break-all">{target ?? "Страница ScanTap"}</p>
        {editing && (
          <input
            className={field}
            type="url"
            autoFocus
            aria-invalid={!!error}
            aria-describedby={error ? "err-" + item.code : undefined}
            aria-label={`Адрес #${item.code}`}
            placeholder="https://…"
            disabled={busy}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void save(draft);
            }}
          />
        )}
        {error && (
          <p id={"err-" + item.code} role="alert">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {editing ? (
            <>
              <button
                className={action}
                disabled={busy}
                onClick={() => {
                  setEditing(false);
                  setError("");
                  setMessage("");
                }}
              >
                Отмена
              </button>
              {target && (
                <button
                  className={action}
                  disabled={busy}
                  onClick={() => save(null)}
                >
                  Снять назначение
                </button>
              )}
            </>
          ) : (
            <button
              className={action}
              onClick={() => {
                setDraft(target ?? "");
                setEditing(true);
                setMessage("");
              }}
            >
              Изменить
            </button>
          )}
          <button
            className={action}
            disabled={!editing || busy}
            onClick={() => save(draft)}
          >
            Сохранить
          </button>
          <a
            className={action}
            target="_blank"
            rel="noreferrer"
            href={new URL(item.url).pathname}
          >
            Проверить переход
          </a>
          <button className={action} onClick={copy}>
            Копировать ссылку
          </button>
        </div>
        {message && (
          <p role="status" className="text-sm break-all">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}

function NewBatch() {
  const router = useRouter();
  const [template, setTemplate] = useState(PLAQUE_TEMPLATES[0]);
  const [fonts, setFonts] = useState<PrepressFontSet | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [today] = useState(() =>
    new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Chisinau" }),
  );

  useEffect(() => {
    loadPrepressFonts()
      .then(setFonts)
      .catch(() => setError("Не удалось загрузить шрифты. Обновите страницу."));
  }, []);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const { id } = await write(
        "/api/admin/batches",
        {
          batchDate: data.get("batchDate"),
          quantity: Number(data.get("quantity")),
          templateId: template.id,
        },
        "POST",
      );
      router.push(`?batch=${id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось создать партию.");
      setBusy(false);
    }
  }

  return (
    <div className="dt-card grid grid-cols-1 md:grid-cols-2 overflow-hidden">
      <form onSubmit={create} className="p-4 sm:p-8 space-y-5 text-sm min-w-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label>
            Дата партии
            <input
              className={field}
              type="date"
              required
              name="batchDate"
              defaultValue={today}
            />
          </label>
          <label>
            Количество
            <input
              className={field}
              type="number"
              required
              min={1}
              max={100}
              name="quantity"
              defaultValue={30}
            />
          </label>
        </div>
        <label className="block">
          Шаблон
          <select
            className={field}
            value={template.id}
            onChange={(e) =>
              setTemplate(PLAQUE_TEMPLATES[e.target.selectedIndex])
            }
          >
            {PLAQUE_TEMPLATES.map((t) => (
              <option value={t.id} key={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <p className="text-steel">{template.subtitle}</p>
        <button className="dt-btn-primary" disabled={busy}>
          {busy ? "Создаём…" : "Создать партию"}
        </button>
        <p className="text-steel">
          Каждая табличка получит постоянный QR. Заведение и адрес не нужны.
          Дата нужна только для поиска.
        </p>
        {error && <p role="alert">{error}</p>}
      </form>
      <div className="p-2 sm:p-5 bg-void grid place-items-center min-w-0 overflow-auto">
        <PlaquePreview
          design={mergePlaqueDesign(template.patch)}
          fonts={fonts}
          url="https://scantap.review"
          plaqueNumber="01"
          showGuides={false}
          zoom={0.8}
        />
        <small className="text-steel">2D · пример до выпуска QR</small>
      </div>
    </div>
  );
}

export function BatchStudio({
  batches,
  selected,
  items,
  initialDesign,
}: {
  batches: Batch[];
  selected?: Batch;
  items: BatchItem[];
  initialDesign?: PlaqueDesignConfig;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState("");
  const [excluded, setExcluded] = useState<string[]>([]);

  const [status, setStatus] = useState("all");
  const [targets, setTargets] = useState<Record<string, string | null>>({});
  const rows = items.map((item) =>
    item.id in targets ? { ...item, targetUrl: targets[item.id] } : item,
  );
  const visible = rows.filter(
    (item) =>
      status === "all" || Boolean(item.targetUrl) === (status === "assigned"),
  );
  const matches = batches.filter((b) => !filter || b.batchDate === filter);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between gap-3 items-center">
        <h1 className="index-heading text-paper">
          Конструктор табличек для типографии
        </h1>
        {selected && (
          <a className="index-pill-btn-muted" href="?">
            Создать партию
          </a>
        )}
      </div>
      {batches.length > 0 && (
        <div className="flex flex-wrap gap-4 text-sm items-end">
          <label>
            Поиск по дате
            <input
              type="date"
              className={field}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </label>
          <label className="min-w-0 max-w-full">
            Сохранённые партии
            <select
              className={field}
              value={
                matches.some((b) => b.id === selected?.id) ? selected?.id : ""
              }
              onChange={(e) =>
                router.push(e.target.value ? `?batch=${e.target.value}` : "?")
              }
            >
              <option value="">
                {selected && filter ? "Выберите партию" : "Новая партия"}
              </option>
              {matches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.batchDate} · {b.quantity} шт. ·{" "}
                  {PLAQUE_TEMPLATES.find((t) => t.id === b.templateId)?.name} ·{" "}
                  {b.id.slice(0, 8)}
                </option>
              ))}
            </select>
          </label>
          {!matches.length && (
            <p className="text-steel">За эту дату партий нет.</p>
          )}
        </div>
      )}
      {selected ? (
        <>
          <PlaqueEditor
            batch={selected}
            plaques={items}
            excluded={excluded}
            initialDesign={initialDesign}
          />
          <section id="assignments" className="scroll-mt-32 dt-card p-4 sm:p-6">
            <div className="flex flex-wrap gap-4 justify-between mb-4">
              <h2 className="text-xl">Назначить ссылку</h2>
              <select
                className="bg-void border border-graphite p-2"
                aria-label="Статус назначения"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="all">Все QR ({rows.length})</option>
                <option value="assigned">
                  Назначены ({rows.filter((i) => i.targetUrl).length})
                </option>
                <option value="free">
                  Не назначены ({rows.filter((i) => !i.targetUrl).length})
                </option>
              </select>
              <label className="text-sm">
                <input
                  type="checkbox"
                  checked={!excluded.length}
                  onChange={(e) =>
                    setExcluded(
                      e.target.checked ? [] : items.map((i) => i.code),
                    )
                  }
                />{" "}
                Все в PDF ({items.length - excluded.length})
              </label>
            </div>
            {!visible.length && (
              <p role="status">Нет табличек с таким статусом.</p>
            )}
            {visible.map((item) => (
              <Assignment
                key={item.id}
                item={item}
                onSaved={(url) => {
                  setTargets((previous) => ({ ...previous, [item.id]: url }));
                  if (
                    status !== "all" &&
                    Boolean(url) !== (status === "assigned")
                  )
                    setStatus("all");
                }}
                checked={!excluded.includes(item.code)}
                toggle={() =>
                  setExcluded((prev) =>
                    prev.includes(item.code)
                      ? prev.filter((c) => c !== item.code)
                      : [...prev, item.code],
                  )
                }
              />
            ))}
          </section>
        </>
      ) : (
        <>
          <NewBatch />
          <details>
            <summary className="cursor-pointer text-steel mb-4">
              Свободный макет без выпуска QR партии
            </summary>
            <PlaqueEditor />
          </details>
        </>
      )}
    </div>
  );
}
