import {
  ADMIN_SURVEY_RESPONSES_DEFAULT_PAGE_SIZE,
  ADMIN_SURVEY_RESPONSES_MAX_PAGE_SIZE,
  type AdminSurveySubmissionDto,
} from "@/lib/admin-survey-responses-shared";
import { isAdminSessionValid } from "@/lib/admin-session";
import { SURVEY_RESPONSES_TABLE, type SurveyResponseRow } from "@/lib/survey-db";
import { surveyRowToQaPairs } from "@/lib/survey-individual-response";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export type { AdminSurveySubmissionDto } from "@/lib/admin-survey-responses-shared";
export {
  ADMIN_SURVEY_RESPONSES_DEFAULT_PAGE_SIZE,
  ADMIN_SURVEY_RESPONSES_MAX_PAGE_SIZE,
} from "@/lib/admin-survey-responses-shared";

export type LoadSurveyResponsesPageResult =
  | {
      ok: true;
      submissions: AdminSurveySubmissionDto[];
      total: number;
      page: number;
      pageSize: number;
    }
  | { ok: false; error: string; status: 401 | 503 | 500 };

type RawSurveyRow = SurveyResponseRow & { id?: string; created_at?: string };

/** Server-only: paginated survey rows with human-readable Q&A for admin UI. */
export async function loadSurveyResponsesPageForSession(opts: {
  page: number;
  pageSize: number;
}): Promise<LoadSurveyResponsesPageResult> {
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
  const rawSize = Number(opts.pageSize) || ADMIN_SURVEY_RESPONSES_DEFAULT_PAGE_SIZE;
  const pageSize = Math.min(
    ADMIN_SURVEY_RESPONSES_MAX_PAGE_SIZE,
    Math.max(1, Math.floor(rawSize)),
  );
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await admin
    .from(SURVEY_RESPONSES_TABLE)
    .select("*", { count: "exact" })
    .order("submitted_at", { ascending: false })
    .range(from, to);

  if (error) {
    console.error("[admin survey responses page]", error.message);
    return { ok: false, error: "Failed to load survey responses.", status: 500 };
  }

  const rows = (data ?? []) as RawSurveyRow[];
  const submissions: AdminSurveySubmissionDto[] = rows.map((r) => {
    const base: SurveyResponseRow = {
      source: r.source,
      submitted_at: r.submitted_at,
      reapply_vibe: r.reapply_vibe,
      lip_language: r.lip_language,
      lip_spend_monthly: r.lip_spend_monthly,
      bag_dig_scale: r.bag_dig_scale,
      finger_hygiene_public: r.finger_hygiene_public,
      clip_outside_scale: r.clip_outside_scale,
      luupa_initial_thoughts: r.luupa_initial_thoughts,
      luupa_logic_appeal: r.luupa_logic_appeal,
      ready_vs_diy: r.ready_vs_diy,
      empty_charm_buy: r.empty_charm_buy,
      first_drop_vibe: r.first_drop_vibe,
      biggest_concern: r.biggest_concern,
      price_steal_egp: r.price_steal_egp,
      price_too_cheap_egp: r.price_too_cheap_egp,
      price_think_twice_egp: r.price_think_twice_egp,
      waitlist_likely: r.waitlist_likely,
      city: r.city,
      city_other: r.city_other,
      age_range: r.age_range,
    };
    return {
      id: r.id != null ? String(r.id) : null,
      createdAt: r.created_at != null ? String(r.created_at) : null,
      submittedAt: base.submitted_at,
      source: base.source,
      qa: surveyRowToQaPairs(base),
    };
  });

  return {
    ok: true,
    submissions,
    total: count ?? 0,
    page,
    pageSize,
  };
}
