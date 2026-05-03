import { NextResponse } from "next/server";

import {
  ADMIN_SURVEY_RESPONSES_DEFAULT_PAGE_SIZE,
  loadSurveyResponsesPageForSession,
} from "@/lib/admin-survey-responses-page";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page") ?? "1");
  const pageSizeRaw = searchParams.get("pageSize");
  const pageSize = pageSizeRaw ? Number(pageSizeRaw) : ADMIN_SURVEY_RESPONSES_DEFAULT_PAGE_SIZE;

  const result = await loadSurveyResponsesPageForSession({
    page: Number.isFinite(page) ? page : 1,
    pageSize: Number.isFinite(pageSize) ? pageSize : ADMIN_SURVEY_RESPONSES_DEFAULT_PAGE_SIZE,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    submissions: result.submissions,
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
  });
}
