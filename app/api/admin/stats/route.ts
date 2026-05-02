import { NextResponse } from "next/server";

import { loadAdminStatsForSession } from "@/lib/admin-stats";

export async function GET() {
  const result = await loadAdminStatsForSession();
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(result.stats);
}
