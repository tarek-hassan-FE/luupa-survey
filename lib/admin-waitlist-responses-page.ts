import type { AdminWaitlistRowDto } from "@/lib/admin-waitlist-responses-shared";
import {
  ADMIN_WAITLIST_DEFAULT_PAGE_SIZE,
  ADMIN_WAITLIST_MAX_PAGE_SIZE,
} from "@/lib/admin-waitlist-responses-shared";
import { isAdminSessionValid } from "@/lib/admin-session";
import { WAITLIST_SUBMISSIONS_TABLE } from "@/lib/waitlist-db";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export type { AdminWaitlistRowDto } from "@/lib/admin-waitlist-responses-shared";
export {
  ADMIN_WAITLIST_DEFAULT_PAGE_SIZE,
  ADMIN_WAITLIST_MAX_PAGE_SIZE,
} from "@/lib/admin-waitlist-responses-shared";

export type LoadWaitlistResponsesPageResult =
  | {
      ok: true;
      rows: AdminWaitlistRowDto[];
      total: number;
      page: number;
      pageSize: number;
    }
  | { ok: false; error: string; status: 401 | 503 | 500 };

type RawRow = {
  id?: string;
  created_at?: string;
  submitted_at?: string;
  name?: string;
  email?: string;
  instagram?: string;
  source?: string;
};

/** Server-only: paginated waitlist_submissions for admin UI. */
export async function loadWaitlistResponsesPageForSession(opts: {
  page: number;
  pageSize: number;
}): Promise<LoadWaitlistResponsesPageResult> {
  if (!isAdminSessionValid()) {
    return { ok: false, error: "Unauthorized.", status: 401 };
  }

  const admin = getSupabaseAdmin();
  if (!admin) {
    return {
      ok: false,
      error: "Supabase is not configured on the server.",
      status: 503,
    };
  }

  const page = Math.max(1, Math.floor(Number(opts.page) || 1));
  const rawSize = Number(opts.pageSize) || ADMIN_WAITLIST_DEFAULT_PAGE_SIZE;
  const pageSize = Math.min(
    ADMIN_WAITLIST_MAX_PAGE_SIZE,
    Math.max(1, Math.floor(rawSize)),
  );
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await admin
    .from(WAITLIST_SUBMISSIONS_TABLE)
    .select("id, created_at, submitted_at, name, email, instagram, source", {
      count: "exact",
    })
    .order("submitted_at", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("[admin waitlist responses]", error.message);
    return { ok: false, error: "Failed to load waitlist responses.", status: 500 };
  }

  const raw = (data ?? []) as RawRow[];
  const rows: AdminWaitlistRowDto[] = raw.map((r) => ({
    id: r.id != null ? String(r.id) : null,
    createdAt: r.created_at != null ? String(r.created_at) : null,
    submittedAt: r.submitted_at != null ? String(r.submitted_at) : "",
    name: r.name != null ? String(r.name) : "",
    email: r.email != null ? String(r.email) : "",
    instagram: r.instagram != null ? String(r.instagram) : "",
    source: r.source != null ? String(r.source) : "",
  }));

  return {
    ok: true,
    rows,
    total: count ?? 0,
    page,
    pageSize,
  };
}
