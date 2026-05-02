import { NextResponse } from "next/server";

import {
  payloadToSurveyRow,
  SURVEY_RESPONSES_TABLE,
  type SurveySubmitPayload,
} from "@/lib/survey-db";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/** Strip whitespace and accidental wrapping quotes from .env values */
function normalizeUrl(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  let u = raw.trim();
  if (
    (u.startsWith('"') && u.endsWith('"')) ||
    (u.startsWith("'") && u.endsWith("'"))
  ) {
    u = u.slice(1, -1).trim();
  }
  return u || undefined;
}

function scriptUrl(): string | undefined {
  const raw = normalizeUrl(
    process.env.GOOGLE_APPS_SCRIPT_URL ??
      process.env.NEXT_PUBLIC_GOOGLE_APPS_SCRIPT_URL,
  );
  if (!raw) return undefined;
  return raw.replace(/\/+$/, "");
}

/** Production `/exec` or editor “latest” `/dev` web app URLs only */
const WEB_APP_PATH =
  /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/(exec|dev)$/;

function isLikelyHtml(text: string): boolean {
  const t = text.trimStart();
  return (
    t.startsWith("<!DOCTYPE") ||
    t.startsWith("<!doctype") ||
    t.startsWith("<html") ||
    t.startsWith("<HTML")
  );
}

function normalizeSubmittedAt(iso: string | undefined): string {
  if (!iso || Number.isNaN(Date.parse(iso))) {
    return new Date().toISOString();
  }
  return new Date(iso).toISOString();
}

function isSurveyPayload(body: unknown): body is SurveySubmitPayload {
  return typeof body === "object" && body !== null;
}

/** Best-effort mirror to Google Sheets; failures are ignored (Supabase is source of truth). */
function mirrorToGoogleAppsScript(body: unknown, url: string): void {
  const json = JSON.stringify(body);
  void fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/plain, */*",
      "User-Agent":
        "Mozilla/5.0 (compatible; LuupaSurvey/1.0; +https://www.google.com/appscript)",
    },
    body: json,
    redirect: "follow",
  })
    .then(async (upstream) => {
      const text = await upstream.text();
      const contentType = upstream.headers.get("content-type") ?? "";
      if (contentType.includes("text/html") || isLikelyHtml(text)) {
        console.warn(
          "[submit-survey] Google Apps Script returned HTML instead of JSON — check GOOGLE_APPS_SCRIPT_URL",
        );
      }
    })
    .catch(() => {
      /* ignore */
    });
}

/**
 * Persists survey JSON to Supabase. Optionally mirrors to Google Apps Script
 * when `GOOGLE_APPS_SCRIPT_URL` is set (fire-and-forget).
 */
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

  const gasUrl = scriptUrl();
  if (gasUrl && !WEB_APP_PATH.test(gasUrl)) {
    return NextResponse.json(
      {
        result: "error",
        error:
          "Invalid Apps Script Web App URL. It must look exactly like: https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec (no trailing slash, query string, or extra text). Copy it from Apps Script → Deploy → Manage deployments → Web app.",
      },
      { status: 400 },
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

  if (!isSurveyPayload(body)) {
    return NextResponse.json(
      { result: "error", error: "Invalid survey payload" },
      { status: 400 },
    );
  }

  const row = payloadToSurveyRow({
    ...body,
    submittedAt: normalizeSubmittedAt(body.submittedAt),
  });

  const { error: dbError } = await supabase
    .from(SURVEY_RESPONSES_TABLE)
    .insert(row);

  if (dbError) {
    return NextResponse.json(
      {
        result: "error",
        error: dbError.message || "Database insert failed",
      },
      { status: 500 },
    );
  }

  if (gasUrl) {
    mirrorToGoogleAppsScript(body, gasUrl);
  }

  return NextResponse.json({ result: "success" });
}
