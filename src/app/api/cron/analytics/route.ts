import { sql, lt } from "drizzle-orm";
import { getDb } from "@/db";
import { linkEvents } from "@/db/schema";
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== "Bearer " + secret)
    return new Response(null, { status: 401 });
  await getDb()
    .delete(linkEvents)
    .where(lt(linkEvents.occurredAt, sql`now()-interval '183 days'`));
  return new Response(null, { status: 204 });
}
