import { isAdminSessionValid } from "@/lib/admin-session";
import {
  SECRET_PROOFS_BUCKET,
  SECRET_REVIEWERS_TABLE,
} from "@/lib/secret-reviewer-db";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export type SecretSocietyReviewerListItem = {
  id: string;
  submittedAt: string;
  name: string;
  email: string;
  instagram: string;
  proofPath: string;
  /** Short-lived signed URL for viewing the proof image in admin (null if unavailable). */
  proofSignedUrl: string | null;
  source: string;
};

export type LoadSecretSocietyStatsResult =
  | { ok: true; totalSubmissions: number; rows: SecretSocietyReviewerListItem[] }
  | { ok: false; error: string; status: 401 | 503 | 500 };

const SIGNED_URL_TTL_SEC = 60 * 60;

/** Server-only: valid admin session + rows from secret_reviewers (newest first). */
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

  const { data, error, count } = await admin
    .from(SECRET_REVIEWERS_TABLE)
    .select("id, submitted_at, name, email, instagram, proof_path, source", {
      count: "exact",
    })
    .order("submitted_at", { ascending: false });

  if (error) {
    console.error("[admin secret society]", error.message);
    return { ok: false, error: "Failed to load secret society submissions.", status: 500 };
  }

  const rawRows = data ?? [];
  const rows: SecretSocietyReviewerListItem[] = await Promise.all(
    rawRows.map(async (r) => {
      const proofPath = typeof r.proof_path === "string" ? r.proof_path : "";
      let proofSignedUrl: string | null = null;
      if (proofPath) {
        const { data: signed, error: signError } = await admin.storage
          .from(SECRET_PROOFS_BUCKET)
          .createSignedUrl(proofPath, SIGNED_URL_TTL_SEC);
        if (!signError && signed?.signedUrl) {
          proofSignedUrl = signed.signedUrl;
        }
      }
      return {
        id: String(r.id ?? ""),
        submittedAt: typeof r.submitted_at === "string" ? r.submitted_at : "",
        name: typeof r.name === "string" ? r.name : "",
        email: typeof r.email === "string" ? r.email : "",
        instagram: typeof r.instagram === "string" ? r.instagram : "",
        proofPath,
        proofSignedUrl,
        source: typeof r.source === "string" ? r.source : "",
      };
    }),
  );

  return { ok: true, totalSubmissions: count ?? rows.length, rows };
}
