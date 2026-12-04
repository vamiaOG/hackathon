import { NextRequest, NextResponse } from "next/server";
import { AssistantMessageSchema } from "@backend/validators/schemas";
import { generateAssistantReply } from "@backend/services/assistantService";
import { checkRateLimit } from "@backend/security/rateLimit";

export async function POST(req: NextRequest) {
  const clientKey = req.headers.get("x-forwarded-for") || "local-client";
  const rl = checkRateLimit(`assistant:${clientKey}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please pause briefly or call 991 / 7711 directly." },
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

  const parsed = AssistantMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid input." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  // Note: message text is processed ephemerally and NEVER stored in DB or logs.
  const response = generateAssistantReply(
    parsed.data.message,
    parsed.data.language
  );

  return NextResponse.json(response, {
    headers: { "Cache-Control": "no-store" },
  });
}
