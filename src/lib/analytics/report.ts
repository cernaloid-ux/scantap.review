import type { linkEvents } from "@/db/schema";
export type EventRow = typeof linkEvents.$inferSelect & { local: string };
export type Entry = { name: string; id: string | null; n: number };
export const dimensions = {
  venue: "Заведения",
  batch: "Партии",
  plaque: "QR и NFC",
  source: "Метка источника",
  device: "Устройства",
  os: "ОС по заголовку",
  browser: "Браузеры",
  language: "Языки",
  country: "Страны сети ≈",
  region: "Регионы ≈",
  city: "Города ≈",
  referrer: "Откуда пришли",
  campaign: "Кампании",
} as const;
export type Dimension = keyof typeof dimensions;
export const keys = Object.keys(dimensions) as Dimension[];
export const missing = "Не определено";
export const zone = "Europe/Chisinau";
export const kinds: Record<string, string> = {
  request: "Обычный запрос",
  bot: "Робот",
  preview: "Предпросмотр",
  prefetch: "Предзагрузка",
};
export const method =
  "Переходы — решения о редиректе (307) без выявленных роботов, предпросмотров и предзагрузок. Фильтр по заголовкам приблизительный. Повторы учитываются. Источник QR/NFC известен только по явному source. География сети приблизительная. Время обработки до решения сервера, без сети. Действия, отзывы и время на внешнем сайте неизвестны.";
export type Report = {
  from: string;
  to: string;
  prev: string;
  prevTo: string;
  first: string | null;
  mode: string;
  count: number;
  previous: number;
  excluded: number;
  neutral: number;
  ms: number | null;
  total: number;
  page: number;
  hour: boolean;
  series: { name: string; n: number }[];
  groups: Record<Dimension, Entry[]>;
  events: EventRow[];
  filter: string;
};
export const growth = (r: Report) =>
  r.previous
    ? (((r.count - r.previous) / r.previous) * 100).toFixed(1) + "%"
    : "Нет базы сравнения";
export function shift(day: string, n: number) {
  return new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);
}
export const today = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: zone });
export const size = 20;
