import type { SecretReviewerInput } from "./secret-reviewer-db";

/**
 * POSTs the secret-reviewer multipart form (fields + photo proof) to
 * `/api/secret-reviewer`. Throws with a user-friendly message on failure.
 */
export async function submitSecretReviewer(
  values: SecretReviewerInput,
  proof: File,
): Promise<void> {
  const body = new FormData();
  body.append("name", values.name);
  body.append("email", values.email);
  body.append("instagram", values.instagram);
  body.append("proof", proof, proof.name);

  const res = await fetch("/api/secret-reviewer", {
    method: "POST",
    body,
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
