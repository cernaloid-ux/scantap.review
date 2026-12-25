import {
  dimensions,
  growth,
  method,
  zone,
  type Report,
  type Dimension,
} from "./report";

export function csv(r: Report) {
  // No log lines, timestamps, search text, free-form labels, URLs or object identifiers.
  const rows = [
    ["from", "to", "dimension", "category", "redirects"],
    ...[
      ["total", "request", String(r.count)],
      ...r.series.map((b) => ["time", b.name, String(b.n)]),
      ...(
        ["device", "browser", "language", "country", "source", "os"] as const
      ).flatMap((k) => r.groups[k].map((b) => [k, b.name, String(b.n)])),
    ].map((row) => [r.from, r.to, ...row]),
  ];
  return (
    "\uFEFF" +
    rows
      .map((row) =>
        row
          .map(
            (v) =>
              '"' + v.replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"',
          )
          .join(","),
      )
      .join("\r\n")
  );
}
export async function pdf(r: Report) {
  const { PDFDocument, rgb } = await import("pdf-lib");
  const {
    loadPrepressFonts,
    textLineToPathData,
    wrapTextLines,
    measureTextWidthMm,
  } = await import("@/lib/prepress/fonts");
  const fonts = await loadPrepressFonts(),
    doc = await PDFDocument.create();
  const ink = rgb(0.06, 0.08, 0.12),
    blue = rgb(0.15, 0.33, 0.78),
    muted = rgb(0.3, 0.35, 0.43),
    pale = rgb(0.93, 0.95, 0.99),
    white = rgb(1, 1, 1);
  let page = doc.addPage([595, 842]),
    y = 0;
  function box(x: number, t: number, w: number, h: number, color = pale) {
    page.drawRectangle({ x, y: 842 - t - h, width: w, height: h, color });
  }
  function line(
    v: string,
    x: number,
    t: number,
    s = 10,
    color = ink,
    w = 515,
    bold = false,
  ) {
    const f = bold ? fonts.bold : fonts.regular;
    let text = v.replace(/\s+/g, " ").slice(0, 160);
    while (text.length > 1 && measureTextWidthMm(f, text, s) > w)
      text = text.slice(0, -2) + "…";
    if (text)
      page.drawSvgPath(textLineToPathData(f, text, 0, 0, s), {
        x,
        y: 842 - t,
        color,
      });
  }
  function header() {
    box(0, 0, 595, 78, ink);
    line("ScanTap   /   Статистика", 40, 47, 20, white, 300, true);
    line(r.from + "  —  " + r.to, 385, 45, 12, white);
    line(
      "QR + NFC    /    " + zone + "    ·    Только для Studio",
      40,
      819,
      9,
      muted,
    );
    line(String(doc.getPageCount()), 535, 819, 10, blue);
    y = 107;
  }
  function room(h: number) {
    if (y + h > 790) {
      page = doc.addPage([595, 842]);
      header();
    }
  }
  function title(s: string) {
    room(62);
    line(s, 40, y, 14, ink, 505, true);
    y += 18;
  }
  function paragraph(s: string) {
    for (const t of wrapTextLines(fonts.regular, s, 10, 510)) {
      room(16);
      line(t, 40, y, 10, muted);
      y += 15;
    }
    y += 10;
  }
  header();
  title("Переходы по постоянным ссылкам");
  box(40, y, 515, 72);
  line(String(r.count), 54, y + 43, 26, blue, 140, true);
  line("Предыдущий период  ·  " + r.previous, 218, y + 27, 11);
  line(
    growth(r) + "   /   " + r.prev + " — " + r.prevTo,
    218,
    y + 51,
    10,
    muted,
  );
  y += 96;
  paragraph(
    "Без назначения: " +
      r.neutral +
      "   ·   Автоматические: " +
      r.excluded +
      "   ·   Среднее время: " +
      (r.ms === null ? "—" : r.ms + " мс"),
  );
  if (r.filter) paragraph("Фильтры применены. Подробности доступны в Studio.");
  paragraph(
    "Первое доступное событие: " +
      (r.first || "нет данных") +
      ". Неполные периоды могут исказить сравнение.",
  );
  title(r.hour ? "Динамика по часам" : "Динамика по дням");
  const max = Math.max(1, ...r.series.map((v) => v.n)),
    step = 510 / r.series.length;
  for (const i of [0, 0.5, 1]) box(40, y + 90 * i, 515, 0.7);
  r.series.forEach(({ n }, i) => {
    if (n)
      box(
        41 + i * step,
        y + 90 - (90 * n) / max,
        step * 0.78,
        (90 * n) / max,
        blue,
      );
  });
  line(r.series[0].name, 40, y + 105, 9, muted);
  line("Пик · " + Math.max(...r.series.map((v) => v.n)), 255, y + 105, 9, blue);
  line(r.series.at(-1)!.name, 492, y + 105, 9, muted);
  y += 142;
  title("Как читать отчёт");
  paragraph(method);
  for (const k of [
    "venue",
    "batch",
    "plaque",
    "source",
    "device",
    "browser",
    "country",
  ] as Dimension[]) {
    const rows = r.groups[k];
    if (!rows.length) continue;
    y += 12;
    title(dimensions[k]);
    for (const [i, v] of rows.entries()) {
      if (y + 25 > 790) {
        room(26);
        title(dimensions[k] + " · продолжение");
      }
      if (i % 2 === 0) box(40, y - 12, 515, 22);
      const safe = v.name.replace(
        /\S*(?:https?:|www\.|@|[?&=])\S*|\+?\d[\d ()-]{6,}\d/gi,
        "…",
      );
      line(safe, 48, y + 2, 10, ink, 270);
      line(v.id?.slice(0, 8) || "", 325, y + 2, 9, muted);
      box(395, y - 5, (85 * v.n) / Math.max(1, rows[0].n), 5, blue);
      line(String(v.n), 490, y + 2, 10, ink, 62, true);
      y += 22;
    }
  }
  return doc.save();
}
