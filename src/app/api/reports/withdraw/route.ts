import { NextRequest, NextResponse } from "next/server";
import { WithdrawConsentSchema } from "@backend/validators/schemas";
import { withdrawConsentAndEraseReport } from "@backend/services/reportService";

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = WithdrawConsentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const res = withdrawConsentAndEraseReport(
    parsed.data.reference_code,
    parsed.data.deletion_token
  );
  if (!res.ok) {
    return NextResponse.json(
      { error: res.error },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      message:
        "Consent withdrawn. Stored encrypted payload and referral notes have been permanently erased.",
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
