"use client";
import { useEffect, useState } from "react";
import {
  dimensions,
  growth,
  keys,
  kinds,
  method,
  missing,
  shift,
  size,
  today,
  zone,
  type Report,
  type Dimension,
  type EventRow,
} from "@/lib/analytics/report";

const field =
  "bg-void border border-graphite rounded-lg p-2 text-sm min-w-0 max-w-full";
const card = "dt-card p-4 sm:p-6 min-w-0";
const link = "text-periwinkle hover:underline cursor-pointer";
const endpoint = "/api/admin/analytics?";
type Filters = Record<string, string>;
function initial() {
  const to = today();
  return { from: shift(to, -6), to };
}
function Event({
  e,
  select,
}: {
  e: EventRow;
  select: (k: string, id: string) => void;
}) {
  const facts = [
    ["Событие", e.id],
    ["Время UTC", String(e.occurredAt)],
    ["Метка", e.label],
    ["Номер", e.code],
    ["ID метки", e.plaqueId],
    ["Заведение", e.venue],
    ["ID заведения", e.venueId],
    ["Партия", e.batch],
    ["ID партии", e.batchId],
    ["Тег", e.tag],
    ["Назначение · сервис", e.destination],
    ["Источник", e.source?.toUpperCase()],
    ["Устройство", e.device],
    ["ОС", e.os],
    ["Браузер", e.browser],
    ["Производитель", e.manufacturer],
    ["Модель", e.model],
    ["Язык", e.language],
    ["Страна сети ≈", e.country],
    ["Регион ≈", e.region],
    ["Город ≈", e.city],
    ["Сайт-источник", e.referrer],
    ["Кампания", e.campaign],
  ];
  return (
    <details className="py-3 border-t border-graphite text-sm">
      <summary className="cursor-pointer">
        <span className="inline-grid w-[90%] grid-cols-1 md:grid-cols-[1.4fr_2fr_1.6fr_1fr] gap-1 align-top">
          <span className="text-ash">{e.local}</span>
          <span className="break-words">
            {e.code
              ? "#" + e.code + " " + (e.label || e.plaqueId?.slice(0, 8))
              : e.venue || missing}
          </span>
          <span>
            {kinds[e.kind]} · {e.status}
          </span>
          <span>{e.elapsedMs} мс</span>
        </span>
      </summary>
      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 py-5">
        {facts.map(([k, v]) => (
          <div key={String(k)}>
            <dt className="text-ash">{String(k)}</dt>
            <dd className="break-all">{v || missing}</dd>
          </div>
        ))}
      </dl>
      {e.plaqueId && (
        <button className={link} onClick={() => select("plaque", e.plaqueId!)}>
          Только эта метка
        </button>
      )}
    </details>
  );
}
function Ranking({
  r,
  k,
  select,
}: {
  r: Report;
  k: Dimension;
  select: (k: string, id: string) => void;
}) {
  const rows = r.groups[k],
    filterable = ["plaque", "batch", "venue"].includes(k);
  return (
    <section className={card}>
      <h2 className="text-lg mb-4">{dimensions[k]}</h2>
      <div className="max-h-64 overflow-y-auto space-y-4 pr-2">
        {rows.map(({ id, n, name }, i) => {
          const title = name + (id ? " · " + id.slice(0, 8) : "");
          return (
            <div key={i} className="text-sm">
              <div className="flex justify-between gap-2 items-start">
                {id && filterable ? (
                  <button
                    className={link + " text-left break-all"}
                    onClick={() => select(k, id)}
                  >
                    {title}
                  </button>
                ) : (
                  <span className="break-words">{title}</span>
                )}
                <span className="shrink-0">
                  {n} · {Math.round((n * 100) / r.count)}%
                </span>
              </div>
              <div className="h-1 mt-2 rounded bg-graphite">
                <div
                  className="bg-periwinkle rounded h-full"
                  style={{ width: (n * 100) / r.count + "%" }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
export function Analytics() {
  const [filters, set] = useState<Filters>(initial),
    [r, show] = useState<Report>(),
    [error, fail] = useState(""),
    [busy, wait] = useState(false),
    [download, setDownload] = useState(""),
    [retry, reload] = useState(0);
  const qs = new URLSearchParams(filters).toString();
  useEffect(() => {
    const c = new AbortController();
    async function load() {
      wait(true);
      fail("");
      show(undefined);
      try {
        const res = await fetch(endpoint + qs, {
          signal: c.signal,
          cache: "no-store",
        });
        if (!res.ok)
          throw Error(
            res.status === 403
              ? "Нет доступа к данным заведения."
              : res.status === 401
                ? "Войдите в Studio ещё раз."
                : res.status === 400
                  ? "Проверьте даты и фильтры."
                  : "Не удалось загрузить статистику.",
          );
        const data = await res.json();
        if (!c.signal.aborted) show(data);
      } catch (e) {
        if (!c.signal.aborted) fail(String(e));
      } finally {
        if (!c.signal.aborted) wait(false);
      }
    }
    void load();
    return () => c.abort();
  }, [qs, retry]);
  function select(k: string, id: string) {
    set({ ...filters, [k]: id, page: "1" });
    window.scrollTo(0, 0);
  }
  async function save(format: string) {
    setDownload(format);
    fail("");
    try {
      const res = await fetch(endpoint + qs + "&format=" + format);
      if (!res.ok) throw Error();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(await res.blob());
      a.download = "scantap-" + filters.from + "-" + filters.to + "." + format;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } catch {
      fail("Не удалось скачать отчёт. Повторите попытку.");
    } finally {
      setDownload("");
    }
  }
  const max = Math.max(1, ...(r?.series.map((b) => b.n) ?? []));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div>
          <p className="dt-eyebrow">QR + NFC · {zone}</p>
          <h1 className="index-heading">Статистика</h1>
        </div>
        <div className="flex gap-2">
          {["pdf", "csv"].map((f) => (
            <button
              key={f}
              className={f === "pdf" ? "dt-btn-primary" : "dt-btn-secondary"}
              disabled={!r || !r.total || !!download}
              onClick={() => save(f)}
            >
              {download === f ? "Подготовка…" : "Скачать " + f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <section className={card + " space-y-4"}>
        <div className="flex flex-wrap gap-2">
          {[1, 0, 7, 30, 90].map((n) => {
            const to = shift(today(), n ? 0 : -1),
              from = shift(to, 1 - (n || 1));
            return (
              <button
                key={n}
                className={
                  filters.from === from && filters.to === to
                    ? "dt-btn-primary"
                    : "dt-btn-secondary"
                }
                onClick={() => set({ ...filters, from, to, page: "1" })}
              >
                {n === 1 ? "Сегодня" : !n ? "Вчера" : n + " дней"}
              </button>
            );
          })}
        </div>
        <form
          key={qs}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.5fr_auto] items-end"
          onSubmit={(e) => {
            e.preventDefault();
            set({
              ...filters,
              ...(Object.fromEntries(new FormData(e.currentTarget)) as Filters),
              page: "1",
            });
          }}
        >
          {["from", "to"].map((k) => (
            <label key={k} className="grid gap-1 text-xs">
              {k === "from" ? "Начало" : "Конец"}
              <input
                name={k}
                required
                type="date"
                min={shift(today(), -182)}
                max={today()}
                defaultValue={filters[k]}
                className={field}
              />
            </label>
          ))}
          <label className="grid gap-1 text-xs">
            Источник
            <select
              name="source"
              className={field}
              defaultValue={filters.source}
            >
              <option value="">Все</option>
              <option value="qr">QR</option>
              <option value="nfc">NFC</option>
              <option value="unknown">{missing}</option>
            </select>
          </label>
          <label className="grid gap-1 text-xs">
            Поиск
            <input
              name="q"
              type="search"
              className={field}
              maxLength={80}
              placeholder="Название, тег, номер"
              defaultValue={filters.q}
            />
          </label>
          <button className="dt-btn-secondary">Применить</button>
        </form>
        <div className="flex gap-4 text-sm flex-wrap">
          {r?.filter && <span className="break-all">{r.filter}</span>}
          <button className={link} onClick={() => set(initial())}>
            Сбросить фильтры
          </button>
        </div>
      </section>
      {busy && <p role="status">Загрузка статистики…</p>}
      {error && (
        <p role="alert">
          {error}{" "}
          <button className={link} onClick={() => reload(retry + 1)}>
            Обновить
          </button>
        </p>
      )}
      {r && (
        <>
          <p className="text-sm text-ash">
            {r.mode === "off" ? "Новый сбор выключен. " : ""}Первое доступное
            событие · {r.first || "данных пока нет"}. Хранение · 183 дня.{" "}
            {(!r.first || r.first > r.prev || r.to === today()) &&
              "Сравнение может охватывать неполный период."}
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              ["Переходы", r.count, growth(r)],
              ["Прошлый период", r.previous, r.prev + " — " + r.prevTo],
              ["Без назначения", r.neutral, "Страница ScanTap"],
              ["Автоматические", r.excluded, "Исключены из переходов"],
            ].map(([k, n, d]) => (
              <section key={k} className={card}>
                <p className="text-sm text-ash break-words">{k}</p>
                <p className="text-3xl my-2">{n}</p>
                <p className="text-xs text-periwinkle">{d}</p>
              </section>
            ))}
          </div>
          {!r.count ? (
            <p className={card}>
              За выбранный период с этими фильтрами переходов нет.
            </p>
          ) : (
            <>
              <section className={card}>
                <h2 className="text-lg">
                  Динамика по {r.hour ? "часам" : "дням"}
                </h2>
                <p className="text-ash text-sm">
                  Средняя обработка · {r.ms} мс
                </p>
                <div className="overflow-x-auto mt-5" style={{overflowX:"auto"}}>
                  <div
                    className="flex items-end gap-1"
                    style={{ minWidth: r.series.length * 30 }}
                  >
                    {r.series.map((b) => (
                      <div
                        key={b.name}
                        className="flex-1 text-center text-xs"
                        title={b.name + " · " + b.n}
                      >
                        <span>{b.n || ""}</span>
                        <div
                          className="bg-periwinkle mt-1 rounded-t"
                          style={{
                            height: b.n ? Math.max(2, (112 * b.n) / max) : 1,
                          }}
                        />
                        <div className="text-ash mt-2">
                          {r.hour
                            ? b.name.slice(0, 2)
                            : b.name.slice(8) + "." + b.name.slice(5, 7)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {keys.map((k) => (
                  <Ranking key={k} k={k} r={r} select={select} />
                ))}
              </div>
            </>
          )}
          <section className={card}>
            <h2 className="text-xl mb-3">Журнал · {r.total}</h2>
            {r.events.map((e) => (
              <Event key={e.id} e={e} select={select} />
            ))}
            {!r.events.length ? (
              <p>Записей нет</p>
            ) : (
              <div className="flex items-center justify-between text-sm gap-2 mt-4">
                <button
                  className={link}
                  disabled={r.page === 1}
                  onClick={() => set({ ...filters, page: String(r.page - 1) })}
                >
                  ← Назад
                </button>
                {r.page} / {Math.ceil(r.total / size)}
                <button
                  className={link}
                  disabled={r.page * size >= r.total}
                  onClick={() => set({ ...filters, page: String(r.page + 1) })}
                >
                  Далее →
                </button>
              </div>
            )}
          </section>
        </>
      )}
      <section className={card}>
        <h2>Как считаем</h2>
        <p className="text-ash text-sm mt-2 leading-relaxed">
          {method} Журнал включает все записанные запросы. Пропуски возможны при
          сбоях. Сравнение по календарным дням. Старые счётчики заведений
          ведутся отдельно.
        </p>
      </section>
    </div>
  );
}
