import { NextRequest, NextResponse } from "next/server";
import { STAFF_COOKIE_NAME } from "@backend/security/auth";

export async function POST(req: NextRequest) {
  const res = NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.set(STAFF_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "strict",
    secure:
      req.nextUrl.protocol === "https:" ||
      process.env.FORCE_SECURE_COOKIE === "true",
    path: "/",
    maxAge: 0,
  });
  return res;
}
