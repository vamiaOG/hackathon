import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedStaff } from "@backend/security/auth";
import { CreateReferralSchema } from "@backend/validators/schemas";
import { createConsentVerifiedReferral } from "@backend/services/reportService";

export async function POST(req: NextRequest) {
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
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

  const parsed = CreateReferralSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid referral payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const result = createConsentVerifiedReferral(staff, parsed.data);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.statusCode || 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { ok: true, referral_id: result.referralId },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
