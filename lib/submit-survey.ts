import type { SurveySubmitPayload } from "./survey-db";
import type { SurveyValues } from "./survey-types";

/**
 * JSON body keys match `SurveyValues` + metadata. Stored in Supabase
 * (`public.survey_responses`) and optionally mirrored to Google Sheets via
 * Apps Script when `GOOGLE_APPS_SCRIPT_URL` is set.
 */

export type SubmitSurveyPayload = SurveySubmitPayload & {
  source: "luupa-batch-01-waitlist";
};

/**
 * POSTs survey JSON to the Next.js API route (persists to Supabase; optionally
 * forwards to Google Apps Script when configured).
 */
export async function submitSurveyToGoogleScript(
  values: SurveyValues,
): Promise<void> {
  const payload: SubmitSurveyPayload = {
    ...values,
    submittedAt: new Date().toISOString(),
    source: "luupa-batch-01-waitlist",
  };

  const res = await fetch("/api/submit-survey", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const text = await res.text().catch(() => "");

  const looksLikeHtml =
    text.trimStart().startsWith("<!") || text.trimStart().startsWith("<html");
  if (looksLikeHtml) {
    throw new Error(
      "Survey endpoint returned a web page instead of JSON. Check Supabase env vars and, if used, GOOGLE_APPS_SCRIPT_URL (Web app URL ending in /exec).",
    );
  }

  let body: unknown;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }

  const result =
    body && typeof body === "object" && body !== null && "result" in body
      ? String((body as { result?: unknown }).result)
      : null;

  // Google Apps Script web apps often return 200 with { result: "error" } in the body.
  if (!res.ok || result === "error") {
    const message =
      body &&
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof (body as { error?: unknown }).error === "string"
        ? (body as { error: string }).error
        : text || `Submission failed (${res.status})`;
    throw new Error(message);
  }
}

/** Alias for handlers — same JSON POST as `submitSurveyToGoogleScript`. */
export const onSubmit = submitSurveyToGoogleScript;
