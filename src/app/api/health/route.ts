import { NextResponse } from "next/server";
import { getDb } from "@backend/security/db";

export async function GET() {
  try {
    const db = getDb();
    const row = db
      .prepare("SELECT COUNT(*) AS providers FROM service_providers")
      .get() as { providers: number };
    return NextResponse.json(
      {
        status: "ok",
        service: "Tsehay V2",
        database: "connected",
        seeded_providers: row.providers,
        demo_mode: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { status: "error", message: "Service check failed." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
