import type { SurveyValues } from "./survey-types";

/**
 * JSON body keys match `SurveyValues` + metadata. Align your Google Sheet /
 * Apps Script `doPost` handler with these fields (same order as Code.gs):
 * reapplyVibe, lipLanguage, lipSpendMonthly, bagDigScale, fingerHygienePublic,
 * clipOutsideScale, luupaInitialThoughts, luupaLogicAppeal, readyVsDiy,
 * emptyCharmBuy, firstDropVibe, biggestConcern, priceStealEgp,
 * priceTooCheapEgp, priceThinkTwiceEgp, waitlistLikely, city, cityOther,
 * ageRange, submittedAt, source
 */

export type SubmitSurveyPayload = SurveyValues & {
  submittedAt: string;
  source: "luupa-batch-01-waitlist";
};

/**
 * POSTs survey JSON to the Next.js API route, which forwards to Google Apps Script.
 * Avoids browser CORS (GAS web apps do not send usable Access-Control-Allow-Origin for fetch).
 *
 * Configure the script URL on the server: `GOOGLE_APPS_SCRIPT_URL` (preferred) or
 * `NEXT_PUBLIC_GOOGLE_APPS_SCRIPT_URL` in `.env.local`.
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
      "Survey endpoint returned a web page instead of JSON. Check GOOGLE_APPS_SCRIPT_URL / NEXT_PUBLIC_GOOGLE_APPS_SCRIPT_URL in .env.local (use the Web app URL ending in /exec from Deploy → Manage deployments).",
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
