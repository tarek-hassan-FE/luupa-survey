export type WaitlistInput = {
  name: string;
  email: string;
  instagram: string;
};

export type WaitlistSubmitPayload = WaitlistInput & {
  submittedAt: string;
  source: string;
};

export type WaitlistSubmissionRow = {
  name: string;
  email: string;
  instagram: string;
  submitted_at: string;
  source: string;
};

function safeText(value: unknown): string {
  return value === undefined || value === null ? "" : String(value).trim();
}

export function normalizeInstagramHandle(raw: string): string {
  return safeText(raw).replace(/^@+/, "");
}

export function payloadToWaitlistRow(payload: WaitlistSubmitPayload): WaitlistSubmissionRow {
  return {
    name: safeText(payload.name),
    email: safeText(payload.email).toLowerCase(),
    instagram: normalizeInstagramHandle(payload.instagram),
    submitted_at: safeText(payload.submittedAt),
    source: safeText(payload.source) || "waitlist-page",
  };
}

export const WAITLIST_SUBMISSIONS_TABLE = "waitlist_submissions" as const;
