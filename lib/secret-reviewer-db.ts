/**
 * Types + helpers for the Secret Luupa Society reviewer signups (`/secret`).
 * Mirrors the snake_case row shape used by the survey table — see
 * [lib/survey-db.ts](survey-db.ts).
 */

export type SecretReviewerInput = {
  name: string;
  email: string;
  instagram: string;
};

export type SecretReviewerSubmitPayload = SecretReviewerInput & {
  proofPath: string;
  proofMime: string;
  proofSize: number;
  submittedAt: string;
  source: string;
};

/** DB column shape for `public.secret_reviewers`. */
export type SecretReviewerRow = {
  source: string;
  submitted_at: string;
  name: string;
  email: string;
  instagram: string;
  proof_path: string;
  proof_mime: string | null;
  proof_size: number | null;
};

function safeText(v: unknown): string {
  return v === undefined || v === null ? "" : String(v).trim();
}

/** Strip a leading `@` and any whitespace from an Instagram handle. */
export function normalizeInstagramHandle(raw: string): string {
  return safeText(raw).replace(/^@+/, "");
}

export function payloadToSecretReviewerRow(
  payload: SecretReviewerSubmitPayload,
): SecretReviewerRow {
  return {
    source: safeText(payload.source) || "secret-luupa-society",
    submitted_at: safeText(payload.submittedAt),
    name: safeText(payload.name),
    email: safeText(payload.email).toLowerCase(),
    instagram: normalizeInstagramHandle(payload.instagram),
    proof_path: safeText(payload.proofPath),
    proof_mime: payload.proofMime ? safeText(payload.proofMime) : null,
    proof_size: Number.isFinite(payload.proofSize) ? payload.proofSize : null,
  };
}

export const SECRET_REVIEWERS_TABLE = "secret_reviewers" as const;
export const SECRET_PROOFS_BUCKET = "sticker-proofs" as const;
