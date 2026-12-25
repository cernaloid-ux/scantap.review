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
  name: string;
  tag: string;
  comment: string;
  venueId: string | null;
  assigned: number;
  id: string;
  batchDate: string;
  quantity: number;
  templateId: string;
}

interface BatchItem extends EditorPlaqueItem {
  label: string;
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
  const [label, setLabel] = useState(item.label);
  async function rename() {
    const next = prompt("Название QR", label);
    if (next === null) return;
    setBusy(true);
    setError("");
    try {
      const saved = await write("/api/admin/plaques/" + item.id, {
        label: next,
      });
      setLabel(saved.plaque.label);
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }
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
        <p className="break-all">
          {label}{" "}
          <button className={action} disabled={busy} onClick={rename}>
            Переименовать
          </button>
        </p>
        <p className="text-xs font-mono text-ash break-all">ID {item.id}</p>
        <p className="break-all text-ash">{item.url}</p>
        <p className="break-all">Назначение · {target ?? "Страница ScanTap"}</p>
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
            Скопировать URL для NFC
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

interface Scope {
  places: { name: string; id: string }[];
  venue?: string;
}
function BatchFields({ places, venue, batch }: Scope & { batch?: Batch }) {
  return (
    <>
      <label className="block">
        Заведение
        <select
          className={field}
          name="venueId"
          defaultValue={batch?.venueId ?? venue ?? ""}
        >
          <option value="">Без заведения</option>
          {places.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        Название партии
        <input
          className={field}
          name="name"
          maxLength={120}
          defaultValue={batch?.name}
        />
      </label>
      <label className="block">
        Тег
        <input
          className={field}
          name="tag"
          maxLength={60}
          defaultValue={batch?.tag}
        />
      </label>
      <label className="block">
        Комментарий
        <textarea
          className={field}
          name="comment"
          maxLength={2000}
          defaultValue={batch?.comment}
        />
      </label>
    </>
  );
}
function fields(data: FormData) {
  return {
    ...Object.fromEntries(data),
    venueId: data.get("venueId") || null,
    quantity: Number(data.get("quantity")),
  };
}

function History({ places, venue, batches }: { batches: Batch[] } & Scope) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [date, setDate] = useState("");
  const [tag, setTag] = useState("");
  const [editing, setEditing] = useState<Batch>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const place = places.find((p) => p.id === venue);
  const scoped = batches.filter(
    (b) => !venue || (venue === "none" ? !b.venueId : b.venueId === venue),
  );
  const rows = scoped.filter(
    (b) =>
      (!date || b.batchDate === date) &&
      (!tag || b.tag === tag) &&
      [
        b.name,
        b.id,
        b.tag,
        b.comment,
        b.quantity,
        places.find((p) => p.id === b.venueId)?.name,
        PLAQUE_TEMPLATES.find((t) => t.id === b.templateId)?.name,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  async function save(body: object, repeat = false) {
    setBusy(true);
    setError("");
    try {
      const result = await write(
        "/api/admin/batches",
        body,
        repeat ? "POST" : "PATCH",
      );
      if (repeat) router.push("?batch=" + result.id);
      else location.reload();
    } catch (e) {
      setError(String(e));
      setBusy(false);
    }
  }
  return (
    <div className="space-y-5">
      <a className={action} href={place ? "venues/" + place.id : "./"}>
        ← {place?.name || "Заведения"}
      </a>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="index-heading">История партий · {rows.length}</h1>
        <a
          className="dt-btn-primary"
          href={"editor" + (place ? "?venue=" + place.id : "")}
        >
          Создать партию
        </a>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-sm">
        <label>
          Поиск
          <input
            className={field}
            type="search"
            placeholder="Название, ID, тираж…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Заведение
          <select
            className={field}
            value={venue || ""}
            onChange={(e) => router.push("?venue=" + e.target.value)}
          >
            <option value="">Все партии</option>
            <option value="none">Без заведения</option>
            {places.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Тег
          <select
            className={field}
            value={tag}
            onChange={(e) => setTag(e.target.value)}
          >
            <option value="">Все теги</option>
            {[...new Set(scoped.map((b) => b.tag).filter(Boolean))].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <label>
          Дата
          <input
            className={field}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
      </div>
      {editing && (
        <form
          key={editing.id}
          className="dt-card p-5 space-y-3 text-sm"
          onSubmit={(e) => {
            e.preventDefault();
            void save({
              ...fields(new FormData(e.currentTarget)),
              id: editing.id,
              action: "edit",
            });
          }}
        >
          <BatchFields places={places} batch={editing} />
          <label className="block">
            Дата партии
            <input
              className={field}
              name="batchDate"
              required
              type="date"
              defaultValue={editing.batchDate}
            />
          </label>
          <label className="block">
            Количество · можно добавить QR до 100
            <input
              className={field}
              name="quantity"
              type="number"
              min={editing.quantity}
              max={100}
              required
              defaultValue={editing.quantity}
            />
          </label>
          <button disabled={busy} className="dt-btn-primary">
            Сохранить
          </button>{" "}
          <button
            type="button"
            className="dt-btn-secondary"
            onClick={() => setEditing(undefined)}
          >
            Отмена
          </button>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
      {!rows.length && (
        <p role="status">
          Партий по этому фильтру нет.{" "}
          <a className={action} href="batches">
            Все партии
          </a>
        </p>
      )}
      <div className="hidden lg:grid grid-cols-[2fr_1fr_1fr_1.4fr] gap-5 px-5 dt-eyebrow">
        <span>Партия</span>
        <span>Дата и тег</span>
        <span>Назначения</span>
        <span>Действия</span>
      </div>
      {rows.map((b) => (
        <article
          className="dt-card p-5 grid gap-4 lg:grid-cols-[2fr_1fr_1fr_1.4fr] text-sm break-words"
          key={b.id}
        >
          <div className="min-w-0 space-y-2">
            <a
              className="text-lg text-periwinkle"
              href={"batches?batch=" + b.id}
            >
              {b.name ||
                PLAQUE_TEMPLATES.find((t) => t.id === b.templateId)?.name ||
                "Партия"}{" "}
              · {b.quantity} шт.
            </a>
            <p>
              {places.find((p) => p.id === b.venueId)?.name || "Без заведения"}
            </p>
            <p className="font-mono text-xs text-ash break-all">{b.id}</p>
            <p>{b.comment}</p>
          </div>
          <div>
            {b.batchDate}
            <p className="text-periwinkle">{b.tag}</p>
          </div>
          <div>
            {b.assigned} из {b.quantity}
            <p className="text-ash">
              {b.assigned === 0
                ? "Не назначены"
                : b.assigned === b.quantity
                  ? "Все назначены"
                  : "Частично"}
            </p>
          </div>
          <div className="flex flex-col items-start gap-1">
            <a className="dt-btn-secondary" href={"batches?batch=" + b.id}>
              QR и NFC
            </a>
            <a
              className={action}
              download
              href={"/api/admin/batches?id=" + b.id}
            >
              Скачать снова · PDF
            </a>
            <a className={action} href={"editor?batch=" + b.id}>
              Открыть в конструкторе типографии
            </a>
            <button
              className={action}
              onClick={() => {
                setEditing(b);
                window.scrollTo(0, 0);
              }}
            >
              Редактировать
            </button>
            <button
              disabled={busy}
              className={action}
              onClick={() => {
                if (
                  confirm(
                    "Создать новую партию с " +
                      b.quantity +
                      " новыми QR без назначений?",
                  )
                )
                  void save({ repeatId: b.id }, true);
              }}
            >
              Повторить партию · новые QR
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

function NewBatch(scope: Scope) {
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
          ...fields(data),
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
        <BatchFields {...scope} />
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
  places,
  venue,
  history,
  batches,
  selected,
  items,
  initialDesign,
}: {
  places: Scope["places"];
  venue?: string;
  history: boolean;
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
  const [picked, setPicked] = useState<string[]>([]);
  const [bulkMessage, setBulkMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function assign(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const url = String(new FormData(event.currentTarget).get("url")).trim();
    if (
      !selected ||
      !picked.length ||
      !confirm(
        "Заменить назначение для " + picked.length + " QR на " + url + "?",
      )
    )
      return;
    setPending(true);
    try {
      const saved = await write("/api/admin/batches", {
        action: "assign",
        id: selected.id,
        ids: picked,
        url,
      });
      setTargets((prev) => ({
        ...prev,
        ...Object.fromEntries(picked.map((id) => [id, saved.url])),
      }));
      setBulkMessage("Назначено · " + picked.length);
      setPicked([]);
      setStatus("all");
    } catch (e) {
      setBulkMessage(String(e));
    } finally {
      setPending(false);
    }
  }
  if (history && !selected)
    return <History places={places} venue={venue} batches={batches} />;
  const matches = batches.filter((b) => !filter || b.batchDate === filter);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between gap-3 items-center">
        <h1 className="index-heading text-paper min-w-0 break-words">
          {history
            ? selected?.name || "Партия QR и NFC"
            : "Конструктор табличек для типографии"}
        </h1>
        <a
          className="dt-btn-secondary"
          href={
            "batches" + (selected?.venueId ? "?venue=" + selected.venueId : "")
          }
        >
          История партий
        </a>
        {selected && (
          <a
            className="index-pill-btn-muted"
            href={
              "editor" + (selected.venueId ? "?venue=" + selected.venueId : "")
            }
          >
            Создать партию
          </a>
        )}
      </div>
      {!history && batches.length > 0 && (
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
                  {b.name && b.name + " · "}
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
          {history ? (
            <div className="space-y-3 text-sm">
              <p>
                {selected.batchDate} · {selected.tag} · {items.length} шт. ·
                Назначено {rows.filter((i) => i.targetUrl).length}
              </p>
              <p className="break-all">ID {selected.id}</p>
              <p className="break-words">{selected.comment}</p>
              <div className="flex flex-wrap gap-3">
                <a
                  className="dt-btn-primary"
                  download
                  href={"/api/admin/batches?id=" + selected.id}
                >
                  Скачать снова · PDF
                </a>
                <a
                  className="dt-btn-secondary"
                  href={"editor?batch=" + selected.id}
                >
                  Открыть в конструкторе типографии
                </a>
              </div>
            </div>
          ) : (
            <PlaqueEditor
              batch={selected}
              plaques={items}
              excluded={excluded}
              initialDesign={initialDesign}
            />
          )}
          <section id="assignments" className="scroll-mt-32 dt-card p-4 sm:p-6">
            <div className="flex flex-wrap gap-4 justify-between mb-4">
              <h2 className="text-xl">Назначить ссылку</h2>
              <select
                className="bg-void border border-graphite p-2"
                aria-label="Статус назначения"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPicked([]);
                }}
              >
                <option value="all">Все QR ({rows.length})</option>
                <option value="assigned">
                  Назначены ({rows.filter((i) => i.targetUrl).length})
                </option>
                <option value="free">
                  Не назначены ({rows.filter((i) => !i.targetUrl).length})
                </option>
              </select>
              {!history && (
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
              )}
            </div>
            {history && (
              <form
                onSubmit={assign}
                className="flex flex-wrap gap-3 items-center mb-4 text-sm"
              >
                <button
                  type="button"
                  className={action}
                  onClick={() => setPicked(visible.map((i) => i.id))}
                >
                  Выбрать видимые
                </button>
                <button
                  type="button"
                  className={action}
                  onClick={() => setPicked([])}
                >
                  Сбросить
                </button>
                <input
                  className="bg-void p-2 border border-graphite"
                  required
                  type="url"
                  name="url"
                  placeholder="https://…"
                  aria-label="Общее назначение"
                />
                <button
                  className="dt-btn-primary"
                  disabled={pending || !picked.length}
                >
                  Назначить выбранным ({picked.length})
                </button>
                <span role="status">{bulkMessage}</span>
              </form>
            )}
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
                checked={
                  history
                    ? picked.includes(item.id)
                    : !excluded.includes(item.code)
                }
                toggle={
                  history
                    ? () =>
                        setPicked((prev) =>
                          prev.includes(item.id)
                            ? prev.filter((id) => id !== item.id)
                            : [...prev, item.id],
                        )
                    : () =>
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
          <NewBatch places={places} venue={venue} />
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
