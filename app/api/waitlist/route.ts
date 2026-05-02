import { NextResponse } from "next/server";

import {
  normalizeInstagramHandle,
  payloadToWaitlistRow,
  WAITLIST_SUBMISSIONS_TABLE,
  type WaitlistSubmitPayload,
} from "@/lib/waitlist-db";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INSTAGRAM_RE = /^[A-Za-z0-9._]{1,30}$/;

function isWaitlistPayload(body: unknown): body is WaitlistSubmitPayload {
  return typeof body === "object" && body !== null;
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { result: "error", error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  if (!isWaitlistPayload(body)) {
    return NextResponse.json(
      { result: "error", error: "Invalid waitlist payload" },
      { status: 400 },
    );
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "")
    .trim()
    .toLowerCase();
  const instagram = normalizeInstagramHandle(String(body.instagram ?? ""));
  const submittedAt = String(body.submittedAt ?? new Date().toISOString()).trim();
  const source = String(body.source ?? "waitlist-page").trim();

  if (!name || name.length > 120) {
    return NextResponse.json(
      { result: "error", error: "Please add your name." },
      { status: 400 },
    );
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return NextResponse.json(
      { result: "error", error: "That email looks off - double-check it." },
      { status: 400 },
    );
  }
  if (!INSTAGRAM_RE.test(instagram)) {
    return NextResponse.json(
      {
        result: "error",
        error:
          "Instagram username should be 1-30 characters: letters, numbers, dots or underscores.",
      },
      { status: 400 },
    );
  }

  const row = payloadToWaitlistRow({
    name,
    email,
    instagram,
    submittedAt,
    source,
  });

  const { error: dbError } = await supabase
    .from(WAITLIST_SUBMISSIONS_TABLE)
    .insert(row);

  if (dbError) {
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
