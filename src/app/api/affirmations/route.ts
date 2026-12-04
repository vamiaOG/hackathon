import { NextResponse } from "next/server";
import { listAffirmations } from "@backend/services/contentService";

export async function GET() {
  const affirmations = listAffirmations();
  return NextResponse.json({ affirmations });
}
