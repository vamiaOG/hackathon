import { NextRequest, NextResponse } from "next/server";
import { StaffLoginSchema } from "@backend/validators/schemas";
import {
  authenticateStaff,
  STAFF_COOKIE_NAME,
} from "@backend/security/auth";
import { checkRateLimit } from "@backend/security/rateLimit";

export async function POST(req: NextRequest) {
  const clientKey = req.headers.get("x-forwarded-for") || "local-client";
  const rl = checkRateLimit(`staff_login:${clientKey}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please wait a minute." },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = StaffLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid login input." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const result = authenticateStaff(
    parsed.data.username,
    parsed.data.password,
    parsed.data.totp_code
  );
  if (!result.ok || !result.sessionToken || !result.user) {
    return NextResponse.json(
      { error: result.error || "Authentication failed." },
      { status: result.statusCode || 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const res = NextResponse.json(
    { ok: true, user: result.user },
    { headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.set(STAFF_COOKIE_NAME, result.sessionToken, {
    httpOnly: true,
    sameSite: "strict",
    secure:
      req.nextUrl.protocol === "https:" ||
      process.env.FORCE_SECURE_COOKIE === "true",
    path: "/",
    maxAge: 60 * 60 * 4,
  });
  return res;
}
