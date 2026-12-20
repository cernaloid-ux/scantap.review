import assert from "node:assert/strict";
import test from "node:test";
import { inflateSync } from "node:zlib";
import { PDFArray, PDFRawStream, PDFDocument } from "pdf-lib";
import {
  buildPlaquePdfBytes,
  buildImpositionPdfBytes,
  computeImpositionGrid,
  MM_TO_PT,
} from "../src/lib/prepress/export";
import { loadPrepressFonts } from "../src/lib/prepress/fonts";
import { computePlaqueLayout } from "../src/lib/prepress/layout";
import { createVectorQr } from "../src/lib/prepress/qr";
import { DEFAULT_PLAQUE_DESIGN as design } from "../src/types/plaque";

const items = Array.from({ length: 30 }, (_, i) => ({
  url: `https://scantap.review/qr/00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
  plaqueNumber: String(i + 1).padStart(2, "0"),
}));

test("vector QR has a four-module quiet zone and drag preserves its size", async () => {
  const fonts = await loadPrepressFonts();
  const layout = computePlaqueLayout(design, fonts, items[0]);
  assert.equal(layout.pageWidthMm, 64);
  assert.equal(layout.pageHeightMm, 64);
  const qr = layout.primitives.find((item) => item.kind === "qr");
  const zone = layout.primitives.find(
    (item) => item.kind === "path" && item.id === "QRQuietZone"
  );
  assert.ok(qr && zone?.kind === "path");
  const [left, top, size] = zone.d.match(/[\d.]+/g)!.map(Number);
  const cell = size / (createVectorQr(items[0].url).moduleCount + 8);
  assert.ok(Math.abs(qr.runs[0].x - left - 4 * cell) < 0.001);
  assert.ok(Math.abs(qr.runs[0].y - top - 4 * cell) < 0.001);
  const moved = computePlaqueLayout(
    { ...design, elementOffsetsX: { qrMm: 1 } },
    fonts,
    items[0]
  );
  const after = moved.primitives.find((item) => item.kind === "qr");
  assert.ok(after);
  assert.equal(after.runs[0].x, qr.runs[0].x + 1);
  assert.equal(after.runs[0].w, qr.runs[0].w);
});

test("one multi-page PDF 1.4 with bleed, no clipping or fabricated items", async () => {
  const fonts = await loadPrepressFonts();
  assert.equal(computeImpositionGrid(64, 64, "SRA3").perSheet, 24);
  const bytes = await buildImpositionPdfBytes(design, fonts, items, "SRA3");
  assert.equal(Buffer.from(bytes.subarray(0, 8)).toString(), "%PDF-1.4");
  const pdf = await PDFDocument.load(bytes);
  assert.equal(pdf.getPageCount(), 2);
  for (const page of pdf.getPages()) {
    assert.equal(page.getWidth(), 320 * MM_TO_PT);
    assert.equal(page.getHeight(), 450 * MM_TO_PT);
  }
  await assert.rejects(buildImpositionPdfBytes(design, fonts, [], "A4"), /Выберите/);
  await assert.rejects(
    buildImpositionPdfBytes({ ...design, widthMm: 400 }, fonts, items, "A4"),
    /не помещается/
  );
});

test("PDF strokes keep their SVG widths in mm, including all three NFC arcs", async () => {
  const fonts = await loadPrepressFonts();
  const layout = computePlaqueLayout(design, fonts, items[0]);
  const widths = layout.primitives.flatMap((item) =>
    item.kind === "path" && item.stroke ? [item.strokeWidthMm ?? 0.2] : []
  );
  const doc = await PDFDocument.load(await buildPlaquePdfBytes(design, fonts, items[0]));
  const streams = doc.getPage(0).node.Contents();
  assert.ok(streams instanceof PDFArray);
  const stream = streams.lookup(0, PDFRawStream);
  const ops = inflateSync(stream.contents).toString();
  const pdfWidths = [...ops.matchAll(/^([0-9.]+) w$/gm)].map((match) => Number(match[1]));
  // Filled QR rectangles use a zero-width border.
  assert.deepEqual(pdfWidths.filter((width) => width > 0), widths);
  const arcWidths = widths.filter((width) => width > 0.8);
  assert.equal(arcWidths.length, 3);
});
