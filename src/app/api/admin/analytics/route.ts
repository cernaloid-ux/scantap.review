import { requireAdminSession } from "@/lib/admin-api";
import { BadFilter, query } from "@/lib/analytics/query";
import { csv, pdf } from "@/lib/analytics/export";
const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
export async function GET(request: Request) {
  const auth = await requireAdminSession(request);
  if (!auth.ok) return auth.response;
  const p = new URL(request.url).searchParams;
  try {
    // Studio currently has only global admins. In restricted mode a missing grant always denies access.
    const grants = process.env.SCANTAP_REPORT_GRANTS;
    const grant =
      grants === undefined ? "*" : JSON.parse(grants)?.[auth.session.sessionId];
    if (
      typeof grant !== "string" ||
      (grant !== "*" &&
        (!/^[a-f\d]{8}(-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(grant) ||
          (p.get("venue") && p.get("venue") !== grant)))
    )
      return new Response(null, { status: 403, headers });
    const report = await query(p, grant === "*" ? null : grant);
    const format = p.get("format");
    if (format === "pdf" || format === "csv") {
      const body =
        format === "pdf" ? new Uint8Array(await pdf(report)) : csv(report);
      return new Response(body, {
        headers: {
          ...headers,
          "Content-Type":
            format === "pdf" ? "application/pdf" : "text/csv; charset=utf-8",
          "Content-Disposition":
            'attachment; filename="scantap-' +
            report.from +
            "-" +
            report.to +
            "." +
            format +
            '"',
        },
      });
    }
    return Response.json(report, { headers });
  } catch (err) {
    const invalid = err instanceof BadFilter;
    return Response.json(
      { error: invalid ? err.message : "Статистика временно недоступна" },
      { status: invalid ? 400 : 503, headers },
    );
  }
}
