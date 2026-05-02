import { NextResponse } from "next/server";

import {
  ADMIN_SESSION_COOKIE,
  adminPasswordMatches,
  createAdminSessionToken,
  getAdminPassword,
  getAdminSessionSecret,
} from "@/lib/admin-session";

export async function POST(req: Request) {
  const password = getAdminPassword();
  const secret = getAdminSessionSecret();
  if (!password || !secret) {
    return NextResponse.json(
      { error: "Admin is not configured (missing ADMIN_PASSWORD or ADMIN_SESSION_SECRET)." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const provided =
    typeof body === "object" &&
    body !== null &&
    "password" in body &&
    typeof (body as { password: unknown }).password === "string"
      ? (body as { password: string }).password
      : "";

  if (!adminPasswordMatches(provided, password)) {
    return NextResponse.json({ error: "Invalid password." }, { status: 401 });
  }

  const token = createAdminSessionToken(secret);
  const secure = process.env.NODE_ENV === "production";
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
  return res;
}
