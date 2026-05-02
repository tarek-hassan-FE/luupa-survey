import { NextResponse } from "next/server";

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

/**
 * Proxies survey JSON to Google Apps Script so the browser never calls
 * script.google.com directly (avoids CORS on GAS web app responses).
 */
export async function POST(request: Request) {
  const url = scriptUrl();

  if (!url) {
    return NextResponse.json(
      {
        result: "error",
        error:
          "Missing survey endpoint. Set GOOGLE_APPS_SCRIPT_URL or NEXT_PUBLIC_GOOGLE_APPS_SCRIPT_URL in .env.local.",
      },
      { status: 503 },
    );
  }

  if (!WEB_APP_PATH.test(url)) {
    return NextResponse.json(
      {
        result: "error",
        error:
          "Invalid Apps Script Web App URL. It must look exactly like: https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec (no trailing slash, query string, or extra text). Copy it from Apps Script → Deploy → Manage deployments → Web app.",
      },
      { status: 400 },
    );
  }

  let body: string;
  try {
    const json = await request.json();
    body = JSON.stringify(json);
  } catch {
    return NextResponse.json(
      { result: "error", error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const upstream = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/plain, */*",
      "User-Agent":
        "Mozilla/5.0 (compatible; LuupaSurvey/1.0; +https://www.google.com/appscript)",
    },
    body,
    redirect: "follow",
  });

  const text = await upstream.text();
  const contentType = upstream.headers.get("content-type") ?? "";

  if (contentType.includes("text/html") || isLikelyHtml(text)) {
    return NextResponse.json(
      {
        result: "error",
        error:
          "Google returned an HTML error page instead of your script (wrong URL, revoked deployment, or script not deployed as Web app). Open Apps Script → Deploy → Manage deployments → copy the Web app URL ending in /exec, paste it into .env.local, restart `next dev`, and try again.",
      },
      { status: 502 },
    );
  }

  return new NextResponse(text, {
    status: upstream.status,
    headers: {
      "Content-Type": contentType || "application/json; charset=utf-8",
    },
  });
}
