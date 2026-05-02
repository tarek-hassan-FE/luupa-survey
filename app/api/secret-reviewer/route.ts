import { NextResponse } from "next/server";

import {
  payloadToSecretReviewerRow,
  SECRET_PROOFS_BUCKET,
  SECRET_REVIEWERS_TABLE,
  normalizeInstagramHandle,
  type SecretReviewerSubmitPayload,
} from "@/lib/secret-reviewer-db";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";

const MAX_PROOF_BYTES = 8 * 1024 * 1024;
const ALLOWED_PROOF_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/gif",
]);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INSTAGRAM_RE = /^[A-Za-z0-9._]{1,30}$/;

function pickField(form: FormData, key: string): string {
  const v = form.get(key);
  return typeof v === "string" ? v.trim() : "";
}

function extensionFromMime(mime: string): string {
  switch (mime) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/heic":
      return "heic";
    case "image/heif":
      return "heif";
    case "image/gif":
      return "gif";
    default:
      return "bin";
  }
}

function buildProofPath(mime: string): string {
  const now = new Date();
  const yyyy = now.getUTCFullYear();
  const mm = String(now.getUTCMonth() + 1).padStart(2, "0");
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `proofs/${yyyy}/${mm}/${id}.${extensionFromMime(mime)}`;
}

export async function POST(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      {
        result: "error",
        error:
          "Missing Supabase configuration. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local (see .env.example).",
      },
      { status: 503 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { result: "error", error: "Expected multipart/form-data body." },
      { status: 400 },
    );
  }

  const name = pickField(form, "name");
  const email = pickField(form, "email").toLowerCase();
  const instagram = normalizeInstagramHandle(pickField(form, "instagram"));
  const proof = form.get("proof");

  if (!name || name.length > 120) {
    return NextResponse.json(
      { result: "error", error: "Please add your name." },
      { status: 400 },
    );
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return NextResponse.json(
      { result: "error", error: "That email looks off — double-check it." },
      { status: 400 },
    );
  }
  if (!INSTAGRAM_RE.test(instagram)) {
    return NextResponse.json(
      {
        result: "error",
        error:
          "Instagram handle should be 1–30 characters: letters, numbers, dots or underscores.",
      },
      { status: 400 },
    );
  }

  if (!(proof instanceof File) || proof.size === 0) {
    return NextResponse.json(
      { result: "error", error: "Add a photo of where you found the secret." },
      { status: 400 },
    );
  }
  if (proof.size > MAX_PROOF_BYTES) {
    return NextResponse.json(
      { result: "error", error: "That photo is over 8 MB — try a smaller one." },
      { status: 413 },
    );
  }
  const mime = proof.type || "application/octet-stream";
  if (!ALLOWED_PROOF_MIME.has(mime)) {
    return NextResponse.json(
      {
        result: "error",
        error: "Photo must be a JPEG, PNG, WebP, GIF or HEIC image.",
      },
      { status: 415 },
    );
  }

  const proofPath = buildProofPath(mime);
  const proofBuffer = Buffer.from(await proof.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from(SECRET_PROOFS_BUCKET)
    .upload(proofPath, proofBuffer, {
      contentType: mime,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      {
        result: "error",
        error: uploadError.message || "Could not store your photo.",
      },
      { status: 500 },
    );
  }

  const payload: SecretReviewerSubmitPayload = {
    name,
    email,
    instagram,
    proofPath,
    proofMime: mime,
    proofSize: proof.size,
    submittedAt: new Date().toISOString(),
    source: "secret-luupa-society",
  };

  const row = payloadToSecretReviewerRow(payload);

  const { error: dbError } = await supabase
    .from(SECRET_REVIEWERS_TABLE)
    .insert(row);

  if (dbError) {
    await supabase.storage
      .from(SECRET_PROOFS_BUCKET)
      .remove([proofPath])
      .catch(() => {
        /* best-effort cleanup */
      });

    return NextResponse.json(
      {
        result: "error",
        error: dbError.message || "Could not save your details.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ result: "success" });
}
