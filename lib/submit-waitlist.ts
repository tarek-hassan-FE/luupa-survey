import type { WaitlistInput, WaitlistSubmitPayload } from "./waitlist-db";

export async function submitWaitlist(values: WaitlistInput): Promise<void> {
  const payload: WaitlistSubmitPayload = {
    ...values,
    submittedAt: new Date().toISOString(),
    source: "waitlist-page",
  };

  const res = await fetch("/api/waitlist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const text = await res.text().catch(() => "");

  let parsed: unknown = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }

  const errorMsg =
    parsed &&
    typeof parsed === "object" &&
    parsed !== null &&
    "error" in parsed &&
    typeof (parsed as { error?: unknown }).error === "string"
      ? (parsed as { error: string }).error
      : null;

  const result =
    parsed &&
    typeof parsed === "object" &&
    parsed !== null &&
    "result" in parsed
      ? String((parsed as { result?: unknown }).result)
      : null;

  if (!res.ok || result === "error") {
    throw new Error(errorMsg ?? `Submission failed (${res.status})`);
  }
}
