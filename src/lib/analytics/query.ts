import { sql, eq, and, gte, lt, or, ilike, desc } from "drizzle-orm";
import { linkEvents as e } from "@/db/schema";
import { getDb } from "@/db";
import { mode } from "./record";
import {
  keys,
  missing,
  shift,
  today,
  size,
  type Report,
  type Dimension,
} from "./report";
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const valid = (d: string) =>
  /^20\d\d-\d\d-\d\d$/.test(d) &&
  Number.isFinite(Date.parse(d)) &&
  shift(d, 0) === d;
const midnight = (d: string) =>
  sql`(${d}::date::timestamp AT TIME ZONE 'Europe/Chisinau')`;
export class BadFilter extends Error {}
export async function query(
  params: URLSearchParams,
  scope: string | null,
): Promise<Report> {
  const db = getDb(),
    now = today(),
    from = params.get("from") || shift(now, -6),
    to = params.get("to") || now;
  if (
    !valid(from) ||
    !valid(to) ||
    to < from ||
    to > now ||
    from < shift(now, -182)
  )
    throw new BadFilter("Выберите даты за последние 183 дня.");
  const days = 1 + (Date.parse(to) - Date.parse(from)) / 86400000;
  const prev = shift(from, -days),
    prevTo = shift(from, -1);
  const page = Number(params.get("page") || 1);
  if (!Number.isSafeInteger(page) || page < 1 || page > 1000000)
    throw new BadFilter("Неверная страница");
  const q = (params.get("q") || "").trim().slice(0, 80);
  const pattern = "%" + q.replace(/[\\_%]/g, "\\$&") + "%";
  const source = params.get("source");
  if (source && !["nfc", "qr", "unknown"].includes(source))
    throw new BadFilter("Неверный источник");
  const filters = [
    scope ? eq(e.venueId, scope) : undefined,
    q
      ? or(
          ...[e.venue, e.batch, e.label, e.tag, e.code].map((c) =>
            ilike(c, pattern),
          ),
        )
      : undefined,
    source === "unknown"
      ? sql`${e.source} is null`
      : source
        ? eq(e.source, source)
        : undefined,
  ];
  const applied = [q ? "Поиск: " + q : "", source ? "Источник: " + source : ""];
  for (const [name, col] of [
    ["venue", e.venueId],
    ["batch", e.batchId],
    ["plaque", e.plaqueId],
  ] as const) {
    const v = params.get(name);
    if (!v) continue;
    if (!uuid.test(v)) throw new BadFilter("Неверный ID");
    filters.push(eq(col, v));
    applied.push(
      { venue: "Заведение", batch: "Партия", plaque: "Метка" }[name] +
        " · " +
        v.slice(0, 8),
    );
  }
  const end = lt(e.occurredAt, midnight(shift(to, 1))),
    current = and(...filters, gte(e.occurredAt, midnight(from)), end);
  const real = and(eq(e.kind, "request"), eq(e.status, 307));
  const local = sql`${e.occurredAt} at time zone 'Europe/Chisinau'`;
  const hour = days === 1;
  const bucket = hour
    ? sql<string>`to_char(${local},'HH24:00')`
    : sql<string>`to_char(${local},'YYYY-MM-DD')`;
  const n = sql<number>`count(*)::int`;
  const pairs = keys.map((k) => {
    const id =
      k === "venue"
        ? e.venueId
        : k === "batch"
          ? e.batchId
          : k === "plaque"
            ? e.plaqueId
            : sql`null::uuid`;
    const label =
      k === "plaque"
        ? sql`concat_ws(' ',nullif(${e.label},''),'#'||${e.code})`
        : e[k];
    return sql`(${k}::text,${id},coalesce(nullif(${label},''),${missing}))`;
  });
  const [stats, old, bars, bins, events, first] = await Promise.all([
    db
      .select({
        total: n,
        count: sql<number>`(count(*) filter(where ${real}))::int`,
        neutral: sql<number>`(count(*) filter(where kind='request' and status=200))::int`,
        ms: sql<
          number | null
        >`round(avg(elapsed_ms) filter(where ${real}))::int`,
      })
      .from(e)
      .where(current),
    db
      .select({ n })
      .from(e)
      .where(
        and(
          ...filters,
          real,
          gte(e.occurredAt, midnight(prev)),
          lt(e.occurredAt, midnight(from)),
        ),
      ),
    db
      .select({ name: bucket, n })
      .from(e)
      .where(and(current, real))
      .groupBy(sql`1`),
    db.execute<{ k: Dimension; id: string | null; name: string; n: number }>(
      sql`select d.k,d.id,d.name,count(*)::int n from ${e} cross join lateral (values ${sql.join(pairs, sql`, `)}) d(k,id,name) where ${and(current, real)} group by 1,2,3 order by n desc,3,2`,
    ),
    db
      .select({
        event: e,
        local: sql<string>`to_char(${local},'YYYY-MM-DD HH24:MI:SS')`,
      })
      .from(e)
      .where(current)
      .orderBy(desc(e.occurredAt), desc(e.id))
      .limit(size)
      .offset((page - 1) * size),
    db
      .select({
        day: sql<
          string | null
        >`to_char(min(${e.occurredAt}) at time zone 'Europe/Chisinau','YYYY-MM-DD')`,
      })
      .from(e)
      .where(scope ? eq(e.venueId, scope) : undefined),
  ]);
  const groups = {} as Report["groups"];
  for (const k of keys) groups[k] = bins.rows.filter((b) => b.k === k);
  const series = Array.from({ length: hour ? 24 : days }, (_, i) => {
    const name = hour ? String(i).padStart(2, "0") + ":00" : shift(from, i);
    return { name, n: bars.find((b) => b.name === name)?.n ?? 0 };
  });
  const s = stats[0];
  return {
    from,
    to,
    prev,
    prevTo,
    first: first[0].day,
    mode: mode(),
    ...s,
    previous: old[0].n,
    excluded: s.total - s.neutral - s.count,
    page,
    hour,
    series,
    groups,
    events: events.map((x) => ({ ...x.event, local: x.local })),
    filter: applied.filter(Boolean).join(" · "),
  };
}
