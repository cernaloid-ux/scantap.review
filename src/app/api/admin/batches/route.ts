import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { plaqueBatches, plaques } from "@/db/schema";
import { requireAdminSession } from "@/lib/admin-api";
import { formatPlaqueCode } from "@/lib/validation";
import { DEFAULT_PLAQUE_DESIGN, mergePlaqueDesign, PLAQUE_TEMPLATES } from "@/types/plaque";

function validDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value);
}

export async function POST(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;
  const { batchDate, quantity, templateId } = (await request.json().catch(() => null)) ?? {};
  const template = PLAQUE_TEMPLATES.find((item) => item.id === templateId);
  if (
    !validDate(batchDate) ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 100 ||
    !template
  ) {
    return Response.json(
      { error: "Проверьте дату, шаблон и количество от 1 до 100." },
      { status: 400 }
    );
  }

  const id = await getDb().transaction(async (tx) => {
    const [batch] = await tx
      .insert(plaqueBatches)
      .values({
        batchDate,
        templateId,
        designConfig: mergePlaqueDesign(template.patch),
      })
      .returning({ id: plaqueBatches.id });
    await tx.insert(plaques).values(
      Array.from({ length: quantity }, (_, i) => ({
        batchId: batch.id,
        code: formatPlaqueCode(i + 1),
      }))
    );
    return batch.id;
  });
  return Response.json({ id }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;
  const { id, designConfig, templateId } = (await request.json().catch(() => null)) ?? {};
  if (
    typeof id !== "string" ||
    !/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id) ||
    !PLAQUE_TEMPLATES.some((t) => t.id === templateId) ||
    !designConfig ||
    typeof designConfig !== "object" ||
    Array.isArray(designConfig) ||
    Object.entries(DEFAULT_PLAQUE_DESIGN).some(
      ([key, value]) => typeof designConfig[key] !== typeof value
    ) ||
    !designConfig.elementOffsetsY ||
    !designConfig.elementAlignments ||
    (designConfig.logo !== null &&
      (typeof designConfig.logo.data !== "string" ||
        !["png", "svg"].includes(designConfig.logo.format)))
  ) {
    return Response.json({ error: "Некорректный макет партии." }, { status: 400 });
  }
  const [updated] = await getDb()
    .update(plaqueBatches)
    .set({ templateId, designConfig: mergePlaqueDesign(designConfig) })
    .where(eq(plaqueBatches.id, id))
    .returning({ id: plaqueBatches.id });
  if (!updated) return Response.json({ error: "Партия не найдена." }, { status: 404 });
  return Response.json(updated);
}
