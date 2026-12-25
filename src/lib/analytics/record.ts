import { after } from "next/server";
import { getDb } from "@/db";
import { eq } from "drizzle-orm";
import { linkEvents, plaqueBatches, venues } from "@/db/schema";
import { network, signals } from "./signals";

export const mode = () =>
  process.env.SCANTAP_ANALYTICS === "extended"
    ? "extended"
    : process.env.SCANTAP_ANALYTICS === "basic"
      ? "basic"
      : "off";
export type Context = {
  venue_id: string | null;
  venue?: string | null;
  plaque_id: string | null;
  label?: string | null;
  code?: string | null;
  batch_id?: string | null;
};
function businessLabel(value?: string | null) {
  if (!value || /@|https?:|www\.|[?&=]|\+?\d[\d ()-]{6,}\d/i.test(value))
    return null;
  return value.trim().slice(0, 120) || null;
}
export function record(
  start: number,
  h: Pick<Headers, "get">,
  params: Promise<Record<string, string | string[] | undefined>>,
  target: string | null,
  row: Context,
) {
  const level = mode();
  if (level === "off" || h.get("dnt") === "1" || h.get("sec-gpc") === "1")
    return;
  const elapsedMs = Date.now() - start;
  after(async () => {
    try {
      const q = await params;
      const [batch] = row.batch_id
        ? await getDb()
            .select({
              name: plaqueBatches.name,
              tag: plaqueBatches.tag,
              venueId: plaqueBatches.venueId,
              venue: venues.name,
            })
            .from(plaqueBatches)
            .leftJoin(venues, eq(venues.id, plaqueBatches.venueId))
            .where(eq(plaqueBatches.id, row.batch_id))
        : [];

      await getDb()
        .insert(linkEvents)
        .values({
          occurredAt: new Date(start),
          elapsedMs: Math.max(0, elapsedMs),
          destination: network(target),
          status: target ? 307 : 200,
          venueId: batch?.venueId ?? row.venue_id,
          venue: businessLabel(batch?.venue ?? row.venue),
          batchId: row.batch_id,
          batch: businessLabel(batch?.name),
          tag: businessLabel(batch?.tag),
          plaqueId: row.plaque_id,
          code: row.code,
          label: businessLabel(row.label),
          ...signals(h, q, level === "extended"),
        });
    } catch {
      console.warn("[analytics] event unavailable");
    }
  });
}
