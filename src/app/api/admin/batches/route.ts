import { and, eq, inArray, count } from "drizzle-orm";
import { getDb } from "@/db";
import { plaqueBatches, plaques } from "@/db/schema";
import { requireAdminSession } from "@/lib/admin-api";
import { formatPlaqueCode, validateTargetUrl } from "@/lib/validation";
import {
  DEFAULT_PLAQUE_DESIGN,
  mergePlaqueDesign,
  PLAQUE_TEMPLATES,
} from "@/types/plaque";

function validDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value))
    return false;
  const date = new Date(value);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().startsWith(value)
  );
}

const uuid = /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });

function metadata(data: Record<string, unknown>) {
  const { name = "", tag = "", comment = "", venueId = null, batchDate } = data;
  if (
    typeof name !== "string" ||
    name.length > 120 ||
    typeof tag !== "string" ||
    tag.length > 60 ||
    typeof comment !== "string" ||
    comment.length > 2000 ||
    (venueId !== null &&
      (typeof venueId !== "string" || !uuid.test(venueId))) ||
    typeof batchDate !== "string" ||
    !validDate(batchDate)
  )
    return null;
  return {
    name: name.trim(),
    tag: tag.trim(),
    comment: comment.trim(),
    venueId,
    batchDate,
  };
}

export async function POST(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;
  const data = await request.json().catch(() => null);
  if (!data || typeof data !== "object") return fail("Проверьте поля партии.");
  return getDb().transaction(async (tx) => {
    let quantity = data.quantity;
    let fields = metadata(data);
    const template = PLAQUE_TEMPLATES.find((t) => t.id === data.templateId);
    let templateId = template?.id;
    let designConfig = template && mergePlaqueDesign(template.patch);
    if (data.repeatId !== undefined) {
      if (!uuid.test(data.repeatId)) return fail("Неверный ID.");
      const [source] = await tx
        .select()
        .from(plaqueBatches)
        .where(eq(plaqueBatches.id, data.repeatId))
        .for("update");
      if (!source) return fail("Партия не найдена.", 404);
      const [total] = await tx
        .select({ n: count() })
        .from(plaques)
        .where(eq(plaques.batchId, source.id));
      quantity = total.n;
      fields = metadata({
        ...source,
        batchDate: new Date().toLocaleDateString("sv-SE", {
          timeZone: "Europe/Chisinau",
        }),
      });
      templateId = source.templateId;
      designConfig = source.designConfig;
    }
    if (
      !fields ||
      !templateId ||
      !designConfig ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 100
    )
      return fail("Проверьте дату, шаблон и количество от 1 до 100.");
    const [batch] = await tx
      .insert(plaqueBatches)
      .values({ ...fields, templateId, designConfig })
      .returning({ id: plaqueBatches.id });
    await tx
      .insert(plaques)
      .values(
        Array.from({ length: quantity }, (_, i) => ({
          batchId: batch.id,
          code: formatPlaqueCode(i + 1),
        })),
      );
    return Response.json(batch, { status: 201 });
  });
}

export async function GET(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;
  const id = new URL(request.url).searchParams.get("id");
  if (!id || !uuid.test(id)) return fail("Неверный ID.");
  const db = getDb();
  const [batch] = await db
    .select()
    .from(plaqueBatches)
    .where(eq(plaqueBatches.id, id));
  if (!batch) return fail("Партия не найдена.", 404);
  const items = await db
    .select({ id: plaques.id, code: plaques.code })
    .from(plaques)
    .where(eq(plaques.batchId, id));
  items.sort((a, b) => Number(a.code) - Number(b.code));
  const { buildImpositionPdfBytes } = await import("@/lib/prepress/export");
  const { loadPrepressFonts } = await import("@/lib/prepress/fonts");
  const bytes = await buildImpositionPdfBytes(
    mergePlaqueDesign(batch.designConfig),
    await loadPrepressFonts(),
    items.map((item) => ({
      url: "https://scantap.review/qr/" + item.id,
      plaqueNumber: item.code,
    })),
    "SRA3",
    2,
  );
  return new Response(bytes.buffer as ArrayBuffer, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="scantap-' + id + '.pdf"',
      "Cache-Control": "private, no-store",
    },
  });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;
  const data = await request.json().catch(() => null);
  if (!data || typeof data.id !== "string" || !uuid.test(data.id))
    return fail("Неверный ID.");
  const { id, designConfig, templateId } = data;
  if (data.action === "assign") {
    const { ids, url } = data;
    if (
      !Array.isArray(ids) ||
      !ids.length ||
      ids.length > 100 ||
      ids.some((x) => typeof x !== "string" || !uuid.test(x)) ||
      new Set(ids).size !== ids.length
    )
      return fail("Выберите QR.");
    if (
      typeof url !== "string" ||
      !/^https?:\/\/[^/\s\\]/i.test(url) ||
      /[\s\\]/.test(url)
    )
      return fail("Введите полный адрес с http:// или https:// без пробелов.");
    const target = validateTargetUrl(url);
    if (!target.ok) return fail(target.error);
    return getDb().transaction(async (tx) => {
      const where = and(eq(plaques.batchId, id), inArray(plaques.id, ids));
      const found = await tx
        .select({ id: plaques.id })
        .from(plaques)
        .where(where)
        .for("update");
      if (found.length !== ids.length)
        return fail("Проверьте принадлежность QR партии.");
      await tx
        .update(plaques)
        .set({ targetUrlOverride: target.value })
        .where(where);
      return Response.json({ url: target.value });
    });
  }
  if (data.action === "edit") {
    const fields = metadata(data);
    const quantity = data.quantity;
    if (
      !fields ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 100
    )
      return fail("Проверьте данные партии.");
    return getDb().transaction(async (tx) => {
      const [batch] = await tx
        .select({ id: plaqueBatches.id })
        .from(plaqueBatches)
        .where(eq(plaqueBatches.id, id))
        .for("update");
      if (!batch) return fail("Партия не найдена.", 404);
      const [{ n }] = await tx
        .select({ n: count() })
        .from(plaques)
        .where(eq(plaques.batchId, id));
      if (quantity < n)
        return fail(
          "Уже выпущенные QR сохраняются. Для меньшего тиража выберите номера в конструкторе.",
        );
      if (quantity > n)
        await tx
          .insert(plaques)
          .values(
            Array.from({ length: quantity - n }, (_, i) => ({
              batchId: id,
              code: formatPlaqueCode(n + i + 1),
            })),
          );
      await tx
        .update(plaqueBatches)
        .set(fields)
        .where(eq(plaqueBatches.id, id));
      return Response.json({ id });
    });
  }
  if (
    typeof id !== "string" ||
    !/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id) ||
    !PLAQUE_TEMPLATES.some((t) => t.id === templateId) ||
    !designConfig ||
    typeof designConfig !== "object" ||
    Array.isArray(designConfig) ||
    Object.entries(DEFAULT_PLAQUE_DESIGN).some(
      ([key, value]) => typeof designConfig[key] !== typeof value,
    ) ||
    !designConfig.elementOffsetsY ||
    !designConfig.elementAlignments ||
    (designConfig.logo !== null &&
      (typeof designConfig.logo.data !== "string" ||
        !["png", "svg"].includes(designConfig.logo.format)))
  ) {
    return Response.json(
      { error: "Некорректный макет партии." },
      { status: 400 },
    );
  }
  const [updated] = await getDb()
    .update(plaqueBatches)
    .set({ templateId, designConfig: mergePlaqueDesign(designConfig) })
    .where(eq(plaqueBatches.id, id))
    .returning({ id: plaqueBatches.id });
  if (!updated)
    return Response.json({ error: "Партия не найдена." }, { status: 404 });
  return Response.json(updated);
}
