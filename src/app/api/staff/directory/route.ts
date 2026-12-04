import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedStaff } from "@backend/security/auth";
import { CreateProviderSchema } from "@backend/validators/schemas";
import { addServiceProvider } from "@backend/services/directoryService";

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

  const parsed = CreateProviderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid provider data." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const res = addServiceProvider(staff, parsed.data);
  if (!res.ok) {
    return NextResponse.json(
      { error: res.error },
      { status: res.statusCode || 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { ok: true, id: res.id },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
