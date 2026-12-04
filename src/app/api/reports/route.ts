import { NextRequest, NextResponse } from "next/server";
import { SubmitReportSchema } from "@backend/validators/schemas";
import { createSupportRequest } from "@backend/services/reportService";
import { checkRateLimit } from "@backend/security/rateLimit";

export async function POST(req: NextRequest) {
  const clientKey = req.headers.get("x-forwarded-for") || "local-client";
  const rl = checkRateLimit(`reports:${clientKey}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a moment." },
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

  const parsed = SubmitReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Validation failed." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const created = createSupportRequest(parsed.data);
  return NextResponse.json(
    {
      ok: true,
      reference_code: created.reference_code,
      deletion_token: created.deletion_token,
      expires_at: created.expires_at,
      retention_days: created.retention_days,
      notice:
        "Save your reference code and deletion token safely only if you may want to withdraw consent and delete this record later.",
    },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
