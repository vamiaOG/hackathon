import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@backend/security/db";
import { decryptField, generateTotpCode } from "@backend/security/crypto";

/**
 * Simulated Demo MFA Authenticator endpoint.
 * Strictly disabled in production and restricted ONLY to synthetic demo accounts.
 */
export async function GET(req: NextRequest) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE !== "true") {
    return NextResponse.json(
      { error: "Demo MFA simulator is disabled outside demo mode." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  const username = new URL(req.url).searchParams.get("username") || "";
  if (!username) {
    return NextResponse.json({ error: "Username required." }, { status: 400 });
  }

  const db = getDb();
  const row = db
    .prepare(
      "SELECT mfa_secret_enc, is_synthetic FROM staff_users WHERE username = ?"
    )
    .get(username) as
    | { mfa_secret_enc: string | null; is_synthetic: number }
    | undefined;

  if (!row || !row.is_synthetic || !row.mfa_secret_enc) {
    return NextResponse.json(
      { error: "No synthetic demo MFA profile found." },
      { status: 404 }
    );
  }

  const parsed = JSON.parse(row.mfa_secret_enc) as {
    ciphertext: string;
    iv: string;
    tag: string;
  };
  const secret = decryptField(parsed.ciphertext, parsed.iv, parsed.tag);
  if (!secret) {
    return NextResponse.json({ error: "MFA unavailable." }, { status: 500 });
  }

  return NextResponse.json(
    {
      simulated: true,
      note: "Hackathon Demo Authenticator Simulation (synthetic accounts only; disabled in production).",
      code: generateTotpCode(secret),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
