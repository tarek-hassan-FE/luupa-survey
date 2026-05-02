import { isAdminSessionValid } from "@/lib/admin-session";
import { SECRET_REVIEWERS_TABLE } from "@/lib/secret-reviewer-db";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export type LoadSecretSocietyStatsResult =
  | { ok: true; totalSubmissions: number }
  | { ok: false; error: string; status: 401 | 503 | 500 };

/** Server-only: valid admin session + Supabase head count on secret_reviewers. */
export async function loadSecretSocietyStatsForSession(): Promise<LoadSecretSocietyStatsResult> {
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

  const { count, error } = await admin
    .from(SECRET_REVIEWERS_TABLE)
    .select("*", { count: "exact", head: true });

  if (error) {
    console.error("[admin secret society]", error.message);
    return { ok: false, error: "Failed to load secret society submissions.", status: 500 };
  }

  return { ok: true, totalSubmissions: count ?? 0 };
}
