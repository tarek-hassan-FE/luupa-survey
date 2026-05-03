import { NextResponse } from "next/server";

import {
  ADMIN_WAITLIST_DEFAULT_PAGE_SIZE,
  loadWaitlistResponsesPageForSession,
} from "@/lib/admin-waitlist-responses-page";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page") ?? "1");
  const pageSizeRaw = searchParams.get("pageSize");
  const pageSize = pageSizeRaw
    ? Number(pageSizeRaw)
    : ADMIN_WAITLIST_DEFAULT_PAGE_SIZE;

  const result = await loadWaitlistResponsesPageForSession({
    page: Number.isFinite(page) ? page : 1,
    pageSize: Number.isFinite(pageSize) ? pageSize : ADMIN_WAITLIST_DEFAULT_PAGE_SIZE,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({
    rows: result.rows,
    total: result.total,
    page: result.page,
    pageSize: result.pageSize,
  });
}
