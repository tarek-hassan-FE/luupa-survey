import { NextResponse } from "next/server";

import { loadAdminStatsForSession } from "@/lib/admin-stats";
import { buildSurveyReportJson, buildSurveyReportMarkdown } from "@/lib/survey-report";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") ?? "json";

  const result = await loadAdminStatsForSession();
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  const stamp = new Date().toISOString().slice(0, 10);

  if (format === "md" || format === "markdown") {
    const body = buildSurveyReportMarkdown(result.stats);
    return new NextResponse(body, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": `attachment; filename="luupa-survey-report-${stamp}.md"`,
        "Cache-Control": "private, no-store, max-age=0",
      },
    });
  }

  const body = JSON.stringify(buildSurveyReportJson(result.stats), null, 2);
  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="luupa-survey-report-${stamp}.json"`,
      "Cache-Control": "private, no-store, max-age=0",
    },
  });
}
