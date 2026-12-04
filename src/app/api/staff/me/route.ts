import { NextResponse } from "next/server";
import { getAuthenticatedStaff } from "@backend/security/auth";

export async function GET() {
  const user = await getAuthenticatedStaff();
  if (!user) {
    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }
  return NextResponse.json(
    { authenticated: true, user },
    { headers: { "Cache-Control": "no-store" } }
  );
}
